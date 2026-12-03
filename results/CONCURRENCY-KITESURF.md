# Measured warm concurrency · Kitesurf shared server · karl.fail

Concurrent page sessions in one local Kitesurf server, four verified visits per session after warm-up. A tested level passes at ≥95% render success, p95 ≤1500 ms, and sampled peak RSS ≤12 GiB. This shared-server result has a different process model. The highest passing level is a tested floor.

| Browser | Sessions | Result | p95 (ms) | Successful visits/s | Peak RSS (MiB) | Average cores |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| kitesurf | 1 | Pass | 875.3 | 1.1 | 1514.5 | 1.0 |
| kitesurf | 2 | Pass | 1045.5 | 2.0 | 1592.2 | 1.0 |
| kitesurf | 4 | Outside target | 3515.8 | 1.6 | 1686.8 | 1.1 |
