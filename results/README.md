# Result data

One JSON object per visit in `raw/<run>__<browser>__<scenario>.jsonl`. `summary.json` and
`summary.csv` are derived; `REPORT.md` is the human report.

| Field | Meaning |
| --- | --- |
| `run`, `browser`, `scenario`, `iteration` | Which plan entry, engine and cold/warm mode |
| `target_url`, `request_url` | Page and the cache-busted URL actually loaded |
| `startup_ms` | Process start → automation endpoint ready (cold) |
| `events.goto_ms` | Navigation to the engine's load event |
| `events.eval_ms` | DOM/Performance probe |
| `screenshot.screenshot_ms` | PNG capture |
| `total_ms` | Startup + visit + shutdown |
| `cpu.cpu_total_ms` | Cumulative user+system CPU of the process tree (100 ms sampling) |
| `cpu.peak_rss_kb`, `mem.peak_rss_kb` | Peak sum of RSS over the process tree |
| `idle_rss_kb` | RSS before the page load |
| `page` | Title, status, DOM element/text/image counts, Performance API data, paints |
| `network.requests[]` | Per-request URL, type, status, headers, size (where exposed) |
| `screenshot` | Dimensions, bytes, SHA, non-blank check, dHash |
| `host.before/after` | Load average, free memory, swap |

`summary.json` groups records by `run → browser → scenario` and keeps median/p90/p95/max.
`render_match_rate` is the fairness gate: non-blank screenshot plus at least 40% of Chrome's
DOM, text and image counts on the same run. Charts include groups at 80% or higher.

Screenshots are samples from visits 1, middle and last. Only the karl.fail samples are
published; third-party page screenshots are not.
