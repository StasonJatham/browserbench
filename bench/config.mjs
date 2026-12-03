import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

export const ROOT = resolve(import.meta.dirname, "..");
export const BIN = join(ROOT, "browsers");
export const DEFAULT_PLAN = join(ROOT, "bench", "plan.json");
export const DEFAULT_BROWSERS = ["chrome", "firefox", "webkit", "moli", "obscura", "oxi", "browserr", "kitesurf"];

// mode: launch = Playwright-managed process; cdp = local CDP server started per visit;
// oxi/browserr = their own automation protocols; kitesurf = long-running external dev server.
export const BROWSERS = {
  chrome: { label: "Google Chrome (system)", repo: "https://github.com/chromium/chromium", family: "Chromium", protocol: "Playwright", mode: "launch", versionCmd: ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--version"], path: "/Applications/Google Chrome.app" },
  firefox: { label: "Firefox (Playwright build)", repo: "https://github.com/mozilla-firefox/firefox", family: "Gecko", protocol: "Playwright", mode: "launch" },
  webkit: { label: "WebKit (Playwright build)", repo: "https://github.com/WebKit/WebKit", family: "WebKit", protocol: "Playwright", mode: "launch" },
  moli: { label: "Moli", repo: "https://github.com/lexmount/moli", family: "Moli (Rust)", protocol: "CDP", mode: "cdp", bin: "moli/moli", args: ["serve", "--layout", "--resource"], versionCmd: ["browsers/moli/moli", "--version"], path: "browsers/moli/moli" },
  obscura: { label: "Obscura", repo: "https://github.com/h4ckf0r0day/obscura", family: "Obscura (Rust)", protocol: "CDP", mode: "cdp", bin: "obscura/obscura", args: ["serve"], versionCmd: ["browsers/obscura/obscura", "--version"], path: "browsers/obscura" },
  oxi: { label: "OxiBrowser", repo: "https://github.com/project-oxi/oxibrowser", family: "OxiBrowser (Rust/Boa)", protocol: "CLI session", mode: "oxi", bin: "oxi/oxibrowser", versionCmd: ["browsers/oxi/oxibrowser", "--version"], path: "browsers/oxi" },
  browserr: { label: "Browserr", repo: "https://github.com/Omodaka9375/browserr", family: "Browserr (Servo)", protocol: "native driver socket", mode: "browserr", bin: "browserr/engine", cold: true, warm: true, versionCmd: ["browsers/browserr/engine", "--version"], path: "browsers/browserr" },
  kitesurf: { label: "Kitesurf", repo: "https://github.com/cloudflare/kitesurf", family: "Kitesurf (Cloudflare Workers)", protocol: "CDP WebSocket", mode: "kitesurf", port: 8787, cold: false, warm: true, versionCmd: ["git", "-C", "kitesurf-src", "rev-parse", "--short", "HEAD"], path: "kitesurf-src" },
};

export function loadPlan(cli) {
  const defaults = {
    iterations: 100, interval_ms: 100, settle_ms: 200, timeout_ms: 30000,
    browsers: DEFAULT_BROWSERS, scenarios: ["cold", "warm"],
  };
  let plan = { defaults: {}, runs: [] };
  const planPath = cli.plan ?? (existsSync(DEFAULT_PLAN) ? DEFAULT_PLAN : null);
  if (planPath) plan = JSON.parse(readFileSync(planPath, "utf8"));
  const d = { ...defaults, ...(plan.defaults || {}) };
  const override = (v, fallback) => (v === undefined ? fallback : v);

  let runs = (plan.runs?.length ? plan.runs : [{ name: "karl-fail", url: "https://karl.fail/" }]).map((r) => ({
    name: r.name || new URL(r.url).hostname.replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
    url: r.url,
    iterations: override(cli.iterations, override(r.iterations, d.iterations)),
    scenarios: override(cli.scenarios, r.scenarios || d.scenarios),
    browsers: override(cli.browsers, r.browsers || d.browsers),
  }));
  if (cli.url) runs = [{ name: cli.name || new URL(cli.url).hostname.replace(/[^a-z0-9]+/gi, "-").toLowerCase(), url: cli.url, iterations: override(cli.iterations, d.iterations), scenarios: override(cli.scenarios, d.scenarios), browsers: override(cli.browsers, d.browsers) }];
  if (cli.run?.length) runs = runs.filter((r) => cli.run.includes(r.name));
  if (!runs.length) throw new Error("no runs selected");

  for (const r of runs) {
    if (!r.url) throw new Error(`run ${r.name}: url required`);
    r.name = String(r.name).replace(/[^a-z0-9._-]+/gi, "-").toLowerCase();
    for (const b of r.browsers) if (!BROWSERS[b]) throw new Error(`unknown browser: ${b}`);
    if (!r.scenarios.every((s) => s === "cold" || s === "warm")) throw new Error(`run ${r.name}: scenarios must be cold/warm`);
  }
  return {
    defaults: { ...d, ...pickCli(cli), plan: planPath },
    runs,
  };
}

function pickCli(cli) {
  const out = {};
  for (const k of ["iterations", "interval_ms", "settle_ms", "timeout_ms", "out"]) if (cli[k] !== undefined) out[k] = cli[k];
  return out;
}

export function parseCli(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      plan: { type: "string" }, run: { type: "string", multiple: true },
      browsers: { type: "string" }, scenarios: { type: "string" },
      iterations: { type: "string" }, interval: { type: "string" },
      settle: { type: "string" }, timeout: { type: "string" },
      url: { type: "string" }, name: { type: "string" }, out: { type: "string" },
      help: { type: "boolean", short: "h" },
    },
    strict: true,
    allowPositionals: false,
  });
  const num = (v) => (v === undefined ? undefined : Number(v));
  return {
    plan: values.plan, run: values.run,
    browsers: values.browsers?.split(",").filter(Boolean),
    scenarios: values.scenarios?.split(",").filter(Boolean),
    iterations: num(values.iterations), interval_ms: num(values.interval),
    settle_ms: num(values.settle), timeout_ms: num(values.timeout),
    url: values.url, name: values.name, out: values.out, help: values.help,
  };
}
