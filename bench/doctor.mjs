#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { BROWSERS, FIXTURE_BROWSERS, ROOT, validateBrowsers } from "./config.mjs";

const { values } = parseArgs({
  options: { browsers: { type: "string" }, json: { type: "boolean" }, help: { type: "boolean", short: "h" } },
});
if (values.help) {
  console.log("Usage: node bench/doctor.mjs [--browsers chromium,firefox,webkit] [--json]");
  process.exit(0);
}

const names = values.browsers?.split(",").map((name) => name.trim()) ?? FIXTURE_BROWSERS;
try { validateBrowsers(names); }
catch (error) {
  console.error(error.message);
  process.exit(2);
}

function command(program, args) {
  try {
    return execFileSync(program, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 10000 }).trim();
  } catch (error) {
    throw new Error(error.stderr?.trim().split("\n")[0] || error.message, { cause: error });
  }
}

const assets = readFileSync(join(ROOT, "bench/browser-assets.tsv"), "utf8").trim().split("\n")
  .map((row) => row.split("\t"));

async function check(name) {
  const spec = BROWSERS[name];
  const result = { name };
  try {
    if (spec.mode === "launch") {
      const pw = await import("playwright");
      const engine = name === "chrome" || name === "chromium" ? pw.chromium : pw[name];
      const options = name === "chrome" ? { channel: "chrome" } : {};
      const browser = await engine.launch({ ...options, timeout: 15000 });
      try {
        result.version = browser.version();
        result.source = name === "chrome" ? "system installation" : "Playwright lockfile";
      } finally {
        await browser.close();
      }
    } else if (name === "kitesurf") {
      result.revision = command("git", ["-C", "kitesurf-src", "rev-parse", "HEAD"]);
      result.dirty = command("git", ["-C", "kitesurf-src", "status", "--porcelain", "--untracked-files=no"]) !== "";
      const response = await fetch(`http://127.0.0.1:${spec.port}/json/version`, { signal: AbortSignal.timeout(2000) });
      if (!response.ok) throw new Error(`CDP endpoint returned HTTP ${response.status}`);
      const endpoint = await response.json();
      if (!endpoint.webSocketDebuggerUrl) throw new Error("CDP endpoint did not advertise a WebSocket");
      result.version = endpoint.Browser ?? result.revision;
      result.source = result.dirty ? "modified local checkout" : "local checkout";
    } else {
      const [program, ...args] = spec.versionCmd;
      result.version = command(join(ROOT, program), args);
      const [, repo, tag, asset, digest] = assets.find(([key]) => key === name);
      const expected = tag.slice(1);
      const url = `https://github.com/${repo}/releases/download/${tag}/${asset}`;
      let receipt = "";
      try { receipt = readFileSync(join(ROOT, "browsers", name, ".renderbench-release"), "utf8").trim(); }
      catch (error) { if (error.code !== "ENOENT") throw error; }
      result.source = receipt === `${url}\n${digest}` ? "checksummed release install" : "local executable";
      result.expected_version = expected;
      result.pinned_version = result.version === expected || result.version.endsWith(` ${expected}`);
      if (name === "browserr") {
        result.python = command(process.env.PYTHON || "python3.12", [
          "-B", "-c", "import sys; assert sys.version_info >= (3, 10), 'Python 3.10+ required'; sys.path.insert(0, 'browsers/browserr'); from driver import Driver, EngineDeadError, EvalError; print(sys.version.split()[0])",
        ]);
      }
    }
    result.ok = true;
  } catch (error) {
    result.ok = false;
    result.error = (error.cause?.code === "ECONNREFUSED" ? "CDP server is stopped. Start Kitesurf before running." : error.message).split("\n")[0];
  }
  return result;
}

const supportedNode = Number(process.versions.node.split(".")[0]) >= 26;
const checks = [];
for (const name of names) checks.push(await check(name));
const ok = process.platform === "darwin" && supportedNode && checks.every((check) => check.ok);
if (values.json) {
  console.log(JSON.stringify({ ok, platform: process.platform, arch: process.arch, node: process.version, browsers: checks }, null, 2));
} else {
  console.log(`Renderbench doctor | ${process.platform}/${process.arch} | Node ${process.version}`);
  if (process.platform !== "darwin") console.log("FAIL  Benchmark measurements currently support macOS.");
  if (!supportedNode) console.log("FAIL  Node.js 26 or newer is required.");
  for (const browser of checks) {
    const versionNote = browser.pinned_version === false ? `, setup pin ${browser.expected_version}` : "";
    console.log(`${browser.ok ? " OK " : "FAIL"}  ${browser.name.padEnd(10)} ${browser.ok ? `${browser.version} [${browser.source}${versionNote}]` : browser.error}`);
  }
}
process.exitCode = ok ? 0 : 1;
