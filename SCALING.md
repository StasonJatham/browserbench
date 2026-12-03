# 1000 sessions — capacity estimate

Source: `karl-fail` medians from `results/summary.json` (one karl-fail page load per session). Estimates assume **one isolated browser process per session**, no shared browser. RAM is measured peak RSS; CPU is measured user+system CPU.

- **Usable RAM:** 14 GB of a 16 GB machine (2 GB left for OS/tooling).
- **CPU:** a 10-core Apple M4. "10-core wall" assumes perfect scaling and enough network bandwidth.
- **Cold:** fresh process + one page load per session.
- **Warm:** one already-running process per session + one page load. This is still one process per session, not 1000 pages in a shared browser.

## Cold: 1000 fresh browser processes

| Browser | RAM/session | 1000 sessions RAM | Max sessions on 16 GB | CPU for 1000 | 10-core wall | Cores for 60 s |
| :-- | --: | --: | --: | --: | --: | --: |
| [chrome](https://github.com/chromium/chromium) | 673.0 MB | 657.2 GB | 21 | 1940.0 CPU-s | 3.2 min | 33 |
| [firefox](https://github.com/mozilla-firefox/firefox) | 1036.0 MB | 1011.7 GB | 13 | 5365.0 CPU-s | 8.9 min | 90 |
| [webkit](https://github.com/WebKit/WebKit) | 122.7 MB | 119.8 GB | 116 | 470.0 CPU-s | 47.0 s | 8 |
| [moli](https://github.com/lexmount/moli) | 77.7 MB | 75.8 GB | 184 | 180.0 CPU-s | 18.0 s | 3 |
| [obscura](https://github.com/h4ckf0r0day/obscura) | 48.8 MB | 47.7 GB | 293 | 70.0 CPU-s | 7.0 s | 2 |
| [oxi](https://github.com/project-oxi/oxibrowser) | 75.2 MB | 73.4 GB | 190 | 200.0 CPU-s | 20.0 s | 4 |
| [browserr](https://github.com/Omodaka9375/browserr) | 143.9 MB | 140.6 GB | 99 | 330.0 CPU-s | 33.0 s | 6 |

## Warm: 1000 already-started sessions

| Browser | RAM/session | 1000 sessions RAM | Max sessions on 16 GB | CPU for 1000 | 10-core wall | Cores for 60 s |
| :-- | --: | --: | --: | --: | --: | --: |
| [chrome](https://github.com/chromium/chromium) | 658.8 MB | 643.4 GB | 21 | 600.0 CPU-s | 1.0 min | 10 |
| [firefox](https://github.com/mozilla-firefox/firefox) | 1331.7 MB | 1300.5 GB | 10 | 870.0 CPU-s | 1.4 min | 15 |
| [webkit](https://github.com/WebKit/WebKit) | 122.5 MB | 119.6 GB | 117 | 40.0 CPU-s | 4.0 s | 1 |
| [moli](https://github.com/lexmount/moli) | 92.0 MB | 89.8 GB | 155 | 100.0 CPU-s | 10.0 s | 2 |
| [obscura](https://github.com/h4ckf0r0day/obscura) | 77.8 MB | 76.0 GB | 184 | 70.0 CPU-s | 7.0 s | 2 |
| [oxi](https://github.com/project-oxi/oxibrowser) | 84.5 MB | 82.6 GB | 169 | 280.0 CPU-s | 28.0 s | 5 |
| [browserr](https://github.com/Omodaka9375/browserr) | 230.3 MB | 224.9 GB | 62 | 80.0 CPU-s | 8.0 s | 2 |
| [kitesurf](https://github.com/cloudflare/kitesurf) | 707.3 MB | 690.7 GB | 20 | 540.0 CPU-s | 54.0 s | 9 |

## What this means

- **RAM is the wall, not CPU.** 1000 cold sessions need about **47.7 GB** with the leanest engine (obscura); a 16 GB host holds roughly **293** such sessions, not 1000.
- Chrome and Firefox need roughly **657.2 GB** and **1011.7 GB** for 1000 cold sessions. They are not 1000-per-host engines.
- **CPU is small by comparison.** 1000 cold loads cost **1940.0–5365.0 CPU-seconds** across the field. On 10 cores that is roughly **7.0 s–8.9 min** of pure CPU, before network and scheduling overhead.
- **Warm sessions are not free either** when every session owns a process: 76.0–1300.5 GB for 1000. A shared browser with many contexts/pages costs far less per session, but that mode was not measured here; treat these as process-per-session numbers.
- **Practical host sizes:** ~293 cold sessions per 16 GB with obscura; ~1172 per 64 GB; ~2344 per 128 GB. Add 20–30% headroom for page complexity, OS caches and long agent lifetimes.
- **Longer agent sessions scale with actions, not just one load.** Multiply CPU and peak RAM by the number of concurrent pages/actions per session; memory is often the earlier limit.

## Caveats

- One page (karl-fail) per session. Real agent sessions load more resources, run scripts longer and hold pages open.
- Peak RSS includes the whole process tree for one page; shared-browser contexts have a different (lower) per-page incremental cost, not measured here.
- CPU is sampled at 100 ms, so it is a lower bound; cold startup CPU before the process is observable is not counted.
- Network bandwidth, disk I/O, kernel process limits and scheduler contention are not modelled. 1000 simultaneous cold starts also means 1000 process spawns and TLS handshakes.
