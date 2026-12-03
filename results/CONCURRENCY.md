# Measured warm concurrency · karl.fail

Isolated warm processes on this Mac, four verified visits per session after warm-up. A tested level passes at ≥95% render success, p95 ≤1500 ms, and sampled peak RSS ≤12 GiB. Kitesurf’s shared-server deployment is outside this isolated-process ramp. The highest passing level is a tested floor.

| Browser | Sessions | Result | p95 (ms) | Successful visits/s | Peak RSS (MiB) | Average cores |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| browserr | 1 | Pass | 710.8 | 1.4 | 182.9 | 0.1 |
| chrome | 1 | Pass | 469.0 | 2.1 | 689.3 | 0.9 |
| firefox | 1 | Pass | 638.9 | 1.8 | 1118.4 | 0.9 |
| obscura | 1 | Pass | 350.2 | 2.8 | 69.1 | 0.2 |
| webkit | 1 | Pass | 503.9 | 2.0 | 125.8 | 0.1 |
| chrome | 2 | Pass | 565.1 | 3.5 | 1380.9 | 1.9 |
| firefox | 2 | Pass | 868.4 | 2.6 | 2135.2 | 2.0 |
| obscura | 2 | Pass | 402.5 | 4.9 | 145.5 | 0.4 |
| webkit | 2 | Pass | 625.6 | 3.2 | 252.2 | 0.1 |
| browserr | 2 | Pass | 737.7 | 2.7 | 356.0 | 0.2 |
| firefox | 4 | Pass | 1039.3 | 4.2 | 4047.9 | 4.0 |
| obscura | 4 | Pass | 577.0 | 7.6 | 286.3 | 0.7 |
| webkit | 4 | Pass | 909.2 | 4.6 | 493.6 | 0.3 |
| browserr | 4 | Pass | 734.8 | 5.4 | 641.8 | 0.4 |
| chrome | 4 | Pass | 943.2 | 4.6 | 2636.5 | 3.3 |
| obscura | 8 | Pass | 720.7 | 12.2 | 572.0 | 1.1 |
| webkit | 8 | Outside target | 1558.8 | 6.3 | 1020.2 | 0.3 |
| browserr | 8 | Pass | 927.0 | 9.3 | 1245.7 | 1.0 |
| chrome | 8 | Outside target | 2067.6 | 4.7 | 5172.6 | 3.7 |
| firefox | 8 | Outside target | 2983.5 | 3.4 | 7464.4 | 4.9 |
| browserr | 16 | Pass | 1449.7 | 13.9 | 2159.0 | 2.1 |
| obscura | 16 | Outside target | 2164.2 | 8.3 | 1121.6 | 1.2 |
| browserr | 32 | Outside target | 3845.0 | 13.9 | 2951.4 | 2.9 |
