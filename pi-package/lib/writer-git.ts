import { spawn } from "node:child_process";

import type { GitResult } from "./git.ts";
import { WriterError } from "./writer-error.ts";

const MAX_OUTPUT = 16 * 1024 * 1024;
const OPERATION_MS = 90_000;

export type WriterGit = ReturnType<typeof writerGit>;

/** One budget per mirror operation, starting before the repository lock. Never race the lock against a timer. */
export function writerGit(commandMs: number) {
  const deadline = performance.now() + OPERATION_MS;
  async function runGit(cwd: string, args: readonly string[], env: Record<string, string> = {}): Promise<GitResult> {
    const remaining = deadline - performance.now();
    if (remaining <= 0) throw new WriterError(504, "Git operation deadline exceeded. Check the remote before retrying a write.");
    return execute(cwd, args, env, Math.min(commandMs, remaining));
  }
  async function git(cwd: string, args: readonly string[]): Promise<string> {
    const result = await runGit(cwd, args);
    if (result.code !== 0) throw new Error(`git ${args[0]} failed: ${result.stderr || result.stdout || `exit ${result.code}`}`);
    return result.stdout;
  }
  return { runGit, git };
}

/** Linux sidecar only. Give Git and its helpers their own process group; keep maintenance in it too. */
function execute(cwd: string, args: readonly string[], env: Record<string, string>, timeout: number): Promise<GitResult> {
  return new Promise((resolve, reject) => {
    const child = spawn("git", ["-c", "maintenance.autoDetach=false", "-c", "gc.autoDetach=false", ...args], {
      cwd,
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0", ...env },
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let failure: Error | undefined;
    let escalation: NodeJS.Timeout | undefined;
    function signalGroup(signal: NodeJS.Signals) {
      if (!child.pid) return;
      try {
        process.kill(-child.pid, signal);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ESRCH") child.kill(signal);
      }
    }
    function stop(error: Error) {
      if (failure) return;
      failure = error;
      signalGroup("SIGTERM"); // allow Git to unlink lock files
      escalation = setTimeout(() => {
        signalGroup("SIGKILL");
        // A pipe inherited outside the group must not hold the mirror lock forever.
        child.stdout.destroy();
        child.stderr.destroy();
      }, 1_000);
    }
    const timer = setTimeout(() => {
      const command = args[0] === "-c" ? args[2] : args[0];
      stop(new WriterError(504, `git ${command} timed out. A push may have succeeded; check the remote before retrying.`));
    }, timeout);
    function collect(stream: NodeJS.ReadableStream) {
      const chunks: Buffer[] = [];
      let bytes = 0;
      stream.on("error", stop);
      stream.on("data", (chunk: Buffer) => {
        if (failure) return;
        bytes += chunk.length;
        if (bytes > MAX_OUTPUT) stop(new WriterError(502, "Git output limit exceeded. Check the remote before retrying a write."));
        else chunks.push(chunk);
      });
      return () => Buffer.concat(chunks).toString().trim();
    }
    const stdout = collect(child.stdout);
    const stderr = collect(child.stderr);
    child.on("error", stop);
    // Wait for the process and pipes, not just 'exit': helpers may still hold them.
    child.once("close", (code) => {
      clearTimeout(timer);
      clearTimeout(escalation);
      if (failure) {
        signalGroup("SIGKILL"); // also catch helpers that closed their pipes but ignored TERM
        reject(failure);
      } else {
        resolve({ code: code ?? 1, stdout: stdout(), stderr: stderr() });
      }
    });
  });
}
