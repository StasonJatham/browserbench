# Renderbench

Run the same browser workload on your Mac and compare navigation, visit time, CPU, peak RSS, and rendering. Start with the bundled local fixture for repeatable measurements. Use the live-site plan to see how each adapter behaves on public pages.

[Throughput](#parallel-throughput-on-a-small-memory-budget) · [Results](#benchmark-results) · [Quickstart](#quickstart) · [Methodology](#methodology) · [Full report](results/REPORT.md) · [Capacity model](SCALING.md)

<!-- BENCH:START -->

## Parallel throughput on a small memory budget

**Obscura** had the highest measured attempt rates within the browser RAM budgets below. Throughput counts all finished attempts, including errors and render failures. The failed-check count includes both.

| Browser RAM budget (MiB) | Browser | Warm sessions | Attempts/min | Failed checks | Peak RSS (MiB) | Average CPU cores |
| --: | :-- | --: | --: | --: | --: | --: |
| 512 | Obscura | 4 | 456 | 0/16 | 286 | 0.7 |
| 1024 | Obscura | 8 | 734 | 0/32 | 572 | 1.1 |

At the same 8 sessions, Chrome recorded 285 attempts/min and used 5173 MiB peak RSS. The highest rate across the isolated ramp was **833 attempts/min** for Browserr at 32 sessions and 2951 MiB peak RSS.

Rates are extrapolated from short, warm `karl.fail` batches on this Mac with four measured visits per session. The original ramp required verified warmups and stopped increasing concurrency at its first missed render, latency, or memory target. Sustained throughput across varied CT hostnames and other machines remains unmeasured. [Recorded isolated ramp](results/CONCURRENCY.md) · [Kitesurf shared-server results](results/CONCURRENCY-KITESURF.md).

## Combined per-visit efficiency

**WebKit** led at **0.259× Google Chrome’s combined cost** across 8 workload-and-mode pairs. Relative cost was 1.18× for visit time, 0.10× for CPU, and 0.14× for peak RSS. **Google Chrome** had the shortest aggregate visit time.

Lower is better. The score is a geometric mean of equally weighted median visit time, mean CPU per visit, and p95 peak RSS, each normalized to Google Chrome on the same page and mode. Each page carries equal weight. Overall ranks require complete metrics for all pages in both modes.

The ranking uses completed captures even when their visual check failed. It measures the cost of the observed work, including any timed readiness wait. Screenshot contents and adapter workloads can differ.

| Browser | Overall score | Cold rank | Warm rank | Time vs control | CPU vs control | RSS vs control |
| :-- | --: | --: | --: | --: | --: | --: |
| WebKit | 0.259× | #1 · 0.302× | #1 · 0.221× | 1.18× | 0.10× | 0.14× |
| Obscura | 0.471× | #2 · 0.429× | #2 · 0.518× | 1.36× | 0.50× | 0.15× |
| Browserr | 0.652× | #3 · 0.562× | #3 · 0.756× | 1.40× | 0.43× | 0.46× |
| Moli | 0.767× | #4 · 0.717× | #4 · 0.819× | 5.68× | 0.41× | 0.19× |
| OxiBrowser | 0.985× | #5 · 0.762× | #7 · 1.273× | 8.38× | 0.55× | 0.21× |
| Google Chrome | 1.000× | #6 · 1.000× | #5 · 1.000× | 1.00× | 1.00× | 1.00× |
| Firefox | 1.271× | #7 · 1.489× | #6 · 1.085× | 1.29× | 1.21× | 1.32× |
| Kitesurf | — | — | #8 · 1.456× | — | — | — |

```text
  Browser   0                    1.27  Score ×  n
            +------+-----+-----+-----+
> webkit    |#####...................|    0.26  8
  obscura   |#########...............|    0.47  8
  browserr  |############............|    0.65  8
  moli      |##############..........|    0.77  8
  oxi       |###################.....|    0.98  8
  chrome    |###################.....|       1  8
  firefox   |########################|    1.27  8
```

Shorter bars indicate lower combined cost. `n` is the number of workload-and-mode pairs.

## Benchmark results

2,625 measured visits on Apple M4. 2,623 visits returned a screenshot and contributed to the performance view. Each cell shows the lowest median among compared browsers for that page and scenario. **Visit total** is the headline speed metric. Navigation measures only the load phase.

| Workload | Mode | Compared | Visit total | Navigation | CPU time | Peak RSS |
| :-- | :-- | --: | :-- | :-- | :-- | :-- |
| karl.fail | Cold | 7/7 | **obscura** · 515 ms | **chrome** · 71 ms | **obscura** · 100 ms | **obscura** · 66 MiB |
| karl.fail | Warm | 8/8 | **obscura** · 337 ms | **moli** · 37 ms | **webkit** · 25 ms | **obscura** · 74 MiB |
| google.de | Cold | 7/7 | **chrome** · 1212 ms | **chrome** · 355 ms | **webkit** · 260 ms | **obscura** · 128 MiB |
| google.de | Warm | 8/8 | **chrome** · 591 ms | **chrome** · 261 ms | **webkit** · 50 ms | **webkit** · 130 MiB |
| deutsche-rentenversicherung.de | Cold | 7/7 | **webkit** · 1137 ms | **chrome** · 267 ms | **webkit** · 240 ms | **webkit** · 133 MiB |
| deutsche-rentenversicherung.de | Warm | 8/8 | **firefox** · 567 ms | **chrome** · 98 ms | **webkit** · 40 ms | **webkit** · 130 MiB |
| rockstargames.com/VI | Cold | 7/7 | **obscura** · 5894 ms | **chrome** · 200 ms | **webkit** · 700 ms | **webkit** · 132 MiB |
| rockstargames.com/VI | Warm | 8/8 | **chrome** · 7649 ms | **obscura** · 16 ms | **obscura** · 40 ms | **webkit** · 133 MiB |

The performance view includes completed captures regardless of visual verification. A dash means fewer than two comparable measurements.

### karl.fail · browser comparison

Shorter bars are better. `>` marks the lowest median, and `n` is the sample count. Each panel starts at zero and uses its own scale.

**Cold · Visit total**

```text
  Browser   0                10659.65    p50 ms    n  vs chrome
            +------+-----+-----+-----+
> obscura   |#.......................|   515.05  100  0.56x
  chrome    |##......................|    923.5  100  1.00x
  webkit    |##......................|    932.7  100  1.01x
  browserr  |##......................|    992.7   99  1.07x
  firefox   |###.....................|   1538.1  100  1.67x
  oxi       |########################|  10631.6  100  11.51x
  moli      |########################| 10659.65  100  11.54x
```

**Cold · Peak RSS**

```text
  Browser   0                  1041.3  p50 MiB    n  vs chrome
            +------+-----+-----+-----+
> obscura   |##......................|    66.1  100  0.10x
  oxi       |##......................|    74.3  100  0.11x
  moli      |##......................|    85.3  100  0.13x
  webkit    |###.....................|   123.9  100  0.18x
  browserr  |###.....................|   145.1   99  0.22x
  chrome    |###############.........|   670.7  100  1.00x
  firefox   |########################|  1041.3  100  1.55x
```

**Warm · Visit total**

```text
  Browser   0                 10489.9    p50 ms    n  vs chrome
            +------+-----+-----+-----+
> obscura   |#.......................|   336.95  100  0.82x
  chrome    |#.......................|   411.05  100  1.00x
  firefox   |#.......................|    450.7  100  1.10x
  webkit    |#.......................|    471.1  100  1.15x
  kitesurf  |#.......................|      647  100  1.57x
  browserr  |##......................|   699.35  100  1.70x
  moli      |########################| 10475.55  100  25.48x
  oxi       |########################|  10489.9  100  25.52x
```

**Warm · Peak RSS**

```text
  Browser   0                  1155.3  p50 MiB    n  vs chrome
            +------+-----+-----+-----+
> obscura   |##......................|   74.45  100  0.11x
  oxi       |##......................|   76.85  100  0.11x
  moli      |##......................|   86.45  100  0.13x
  webkit    |###.....................|   122.4  100  0.18x
  browserr  |####....................|  214.95  100  0.31x
  kitesurf  |#############...........|     638  100  0.93x
  chrome    |##############..........|  683.75  100  1.00x
  firefox   |########################|  1155.3  100  1.69x
```

<!-- BENCH:END -->

The live plan schedules 100 visits per browser and supported mode on karl.fail and 25 on each of three other sites. Kitesurf runs warm only.

For live Certificate Transparency (CT) enrichment, deduplicate hostnames and use DNS or plain HTTP for lookups those protocols can answer. Send browser-dependent work to a warm Obscura pool with a per-host deadline. Start with four sessions and try eight if the queue grows and the host has RAM headroom. Obscura publishes native Linux and Windows x64 builds, while Renderbench measures on macOS. [Obscura installation guide](https://github.com/h4ckf0r0day/obscura/wiki/Installation)

## Quickstart

Requires macOS and Node.js 26 or later. [`.nvmrc`](.nvmrc) pins Node.js **26.14.0** for reproducible runs. If you use nvm, run `nvm install` and `nvm use` from the repository root.

```sh
./setup.sh
npm run bench
```

Setup installs the Chromium, Firefox, and WebKit builds selected by the Playwright lockfile. The default benchmark runs 20 cold and 20 warm visits per browser on the local fixture. It generates `results-local/REPORT.md` automatically. Run `npm run doctor` to check your setup.

Use a fresh output directory per run. The runner protects existing datasets. For repeat runs, pass a fresh directory with `npm run bench -- --out results-repeat`.

## Methodology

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

## Diagnostics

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

The [live plan](bench/plan.json) includes karl.fail, Google.de, Deutsche Rentenversicherung, and Rockstar Games VI. To specify a different site, pass `--url`. The runner still records ready-state and reference screenshot checks for this dataset. The default live ranking uses completed captures. Run `npm run report -- --out results --ranking verified` to see the render-qualified comparison. Live render matching is a coarse screen for partial output. Consent screens, network routing, caches and adapter differences can still affect results. OxiBrowser captures full-page screenshots, and several adapters report only partial network evidence.

## Repository layout

| Path | Role |
| --- | --- |
| [bench/doctor.mjs](bench/doctor.mjs) | Launch checks and installed browser provenance |
| [bench/run.mjs](bench/run.mjs) | CLI, dataset lifecycle, and execution |
| [bench/fixture.mjs](bench/fixture.mjs) · [bench/lib/schedule.mjs](bench/lib/schedule.mjs) | Local workload and seeded run order |
| [bench/adapters/](bench/adapters) · [bench/lib/visit.mjs](bench/lib/visit.mjs) | Browser adapters and visit measurement |
| [bench/lib/sampler.mjs](bench/lib/sampler.mjs) · [bench/lib/traces.mjs](bench/lib/traces.mjs) | Process sampling and diagnostic captures |
| [bench/report.mjs](bench/report.mjs) · [bench/lib/report-charts.mjs](bench/lib/report-charts.mjs) | Reports, ASCII charts, and baseline deltas |

[MIT license](LICENSE).
