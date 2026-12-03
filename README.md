# Renderbench

Run the same browser workload on your Mac and compare navigation, visit time, CPU, peak RSS, and rendering. Start with the bundled local fixture for repeatable measurements. Use the live-site plan to see how each adapter behaves on public pages.

## Quickstart

Requires macOS and Node.js 26 or later. [`.nvmrc`](.nvmrc) pins Node.js **26.14.0** for reproducible runs. If you use nvm, run `nvm install` and `nvm use` from the repository root.

```sh
./setup.sh
npm run bench
```

Setup installs the Chromium, Firefox, and WebKit builds selected by the Playwright lockfile. The default benchmark runs 20 cold and 20 warm visits per browser on the local fixture. It generates `results-local/REPORT.md` automatically. Run `npm run doctor` to check your setup.

Use a fresh output directory per run. The runner protects existing datasets. For repeat runs, pass a fresh directory with `npm run bench -- --out results-repeat`.

## Live progress and diagnostics

A foreground terminal shows the current browser and round, a live progress bar, ETA, and per-visit timings and resource measurements. Persistent log lines use UTC timestamps, a level, an event name, and named fields. Strings are JSON-quoted, and unavailable values are `null`. Redirected and detached runs stay ANSI-free. The main events are `run_started`, `block_started`, `visit_finished`, `progress`, `run_finished`, and `report_written`.

```sh
npm run bench:start -- --seed workstation-1 --trace --trace-samples --out results-trace
npm run bench:status -- --out results-trace
tail -f results-trace/run.log
```

Use `npm run bench:stop -- --out results-trace` to stop a detached run. Completed raw visits remain available for reporting.

- `--trace-samples` retains timestamped process-tree CPU and RSS points under `cpu.samples` in the measured JSONL.
- `--trace` runs one additional fresh-session diagnostic per workload and supported Playwright browser after measurement. Open a trace with `npx playwright show-trace results-trace/traces/fixture__chromium.zip`. These visits do not enter benchmark aggregates. Trace ZIPs can contain DOM snapshots, screenshots and request data.
- `environment.json` records the workload checksum, settings, seed, exact visit blocks, host, browser versions, and diagnostic paths. The [data dictionary](results/README.md) describes the raw fields.

## How to compare fairly

| Setting | Fixture protocol |
| --- | --- |
| Workload | Versioned local HTML with CSS, JavaScript, two PNGs, fetch and XHR. All responses use `Cache-Control: no-store`. |
| Validation | HTTP 200, scripted DOM and CSS checks, both images loaded, successful fetch and XHR, and a nonblank 1280×800 screenshot at DPR 1. Every planned visit must pass for that cohort to appear in the charts. |
| Cold | A fresh browser and context for each measured visit. Total includes session startup and shutdown. |
| Warm | One browser and context per block. One unmeasured fixture visit primes every warm block, then each measured visit opens a new page. |
| Order | The seed determines the first order. Up to five rounds rotate the first browser/scenario cohort. One block runs at a time. |
| Timings | Navigation measures through the load event. Fixture readiness is recorded separately. Total includes the adapter's visit work, including screenshot and the configured settle delay. |
| Resource sampling | Process-tree CPU and RSS are sampled every 100 ms by default. CPU can miss startup and brief helpers. Peak RSS can miss brief spikes and counts shared resident pages for each process. |

Repeat with a new output directory and the same settings, seed, and browser matrix. Keep the host, OS, power mode, and background load stable when testing a browser change. Run several seeds if you want to check sensitivity to execution order.

```sh
npm run bench -- --iterations 20 --seed workstation-1 --out results-repeat
npm run report -- --out results-repeat --baseline results-local/summary.json
```

The report checks workload, measurement settings, and schedule before calculating deltas. Navigation tail values are shown from 20 samples onward. Read small differences alongside the sample counts and distributions.

## Supported browsers and live sites

Renderbench supports this fixed list: `chromium`, `chrome`, `firefox`, `webkit`, `moli`, `obscura`, `oxi`, `browserr`, and `kitesurf`. The local fixture supports Chromium, system Chrome, Firefox, and WebKit.

```sh
./setup.sh --browsers chrome,firefox,webkit,moli,obscura,oxi,browserr
npm run doctor -- --browsers chrome,firefox,webkit,moli,obscura,oxi,browserr
npm run bench -- --live --run karl-fail --browsers chrome,firefox,webkit,moli,obscura,oxi,browserr \
  --iterations 20 --seed live-1 --out results-live
```

