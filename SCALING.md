# Capacity estimates for 1,000 isolated sessions

Input workload **karl-fail**. Each session owns a browser process and performs one visit. The model assumes 14 GiB available for browser RSS on a 16 GiB host and 10 perfectly utilized cores. It uses qualified-visit medians from completed groups with at least 80% live render matching.

## Cold · fresh processes

| Browser | Peak RSS (MiB/session) | RSS for 1,000 (GiB) | Sessions in 14 GiB | CPU for 1,000 (s) | Ideal CPU wall (s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| chrome | 673.0 | 657.2 | 21 | 1940.0 | 194.0 |
| firefox | 1036.0 | 1011.7 | 13 | 5365.0 | 536.5 |
| webkit | 122.7 | 119.8 | 116 | 470.0 | 47.0 |
| moli | 77.7 | 75.8 | 184 | 180.0 | 18.0 |
| obscura | 48.8 | 47.7 | 293 | 70.0 | 7.0 |
| oxi | 75.2 | 73.4 | 190 | 200.0 | 20.0 |
| browserr | 143.9 | 140.6 | 99 | 340.0 | 34.0 |

## Warm · existing processes

| Browser | Peak RSS (MiB/session) | RSS for 1,000 (GiB) | Sessions in 14 GiB | CPU for 1,000 (s) | Ideal CPU wall (s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| chrome | 658.8 | 643.4 | 21 | 600.0 | 60.0 |
| firefox | 1331.7 | 1300.5 | 10 | 870.0 | 87.0 |
| webkit | 122.5 | 119.6 | 117 | 40.0 | 4.0 |
| moli | 92.0 | 89.8 | 155 | 100.0 | 10.0 |
| obscura | 77.8 | 76.0 | 184 | 70.0 | 7.0 |
| oxi | 84.5 | 82.6 | 169 | 280.0 | 28.0 |
| browserr | 230.3 | 224.9 | 62 | 80.0 | 8.0 |

## How to interpret the estimates

- RSS sums resident pages across the sampled process tree. Shared pages can be counted more than once, and sampling can miss brief peaks.
- Sampled CPU can miss startup and short-lived helpers. CPU wall is an idealized calculation that excludes network, scheduling, and startup contention.
- One local Kitesurf Workers server has a different deployment model and is omitted from the isolated-process estimates.
- Actual concurrency requires a load test with the intended session lifetime, cache state, worker count, and memory pressure.
