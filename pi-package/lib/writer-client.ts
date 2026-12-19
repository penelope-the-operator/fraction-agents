import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { git, runGit } from "./git.ts";
import { mirrorPath, type WriterConfig, type WriterRepository } from "./writer-config.ts";

export interface PullRequestSummary {
  number: number;
  url: string;
  state: "open" | "closed";
  merged: boolean;
  title: string;
  head: string;
  base: string;
}

const REQUEST_TIMEOUT_MS = 120_000;

/** Calls the GitHub writer sidecar (ADR 0027). It holds no credentials: the sidecar does. */
export class WriterClient {
  readonly #url: string;
  readonly #fetch: typeof fetch;

  constructor(url: string, options: { fetch?: typeof fetch } = {}) {
    this.#url = url.replace(/\/+$/, "");
    this.#fetch = options.fetch ?? fetch;
  }

  async sync(repository: Pick<WriterRepository, "owner" | "name">): Promise<{ defaultBranch: string; head: string }> {
    return (await this.#call("POST", `${repoPath(repository)}/sync`)) as { defaultBranch: string; head: string };
  }

  async push(repository: Pick<WriterRepository, "owner" | "name">, branch: string, bundle: Uint8Array<ArrayBuffer>): Promise<{ branch: string; sha: string; result: "pushed" | "unchanged" }> {
    return (await this.#call("POST", `${repoPath(repository)}/push?${new URLSearchParams({ branch })}`, bundle, "application/x-git-bundle")) as {
      branch: string;
      sha: string;
      result: "pushed" | "unchanged";
    };
  }

  async pullRequest(
    repository: Pick<WriterRepository, "owner" | "name">,
    input: { branch: string; title?: string; body?: string },
  ): Promise<{ created: boolean; pull: PullRequestSummary }> {
    return (await this.#call("POST", `${repoPath(repository)}/pulls`, JSON.stringify(input), "application/json")) as {
      created: boolean;
      pull: PullRequestSummary;
    };
  }

  /** Asks the repository's Renovate workflow to make the `renovate/...` branch now. */
  async renovateDispatch(repository: Pick<WriterRepository, "owner" | "name">, branch: string): Promise<{ branch: string; eventType: string }> {
    return (await this.#call("POST", `${repoPath(repository)}/renovate-dispatch`, JSON.stringify({ branch }), "application/json")) as {
      branch: string;
      eventType: string;
    };
  }

  /** The branch's latest pull request, or `undefined` if it never had one. */
  async latestPullRequest(repository: Pick<WriterRepository, "owner" | "name">, branch: string): Promise<PullRequestSummary | undefined> {
    const response = await this.#request("GET", `${repoPath(repository)}/pulls?${new URLSearchParams({ branch })}`);
    if (response.status === 404) return undefined;
    return ((await answer(response, `GET ${repoPath(repository)}/pulls`)) as { pull: PullRequestSummary }).pull;
  }

  async #call(method: string, path: string, body?: Uint8Array<ArrayBuffer> | string, contentType?: string): Promise<unknown> {
    return answer(await this.#request(method, path, body, contentType), `${method} ${path.split("?")[0]}`);
  }

  async #request(method: string, path: string, body?: Uint8Array<ArrayBuffer> | string, contentType?: string): Promise<Response> {
    try {
      return await this.#fetch(`${this.#url}${path}`, {
        method,
        ...(contentType ? { headers: { "content-type": contentType } } : {}),
        ...(body !== undefined ? { body } : {}),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      throw new Error(
        `The GitHub writer did not answer ${method} ${path.split("?")[0]}: ${error instanceof Error ? error.message : String(error)}. ` +
          "Whether it was done is unknown: check the branch and its pull request before trying again.",
      );
    }
  }
}

/**
 * The JSON answer, or an error naming the operation and the HTTP status: 503 was not taken in and may be tried again;
 * 504 may have been done, so the branch and its pull request are to be checked first; 4xx is a refusal.
 */
async function answer(response: Response, operation: string): Promise<unknown> {
  const text = await response.text();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    body = undefined;
  }
  if (!response.ok) {
    const error = (body as { error?: unknown } | undefined)?.error;
    const said = typeof error === "string" ? error : "no reason given.";
    const hint =
      response.status === 503
        ? " It was not taken in; try again later."
        : response.status === 504
          ? " Whether it was done is unknown: check the branch and its pull request before trying again."
          : "";
    throw new Error(`${operation} failed with HTTP ${response.status}: ${said}${hint}`);
  }
  return body;
}