The optional native releases require Apple Silicon. Setup verifies their [pinned archive checksums](bench/browser-assets.tsv). Install system Chrome in `/Applications` before selecting it. Browserr needs Python 3.10+ and defaults to `python3.12`. Set `PYTHON` if you use another interpreter. Existing browser builds without install receipts are identified by `doctor`.

Use `./setup.sh --all` for the matrix including Kitesurf. Kitesurf requires Git, pnpm 9.15.4, Bazelisk, and GNU tar from Homebrew. Setup checks out a pinned revision and prints the command to run the local Workers server in a separate terminal. Kitesurf is warm-only. Obscura and OxiBrowser block the loopback fixture in their default configurations. The fixture command supports Playwright-managed browser launches and leaves native browser protections enabled.

The [live plan](bench/plan.json) includes karl.fail, Google.de, and Amazon.de. To specify a different site, pass `--url`. Live charts require a usable Chrome reference for each scenario and at least 80% matching renders in a complete group. Live render matching is a coarse screen for partial output. Consent screens, network routing, caches and adapter differences can still affect results. OxiBrowser captures full-page screenshots, and several adapters report only partial network evidence.

## Source and outputs

| Path | Role |
| --- | --- |
| [bench/doctor.mjs](bench/doctor.mjs) | Launch checks and installed browser provenance |
| [bench/run.mjs](bench/run.mjs) | CLI, dataset lifecycle, and execution |
| [bench/fixture.mjs](bench/fixture.mjs) · [bench/lib/schedule.mjs](bench/lib/schedule.mjs) | Local workload and seeded run order |
| [bench/adapters/](bench/adapters) · [bench/lib/visit.mjs](bench/lib/visit.mjs) | Browser adapters and visit measurement |
| [bench/lib/sampler.mjs](bench/lib/sampler.mjs) · [bench/lib/traces.mjs](bench/lib/traces.mjs) | Process sampling and diagnostic captures |
| [bench/report.mjs](bench/report.mjs) · [bench/lib/report-charts.mjs](bench/lib/report-charts.mjs) | Reports, ASCII charts, and baseline deltas |

## Archived live benchmark

The [published report](results/REPORT.md) covers 1,725 visits on an Apple M4 MacBook Air. It uses the archived timing protocol. See the [capacity model](SCALING.md) for a process-per-session projection.

<!-- BENCH:START -->

## Browser comparison · karl-fail

Compares visits that matched a same-scenario Chrome reference. Groups need a complete run and at least 80% matched visits.
A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.

### Cold visits

| Browser | Recorded | OK | Matched | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 100/100 | 100/100 | 100/100 | 84 | 117 | 953 | 1940 | 673 | Eligible |
| firefox | 100/100 | 100/100 | 100/100 | 239 | 333 | 2512 | 5365 | 1036 | Eligible |
| webkit | 100/100 | 100/100 | 100/100 | 129 | 220 | 842 | 470 | 123 | Eligible |
| moli | 100/100 | 100/100 | 100/100 | 69 | 97 | 547 | 180 | 78 | Eligible |
| obscura | 100/100 | 100/100 | 100/100 | 87 | 118 | 507 | 70 | 49 | Eligible |
| oxi | 100/100 | 100/100 | 100/100 | 168 | 243 | 568 | 200 | 75 | Eligible |
| browserr | 100/100 | 96/100 | 96/100 | 248 | 2398 | 807 | 340 | 144 | Eligible |

**Visit total p50** · lower is better

```text
Browser   0                           | 2511.65 ms
          +----------------------------+      p50    n  vs chrome
obscura   |######                      |    506.8  100  0.53x
moli      |######                      |      547  100  0.57x
oxi       |######                      |    567.5  100  0.60x
browserr  |#########                   |   806.85   96  0.85x
webkit    |#########                   |    841.7  100  0.88x
chrome    |###########                 |    952.7  100  1.00x
firefox   |############################|  2511.65  100  2.64x
```

**Navigation p50** · lower is better

```text
Browser   0                           | 248.1 ms
          +----------------------------+     p50    n  vs chrome
moli      |########                    |    69.4  100  0.82x
chrome    |##########                  |   84.45  100  1.00x
obscura   |##########                  |   86.75  100  1.03x
webkit    |###############             |  129.45  100  1.53x
oxi       |###################         |  168.45  100  1.99x
firefox   |########################### |  238.65  100  2.83x
browserr  |############################|   248.1   96  2.94x
```

