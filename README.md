# browserbench

Benchmarks agent browsers on real pages: load time, screenshots, network capture, CPU, RAM and rendering correctness. One visit = start (or reuse) browser → load page → screenshot → collect metrics → close.

Targets: [Google Chrome](https://github.com/chromium/chromium), [Firefox](https://github.com/mozilla-firefox/firefox) (Playwright build), [WebKit](https://github.com/WebKit/WebKit), [Moli](https://github.com/lexmount/moli), [Obscura](https://github.com/h4ckf0r0day/obscura), [OxiBrowser](https://github.com/project-oxi/oxibrowser), [Browserr](https://github.com/Omodaka9375/browserr), [Kitesurf](https://github.com/cloudflare/kitesurf).

<!-- BENCH:START -->

## Benchmark summary

- Fastest cold navigation: **moli (69 ms)**
- Fastest cold full visit (startup + load + screenshot): **obscura (507 ms)**
- Lowest cold CPU: **obscura (70 ms)**
- Lowest cold peak memory: **obscura (49 MB)**
- Fastest warm navigation: **moli (41 ms)**
- Lowest warm memory: **obscura (78 MB)**
- **Overall winner: obscura** (equal-weight mean rank 1.43 of 7)

## Overall ranking — karl-fail

Equal-weight mean rank across cold total/CPU/peak RSS/startup and warm navigation/CPU/peak RSS. Lower is better; only groups that rendered are ranked.

| # | Browser | Overall | Cold | Warm |
| --: | :-- | --: | --: | --: |
| 1 | **obscura** | 1.43 | 1.25 | 1.67 |
| 2 | **moli** | 2.57 | 2.50 | 2.67 |
| 3 | **oxi** | 3.14 | 2.25 | 4.33 |
| 4 | **webkit** | 4.14 | 4.75 | 3.33 |
| 5 | **browserr** | 4.57 | 4.25 | 5.00 |
| 6 | **chrome** | 5.57 | 6.00 | 5.33 |
| 7 | **firefox** | 6.57 | 7.00 | 6.67 |

<!-- BENCH:END -->

Capacity estimates for 1000 sessions: [SCALING.md](SCALING.md).

## Setup

```sh
./setup.sh              # installs all targets, builds and starts Kitesurf
./setup.sh --no-kitesurf
npm test                # fixture-based end-to-end check, no network needed
```

`setup.sh` installs Node deps, Playwright Chromium/Firefox/WebKit, verifies system Chrome (brew-installs if missing), downloads Moli/Obscura/OxiBrowser/Browserr, and builds/starts the local Kitesurf dev server. Re-run it after browser updates.

Notes:

- Firefox is Playwright's Firefox build. Stock Firefox cannot be driven by Playwright; it is not included.
- Kitesurf is CDP-compatible but runs as a long-lived local Workers dev server, so it is measured warm only. A Cloudflare paid plan is only needed for deploying.
- Browserr's SDK needs Python 3.10+ (setup uses `python3.12`; override with `PYTHON=...`).
- OxiBrowser's CDP server is incomplete (Playwright/Puppeteer connect fails), so it is driven through its `session` protocol. Its session has no network log; the HAR capability probe is recorded in `environment.json`.

## Run

```sh
npm run bench                                  # bench/plan.json: 100× karl.fail, 10× google.de, 5× amazon.de
npm run bench -- --run google-de               # one plan entry
npm run bench -- --url https://example.com --iterations 20
npm run bench -- --browsers chrome,firefox --scenarios cold --iterations 10
npm run bench -- --out results-2026-12         # separate result set
npm run report -- --out results-2026-12
```

Long runs (detached, progress + ETA in the log):

```sh
npm run bench:start -- --plan bench/plan.json
npm run bench:status          # pid, elapsed, last progress lines
tail -f results/run.log       # per-group and every-10-visits progress with ETA
npm run bench:stop            # stops only the recorded run and its children
```

A full 100× plan (karl.fail ×100, google.de ×10, amazon.de ×5 across all browsers) takes about 40 minutes on an M4 MacBook Air (measured: 38m53s for 1,725 visits).

Plan file (`bench/plan.json`):

```json
{
  "defaults": { "iterations": 100, "browsers": ["chrome", "firefox"], "scenarios": ["cold", "warm"] },
  "runs": [
    { "name": "karl-fail", "url": "https://karl.fail/", "iterations": 100 },
    { "name": "google-de", "url": "https://www.google.de/", "iterations": 10 },
    { "name": "amazon-de", "url": "https://www.amazon.de/", "iterations": 5 }
  ]
}
```

Per-run `iterations`, `scenarios` and `browsers` override the defaults; CLI flags override both. Results land in `results/` (`--out` changes it):

- `raw/<run>__<browser>__<scenario>.jsonl` — one record per visit
- `summary.json`, `summary.csv` — aggregates and flat table
- `REPORT.md` — shareable report with a final side-by-side table and ASCII bar charts for performance, CPU and memory
- `screenshots/` — visits 1, middle, last
- `environment.json` — host, versions, install sizes, latency, Oxi HAR probe

## Repeat after updates

Re-run setup, then the plan with a fresh output dir, then compare:

```sh
./setup.sh
npm run bench -- --out results-new
npm run report -- --out results-new --baseline results/summary.json
```

The report gains a change table with navigation / CPU / RSS / screenshot deltas and success-rate before → after. Use the same plan and machine for a meaningful comparison.

## Fair rendering check

Speed only counts when the page actually rendered. For every visit we check: non-blank screenshot, HTTP status, and DOM/text/image volume at least 40% of Chrome on the same page and scenario. The report shows a **Rendered** percentage per group; the comparison table and ASCII charts include only groups that rendered at least 80% of visits, and name the excluded browsers. Raw data for failed/partial renders is still published.

## Scenarios

- **Cold** — fresh browser process per visit; includes startup. For Kitesurf this is skipped.
- **Warm** — one process, a new page per visit; process startup excluded, context cache shared (realistic agent reuse).

Browserr cold and warm both start the engine once per visit/process; a cold run spawns a fresh Browserr daemon.

## Metrics per visit

Timings: startup, navigation, DOMContentLoaded/load, TTFB, DNS/connect/TLS/request/download (when the engine exposes Performance API), eval, screenshot, shutdown, total.

Process: cumulative CPU (user+sys) of the full process tree, CPU/wall %, peak RSS, idle RSS, peak process count. Sampled every 100 ms.

Page: title, status, DOM element/script/image/link counts, text length, HTML bytes, viewport, UA.

Network: per-request URL/method/type/status, content type/length/encoding, cache headers, `cf-ray`, request counts by type/status, failed requests, transferred bytes.

Rendering: PNG dimensions/bytes, SHA, luminance std-dev, colour buckets, non-blank flag, 64-bit dHash, frame consistency, dHash distance to Chrome. `Render OK` = non-blank screenshot + DOM elements + text.

Warm extras: FCP/LCP/CLS, long tasks, page errors, console errors, resource timing.

## Cleanup

Every group closes its browser/server and the runner kills only process trees it started (tracked PIDs, then descendants). It never matches processes by name, so your own Chrome/Firefox/containers are untouched. `Ctrl-C` runs the same cleanup. After a plan that includes Kitesurf, the setup-recorded dev server is stopped; set `RENDERBENCH_KEEP_KITESURF=1` to keep it warm for the next run.

## Code map

```
bench/run.mjs                 CLI, plan, per-visit orchestration
bench/plan.json               pages and iteration counts
bench/config.mjs              browser registry, plan/CLI parsing
bench/adapters/playwright.mjs  Chrome/Firefox/WebKit/Moli/Obscura/Kitesurf
bench/adapters/oxi.mjs        OxiBrowser session protocol
bench/adapters/browserr.mjs   Browserr Python daemon
bench/browserr_runner.py      Browserr SDK wrapper (one-shot + daemon)
bench/report.mjs              aggregation + markdown/CSV
bench/test.mjs, fixture.mjs   end-to-end test with local deterministic page
bench/lib/                    sampling, PNG scoring, Playwright page probes
```

## Honest limits

- Real pages over the public internet: absolute timings vary by network and Cloudflare colo; compare ratios and use the latency probe.
- CPU is sampled, so very short-lived helper processes may be missed (lower bound). Playwright startup CPU is not sampled before the browser process is observable.
- Browserr exposes only fetch/XHR, not document subresources; OxiBrowser exposes no per-visit network list in its session protocol.
- OxiBrowser screenshots are full-page; other engines capture the 1280×800 viewport. Dimensions are recorded per run.
- Kitesurf's local dev server includes Workers runtime overhead; its process tree is sampled via the listening port plus matching processes.