function repoPath(repository: Pick<WriterRepository, "owner" | "name">): string {
  return `/repos/${encodeURIComponent(repository.owner)}/${encodeURIComponent(repository.name)}`;
}

/** The URL of the sidecar in the pod. */
export function writerUrl(config: WriterConfig): string {
  return `http://127.0.0.1:${config.port}`;
}

/** The repository whose mirror the clone at `cwd` was made from (its `origin`). */
export async function repositoryOf(config: WriterConfig, cwd: string): Promise<WriterRepository> {
  const origin = await runGit(cwd, ["remote", "get-url", "origin"]);
  const notAClone = `${cwd} is not a clone of a github-writer mirror. Clone one with git clone file://${config.mirrorDir}/<owner>/<name>.git, and work there.`;
  if (origin.code !== 0 || origin.stdout === "") throw new Error(notAClone);
  let path = origin.stdout;
  if (path.startsWith("file://")) path = fileURLToPath(path);
  const found = config.repositories.find((repository) => resolve(cwd, path).replace(/\/+$/, "") === mirrorPath(config, repository));
  if (!found) throw new Error(notAClone);
  return found;
}

/** The current branch of the clone at `cwd`. */
async function currentBranch(cwd: string): Promise<string> {
  const current = await runGit(cwd, ["symbolic-ref", "--short", "-q", "HEAD"]);
  if (current.code !== 0 || current.stdout === "") throw new Error("HEAD is detached. Switch to a branch first.");
  return current.stdout;
}

/**
 * Checks the clone, brings its `origin` up to date through the sidecar, and returns the branch on GitHub to push to:
 * `target` when given, otherwise the current branch's own name.
 */
async function prepare(
  config: WriterConfig,
  client: WriterClient,
  cwd: string,
  target?: string,
): Promise<{ repository: WriterRepository; branch: string }> {
  const repository = await repositoryOf(config, cwd);
  const local = await currentBranch(cwd);
  const branch = target ?? local;
  const status = await git(cwd, ["status", "--porcelain", "--untracked-files=no"]);
  if (status !== "") throw new Error(`There are uncommitted changes. Commit them first:\n${status}`);
  await client.sync(repository);
  await git(cwd, ["fetch", "--quiet", "--prune", "origin"]);
  return { repository, branch };
}

/**
 * Pushes HEAD to `branch` on GitHub. The bundle names `refs/heads/<branch>` whatever the local branch is called, so
 * that contexts keep their own local branches (shared by the worktrees of one clone) and share only the branch on
 * GitHub. It is made in a throwaway repository that borrows the clone's objects, so no local ref is touched.
 */