**Sampled CPU p50** · lower is better

```text
Browser   0                           | 5365 ms
          +----------------------------+    p50    n  vs chrome
obscura   |#                           |     70  100  0.04x
moli      |#                           |    180  100  0.09x
oxi       |#                           |    200  100  0.10x
browserr  |##                          |    340   96  0.18x
webkit    |##                          |    470  100  0.24x
chrome    |##########                  |   1940  100  1.00x
firefox   |############################|   5365  100  2.77x
```

**Peak RSS p50** · lower is better

```text
Browser   0                           | 1036 MiB
          +----------------------------+     p50    n  vs chrome
obscura   |#                           |    48.8  100  0.07x
oxi       |##                          |    75.2  100  0.11x
moli      |##                          |   77.65  100  0.12x
webkit    |###                         |   122.7  100  0.18x
browserr  |####                        |  143.95   96  0.21x
chrome    |##################          |     673  100  1.00x
firefox   |############################|    1036  100  1.54x
```

### Warm visits

| Browser | Recorded | OK | Matched | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 100/100 | 100/100 | 100/100 | 66 | 87 | 345 | 600 | 659 | Eligible |
| firefox | 100/100 | 100/100 | 100/100 | 70 | 104 | 351 | 870 | 1332 | Eligible |
| webkit | 100/100 | 100/100 | 100/100 | 82 | 109 | 319 | 40 | 123 | Eligible |
| moli | 100/100 | 100/100 | 100/100 | 41 | 51 | 347 | 100 | 92 | Eligible |
| obscura | 100/100 | 100/100 | 100/100 | 45 | 69 | 324 | 70 | 78 | Eligible |
| oxi | 100/100 | 100/100 | 100/100 | 130 | 174 | 436 | 280 | 85 | Eligible |
| browserr | 100/100 | 100/100 | 100/100 | 227 | 243 | 462 | 80 | 230 | Eligible |
| kitesurf | 100/100 | 100/100 | 100/100 | 235 | 356 | 665 | 540 | 707 | Eligible |

**Visit total p50** · lower is better

```text
Browser   0                           | 664.55 ms
          +----------------------------+     p50    n  vs chrome
webkit    |#############               |  319.15  100  0.93x
obscura   |##############              |  324.45  100  0.94x
chrome    |###############             |   344.5  100  1.00x
moli      |###############             |     347  100  1.01x
firefox   |###############             |   350.5  100  1.02x
oxi       |##################          |  436.45  100  1.27x
browserr  |###################         |   461.7  100  1.34x
kitesurf  |############################|  664.55  100  1.93x
```

**Navigation p50** · lower is better

```text
Browser   0                           | 234.55 ms
          +----------------------------+     p50    n  vs chrome
moli      |#####                       |   40.65  100  0.62x
obscura   |#####                       |    45.3  100  0.69x
chrome    |########                    |    65.7  100  1.00x
firefox   |########                    |    70.4  100  1.07x
webkit    |##########                  |    81.5  100  1.24x
oxi       |################            |   130.4  100  1.98x
browserr  |########################### |  227.45  100  3.46x
kitesurf  |############################|  234.55  100  3.57x
```

**Sampled CPU p50** · lower is better

```text
Browser   0                           | 870 ms
          +----------------------------+    p50    n  vs chrome
webkit    |#                           |     40  100  0.07x
obscura   |##                          |     70  100  0.12x
browserr  |###                         |     80  100  0.13x
moli      |###                         |    100  100  0.17x
oxi       |#########                   |    280  100  0.47x
kitesurf  |#################           |    540  100  0.90x
chrome    |###################         |    600  100  1.00x
firefox   |############################|    870  100  1.45x
```

**Peak RSS p50** · lower is better

```text
Browser   0                           | 1331.7 MiB
          +----------------------------+     p50    n  vs chrome
obscura   |##                          |   77.85  100  0.12x
oxi       |##                          |   84.55  100  0.13x
moli      |##                          |      92  100  0.14x
webkit    |###                         |   122.5  100  0.19x
browserr  |#####                       |   230.3  100  0.35x
chrome    |##############              |   658.8  100  1.00x
kitesurf  |###############             |   707.3  100  1.07x
firefox   |############################|  1331.7  100  2.02x
```

<!-- BENCH:END -->

[MIT license](LICENSE).
