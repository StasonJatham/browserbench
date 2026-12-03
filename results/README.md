# Result data

One JSON object per visit in `raw/<run>__<browser>__<scenario>.jsonl`. `summary.json` and
`summary.csv` are derived; `REPORT.md` is the human report.

| Field | Meaning |
| --- | --- |
| `run`, `browser`, `scenario`, `iteration`, `round` | Plan entry, engine, scenario, visit number and execution round |
| `target_url`, `request_url` | Target and actual navigation URL |
| `startup_ms` | Process start → automation endpoint ready (cold) |
| `events.goto_ms` | Navigation to the engine's load event |
| `events.readiness_ms` | Time after load spent waiting for the fixture script marker |
| `events.eval_ms` | DOM/Performance probe |
| `screenshot.screenshot_ms` | PNG capture |
| `total_ms` | Elapsed startup, visit, and shutdown in new runs. Archived totals sum recorded phases. |
| `cpu.cpu_total_ms` | Cumulative user+system CPU of the process tree (100 ms sampling) |
| `cpu.peak_rss_kb`, `mem.peak_rss_kb` | Peak sum of RSS over the process tree |
| `cpu.samples[]` | Optional per-visit process-tree samples. Each has a monotonic offset in ms from the measurement mark, cumulative CPU delta in ms, RSS in KiB, and process count. |
| `validation` | Fixture version, pass/fail, and individual content, HTTP, completion, and screenshot checks |
| `idle_rss_kb` | RSS before the page load |
| `page` | Title, status, DOM element/text/image counts, Performance API data, paints |
| `network.requests[]` | Per-request URL, type, status, headers, size (where exposed) |
| `screenshot` | Dimensions, bytes, SHA, non-blank check, dHash |
| `host.before/after` | Load average, free memory, swap |

`summary.json` groups records by `run → browser → scenario` and keeps median/p90/p95/max.
For live workloads, `render_match_rate` is the fraction that passed the fairness gate: non-blank screenshot plus at least 40% of Chrome's
DOM and text medians, plus image counts where applicable, for the same target and scenario.
Equally sized screenshots with hashes must also be within 28 bits of Chrome's modal hash.
A missing usable Chrome reference produces a null match rate. Charts require at least 80%
matched visits and use `matched_metrics` from those visits only. `metrics` retains all
recorded values for diagnostics. On the fixture, the rate represents explicit validation and every planned visit must pass.

`environment.json` records the schedule and trace paths. Optional `traces/*.zip` files are
Playwright captures from separate diagnostic visits.

The published dataset keeps the benchmark targets, including the blog URL. Page screenshots stay local. The checked-in raw records omit request correlation IDs, query parameters other than the benchmark iteration tag, URL fragments, and the personal page title. Local captures can include page content and request details. Review them before sharing.
