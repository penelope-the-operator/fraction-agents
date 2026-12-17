# syntax=docker/dockerfile:1
FROM node:26.15.0-trixie-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
# The checker of the reply contract, which the host shares with the Pi package's submit_reply tool (ADR 0015).
COPY pi-package/lib/reply.ts ./pi-package/lib/reply.ts
RUN npm run build

# The generic host: the A2A adapter as PID 1, and pi, which it starts once per context.
FROM node:26.15.0-trixie-slim AS host
ENV NODE_ENV=production
# What pi's own container recipe installs: a shell and git for its tools, ripgrep for search, CA certificates.
# curl and jq for vuln-responder (ADR 0028): it reads advisories with curl, and fleet-infra's VEX check runs on jq.
RUN apt-get update \
  && apt-get install -y --no-install-recommends bash ca-certificates curl git jq ripgrep \
  && rm -rf /var/lib/apt/lists/*
RUN npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.10.0 \
  && npm cache clean --force
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist/src ./dist/src
COPY --from=build /app/dist/pi-package ./dist/pi-package
# Mermaid's browser bundle, which the report pages serve from their own origin (ADR 0021). The package itself is a
# dev dependency: only this one file is needed.
COPY --from=build /app/node_modules/mermaid/dist/mermaid.min.js ./dist/assets/mermaid.min.js
# The fraction-agents Pi package (ADR 0008). Agents load it by this path from their settings, so its version is
# the image's. Its TypeScript runs as is: pi loads the extensions, and node runs the workspace command.
COPY pi-package/package.json /opt/fraction-agents/pi-package/package.json
COPY pi-package/extensions /opt/fraction-agents/pi-package/extensions
COPY pi-package/lib /opt/fraction-agents/pi-package/lib
COPY pi-package/bin /opt/fraction-agents/pi-package/bin
# Mount points for the host's data (tasks, sessions, pi's working directory) and pi's agent directory.
# A new volume inherits this ownership and mode, so the unprivileged user can write without running as root.
RUN mkdir -p /data /agent \
  && chown node:node /data /agent \
  && chmod 700 /data /agent
USER node
EXPOSE 8080
ENTRYPOINT ["node", "/app/dist/src/main.js"]
CMD ["--config", "/etc/fraction-agents/config.json"]

# The web researcher (ADR 0013): the generic host with a headless browser, the Pi packages that fetch pages and drive
# the browser, and the browser CLI. Built with --target web-researcher; the Wiki keeper's image stays without them.
FROM host AS web-researcher
USER root
# Debian's Chromium, and CJK fonts so that Japanese pages read and screenshot properly.
# trixie-security: pin both packages so a cached older apt layer cannot satisfy this build.
RUN apt-get update \
  && apt-get install -y --no-install-recommends chromium=156.0.8078.149-1~deb13u1 chromium-common=156.0.8078.149-1~deb13u1 fonts-noto-cjk \
  && rm -rf /var/lib/apt/lists/*
# The versions are pinned by the lock. Pi provides the packages' peer dependencies (.npmrc: legacy-peer-deps).
WORKDIR /opt/fraction-agents/web-researcher
COPY images/web-researcher/package.json images/web-researcher/package-lock.json images/web-researcher/.npmrc ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
# Keep install scripts disabled: npm installs the matching optional platform package. This Debian image uses GNU
# libc. Like the official launcher, place the native binary in agent-browser's own bin/ so its bundled data stays
# discoverable, and set its execute bit as root before the node user runs it.
RUN case "$(uname -m)" in \
      x86_64) arch=x64 ;; \
      aarch64) arch=arm64 ;; \
      *) echo "no agent-browser binary for $(uname -m)" >&2; exit 1 ;; \
    esac \
  && binary="agent-browser-linux-$arch" \
  && cp "node_modules/@agent-browser/cli-linux-$arch-gnu/bin/agent-browser" "node_modules/agent-browser/bin/$binary" \
  && cd node_modules/agent-browser/bin \
  && chmod 755 "$binary" \
  && ln -s "$PWD/$binary" /usr/local/bin/agent-browser \
  && agent-browser --version
# Chromium's managed policy: no local files (the agent directory holds the login), and no obvious in-cluster names.
COPY images/web-researcher/chromium-policy.json /etc/chromium/policies/managed/web-researcher.json
# The browser CLI's and its Pi package's settings, in the node user's home (pi gets HOME from the host).
COPY --chown=node:node images/web-researcher/agent-browser.json /home/node/.agent-browser/config.json
COPY --chown=node:node images/web-researcher/pi-agent-browser-native.json /home/node/.pi/config/pi-agent-browser-native/config.json
WORKDIR /app
USER node

# The news agent (ADR 0017): the generic host with the Pi package that reads a page (fetch_content, the same reader as
# the web researcher's). Its collector runs in the same image, beside the host (bin/news-collect.ts). Built with
# --target news-agent; no browser.
FROM host AS news-agent
USER root
# The version is pinned by the lock. Pi provides the package's peer dependencies (.npmrc: legacy-peer-deps).
WORKDIR /opt/fraction-agents/news-agent
COPY images/news-agent/package.json images/news-agent/package-lock.json images/news-agent/.npmrc ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
WORKDIR /app
USER node

# The deep researcher (ADR 0022): the generic host with the Pi package that reads a page, and fd for pi's find tool
# (git and ripgrep, for the clones and pi's grep, are in the host already). It clones and reads public repositories
# and never runs them. Built with --target deep-researcher; no browser.
FROM host AS deep-researcher
USER root
# Debian names fd's command fdfind; pi looks for both names, and would otherwise download fd at its first find.
RUN apt-get update \
  && apt-get install -y --no-install-recommends fd-find \
  && rm -rf /var/lib/apt/lists/*
# The version is pinned by the lock. Pi provides the package's peer dependencies (.npmrc: legacy-peer-deps).
WORKDIR /opt/fraction-agents/deep-researcher
COPY images/deep-researcher/package.json images/deep-researcher/package-lock.json images/deep-researcher/.npmrc ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
WORKDIR /app
USER node

# The generic host is the default target.
FROM host