async function pushBranch(client: WriterClient, cwd: string, repository: WriterRepository, branch: string): Promise<"pushed" | "unchanged"> {
  const base = `origin/${repository.defaultBranch}`;
  const ahead = Number(await git(cwd, ["rev-list", "--count", `${base}..HEAD`]));
  if (ahead === 0) throw new Error(`Nothing to push: HEAD has no commits that ${base} does not have. Commit your changes first.`);
  const head = await git(cwd, ["rev-parse", "HEAD"]);
  const remote = await runGit(cwd, ["rev-parse", "--verify", "-q", `refs/remotes/origin/${branch}`]);
  if (remote.code === 0 && remote.stdout === head) return "unchanged";
  const objects = join(await git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"]), "objects");
  // Only what the mirror does not have yet: the sidecar has everything under origin.
  const known = (await git(cwd, ["for-each-ref", "--format=%(objectname)", "refs/remotes/origin"])).split("\n").filter(Boolean);
  const dir = mkdtempSync(join(tmpdir(), "github-writer-bundle-"));
  try {
    const scratch = join(dir, "scratch.git");
    await git(dir, ["init", "--quiet", "--bare", scratch]);
    writeFileSync(join(scratch, "objects", "info", "alternates"), `${objects}\n`);
    await git(scratch, ["update-ref", `refs/heads/${branch}`, head]);
    const file = join(dir, "push.bundle");
    await git(scratch, ["bundle", "create", "--quiet", file, `refs/heads/${branch}`, ...(known.length > 0 ? ["--not", ...known] : [])]);
    const result = await client.push(repository, branch, readFileSync(file));
    await git(cwd, ["update-ref", `refs/remotes/origin/${branch}`, result.sha]);
    return result.result;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Pushes the current branch of the clone at `cwd` through the sidecar, to `target` on GitHub when given. */
export async function pushWorkspace(config: WriterConfig, client: WriterClient, cwd: string, target?: string): Promise<string> {
  const { repository, branch } = await prepare(config, client, cwd, target);
  const result = await pushBranch(client, cwd, repository, branch);
  const where = `${repository.owner}/${repository.name}`;
  return result === "unchanged" ? `The branch ${branch} of ${where} on GitHub is already up to date.` : `Pushed ${branch} to ${where}.`;
}

/** Pushes the current branch and opens its pull request, or updates the open one it has. */
export async function pullRequestWorkspace(
  config: WriterConfig,
  client: WriterClient,
  cwd: string,
  input: { title?: string; body?: string; branch?: string },
): Promise<string> {
  const { branch: target, ...pull } = input;
  const { repository, branch } = await prepare(config, client, cwd, target);
  await pushBranch(client, cwd, repository, branch);
  const { created, pull: opened } = await client.pullRequest(repository, { branch, ...pull });
  if (created) return `Opened pull request #${opened.number}: ${opened.url}`;
  return `Pull request #${opened.number} (${opened.url}) now has the latest commits of ${branch}.`;
}

/**
 * The state of the latest pull request of the clone's current branch: open, merged, or closed without merging.
 * After a merge or a close, later work goes on a new branch from the latest default branch (ADR 0028).
 */
export async function pullRequestStatusWorkspace(config: WriterConfig, client: WriterClient, cwd: string, target?: string): Promise<string> {
  const repository = await repositoryOf(config, cwd);
  const branch = target ?? (await currentBranch(cwd));
  const pull = await client.latestPullRequest(repository, branch);
  if (!pull) return `The branch ${branch} has no pull request in ${repository.owner}/${repository.name}.`;
  const state = pull.state === "open" ? "is open" : pull.merged ? "was merged" : "was closed without merging";
  return `Pull request #${pull.number} (${pull.url}) of ${branch} ${state}. Title: ${pull.title}`;
}

/** Wakes Renovate for a `renovate/...` branch of one repository (`owner/name`) whose settings allow it. */
export async function renovateDispatch(config: WriterConfig, client: WriterClient, name: string, branch: string): Promise<string> {
  const repository = config.repositories.find((candidate) => `${candidate.owner}/${candidate.name}`.toLowerCase() === name.toLowerCase());
  if (!repository) {
    throw new Error(`${name} is not one of the repositories: ${config.repositories.map((r) => `${r.owner}/${r.name}`).join(", ")}.`);
  }
  await client.renovateDispatch(repository, branch);
  return (
    `Asked ${repository.owner}/${repository.name}'s Renovate workflow to make ${branch} now. ` +
    "Renovate opens or updates its pull request in a few minutes if the Dependency Dashboard has that branch; nothing happens if it does not."
  );
}

/** Brings the mirror of one repository (`owner/name`), or of every repository, up to date with GitHub. */
export async function syncMirrors(config: WriterConfig, client: WriterClient, name?: string): Promise<string> {
  const repositories =
    name === undefined
      ? config.repositories
      : config.repositories.filter((repository) => `${repository.owner}/${repository.name}`.toLowerCase() === name.toLowerCase());
  if (repositories.length === 0) {
    throw new Error(`${name} is not one of the repositories: ${config.repositories.map((r) => `${r.owner}/${r.name}`).join(", ")}.`);
  }
  const lines: string[] = [];
  for (const repository of repositories) {
    const { defaultBranch, head } = await client.sync(repository);
    lines.push(
      `${repository.owner}/${repository.name}: the mirror file://${mirrorPath(config, repository)} is up to date (${defaultBranch} at ${head.slice(0, 12)}). Run git fetch origin in its clones.`,
    );
  }
  return lines.join("\n");
}
