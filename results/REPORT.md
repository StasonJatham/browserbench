# Agent browser benchmark

Generated 2026-12-03T07:44:04.227Z.

## Environment

| Item | Value |
| :-- | :-- |
| Host | Apple M4 · 10 cores · 16 GB · Mac16,13 |
| OS | Darwin 27.2.0 arm64 |
| Node / Playwright | v26.13.1 / 1.65.2 |
| Workload | Live pages |
| Fixture SHA-256 | — |
| Dataset status | Archived |
| Execution order | Archived or unrecorded |
| Warm-up visits per warm block | — |
| Process sample traces | Disabled |
| Timing protocol | Archived or unrecorded |
| Collected | 2026-12-03T06:18:35.355Z |
| Power | — |
| Low power mode | — |
| Sampling | process-tree ps every 100 (archived default) ms |
| Latency probe | before p50 43 ms · after p50 30 ms |
| Command | `node bench/run.mjs --plan bench/plan.json` |
### Browsers

| Browser | Version | Install |
| :-- | :-- | --: |
| chrome | Google Chrome 158.0.8127.89 | — |
| firefox | 159.0 | — |
| webkit | 27.2 | — |
| moli | moli 1.1.29 | 98 MB |
| obscura | obscura 0.2.8 | 142 MB |
| oxi | oxibrowser 0.28.0 | 229 MB |
| browserr | browserr 1.0.2 | 97 MB |
| kitesurf | 1c9fd88 | 635 MB |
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

## Browser comparison · amazon-de

Compares visits that matched a same-scenario Chrome reference. Groups need a complete run and at least 80% matched visits.
A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.

### Cold visits

| Browser | Recorded | OK | Matched | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 5/5 | 5/5 | 4/5 | 1482 | — | 3029 | 5825 | 1104 | Eligible |
| firefox | 5/5 | 5/5 | 3/5 | — | — | — | — | — | Below 80% matched |
| webkit | 5/5 | 5/5 | 0/5 | — | — | — | — | — | Below 80% matched |
| moli | 5/5 | 5/5 | 0/5 | — | — | — | — | — | Below 80% matched |
| obscura | 5/5 | 5/5 | 0/5 | — | — | — | — | — | Below 80% matched |
| oxi | 5/5 | 5/5 | 0/5 | — | — | — | — | — | Below 80% matched |
| browserr | 5/5 | 5/5 | 0/5 | — | — | — | — | — | Below 80% matched |

**Visit total p50** · lower is better

```text
Browser  0                           | 3029.35 ms
         +----------------------------+      p50  n  vs chrome
chrome   |############################|  3029.35  4  1.00x
```

**Navigation p50** · lower is better

```text
Browser  0                           | 1482.4 ms
         +----------------------------+     p50  n  vs chrome
chrome   |############################|  1482.4  4  1.00x
```

**Sampled CPU p50** · lower is better

```text
Browser  0                           | 5825 ms
         +----------------------------+    p50  n  vs chrome
chrome   |############################|   5825  4  1.00x
```

**Peak RSS p50** · lower is better

```text
Browser  0                           | 1104.25 MiB
         +----------------------------+      p50  n  vs chrome
chrome   |############################|  1104.25  4  1.00x
```

### Warm visits

| Browser | Recorded | OK | Matched | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 5/5 | 5/5 | 5/5 | 810 | — | 1380 | 2730 | 1279 | Eligible |
| firefox | 5/5 | 5/5 | 4/5 | 803 | — | 1465 | 3835 | 1510 | Eligible |
| webkit | 5/5 | 5/5 | 4/5 | 874 | — | 1768 | 155 | 136 | Eligible |
| moli | 5/5 | 5/5 | 3/5 | — | — | — | — | — | Below 80% matched |
| obscura | 5/5 | 5/5 | 1/5 | — | — | — | — | — | Below 80% matched |
| oxi | 5/5 | 5/5 | 0/5 | — | — | — | — | — | Below 80% matched |
| browserr | 5/5 | 5/5 | 0/5 | — | — | — | — | — | Below 80% matched |
| kitesurf | 5/5 | 4/5 | 3/5 | — | — | — | — | — | Below 80% matched |

**Visit total p50** · lower is better

```text
Browser  0                           | 1767.7 ms
         +----------------------------+     p50  n  vs chrome
chrome   |######################      |  1379.5  5  1.00x
firefox  |#######################     |  1464.9  4  1.06x
webkit   |############################|  1767.7  4  1.28x
```

**Navigation p50** · lower is better

```text
Browser  0                           | 874.2 ms
         +----------------------------+    p50  n  vs chrome
firefox  |##########################  |  803.3  4  0.99x
chrome   |##########################  |  809.9  5  1.00x
webkit   |############################|  874.2  4  1.08x
```

**Sampled CPU p50** · lower is better

```text
Browser  0                           | 3835 ms
         +----------------------------+    p50  n  vs chrome
webkit   |#                           |    155  4  0.06x
chrome   |####################        |   2730  5  1.00x
firefox  |############################|   3835  4  1.40x
```

**Peak RSS p50** · lower is better

```text
Browser  0                           | 1510 MiB
         +----------------------------+    p50  n  vs chrome
webkit   |###                         |  136.4  4  0.11x
chrome   |########################    |   1279  5  1.00x
firefox  |############################|   1510  4  1.18x
```

## Browser comparison · google-de

Compares visits that matched a same-scenario Chrome reference. Groups need a complete run and at least 80% matched visits.
A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.

### Cold visits

| Browser | Recorded | OK | Matched | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 10/10 | 10/10 | 10/10 | 538 | — | 1417 | 2685 | 738 | Eligible |
| firefox | 10/10 | 10/10 | 10/10 | 1024 | — | 3220 | 7295 | 1155 | Eligible |
| webkit | 10/10 | 10/10 | 10/10 | 632 | — | 1547 | 575 | 127 | Eligible |
| moli | 10/10 | 10/10 | 10/10 | 853 | — | 1337 | 1055 | 161 | Eligible |
| obscura | 10/10 | 10/10 | 10/10 | 809 | — | 1644 | 1250 | 130 | Eligible |
| oxi | 10/10 | 10/10 | 10/10 | 1986 | — | 2321 | 1600 | 234 | Eligible |
| browserr | 10/10 | 10/10 | 10/10 | 1008 | — | 1571 | 1075 | 238 | Eligible |

**Visit total p50** · lower is better

```text
Browser   0                           | 3220 ms
          +----------------------------+      p50   n  vs chrome
moli      |############                |   1336.9  10  0.94x
chrome    |############                |  1416.75  10  1.00x
webkit    |#############               |  1547.25  10  1.09x
browserr  |##############              |   1571.4  10  1.11x
obscura   |##############              |  1643.65  10  1.16x
oxi       |####################        |  2321.45  10  1.64x
firefox   |############################|     3220  10  2.27x
```

**Navigation p50** · lower is better

```text
Browser   0                           | 1985.6 ms
          +----------------------------+      p50   n  vs chrome
chrome    |########                    |   537.55  10  1.00x
webkit    |#########                   |    631.8  10  1.18x
obscura   |###########                 |   808.85  10  1.50x
moli      |############                |    852.9  10  1.59x
browserr  |##############              |  1008.05  10  1.88x
firefox   |##############              |   1024.1  10  1.91x
oxi       |############################|   1985.6  10  3.69x
```

**Sampled CPU p50** · lower is better

```text
Browser   0                           | 7295 ms
          +----------------------------+    p50   n  vs chrome
webkit    |##                          |    575  10  0.21x
moli      |####                        |   1055  10  0.39x
browserr  |####                        |   1075  10  0.40x
obscura   |#####                       |   1250  10  0.47x
oxi       |######                      |   1600  10  0.60x
chrome    |##########                  |   2685  10  1.00x
firefox   |############################|   7295  10  2.72x
```

**Peak RSS p50** · lower is better

```text
Browser   0                           | 1154.55 MiB
          +----------------------------+      p50   n  vs chrome
webkit    |###                         |    127.4  10  0.17x
obscura   |###                         |   130.05  10  0.18x
moli      |####                        |   161.45  10  0.22x
oxi       |######                      |   234.35  10  0.32x
browserr  |######                      |    237.5  10  0.32x
chrome    |##################          |    737.6  10  1.00x
firefox   |############################|  1154.55  10  1.57x
```

### Warm visits

| Browser | Recorded | OK | Matched | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 10/10 | 10/10 | 10/10 | 473 | — | 773 | 1330 | 744 | Eligible |
| firefox | 10/10 | 10/10 | 10/10 | 601 | — | 910 | 1945 | 1179 | Eligible |
| webkit | 10/10 | 10/10 | 10/10 | 449 | — | 827 | 105 | 126 | Eligible |
| moli | 10/10 | 10/10 | 6/10 | — | — | — | — | — | Below 80% matched |
| obscura | 10/10 | 10/10 | 10/10 | 395 | — | 1181 | 1160 | 128 | Eligible |
| oxi | 10/10 | 10/10 | 10/10 | 1919 | — | 2143 | 1780 | 256 | Eligible |
| browserr | 10/10 | 10/10 | 10/10 | 810 | — | 1054 | 800 | 514 | Eligible |
| kitesurf | 10/10 | 10/10 | 0/10 | — | — | — | — | — | Below 80% matched |

**Visit total p50** · lower is better

```text
Browser   0                           | 2143.3 ms
          +----------------------------+      p50   n  vs chrome
chrome    |##########                  |    772.9  10  1.00x
webkit    |###########                 |   827.15  10  1.07x
firefox   |############                |    909.8  10  1.18x
browserr  |##############              |  1054.35  10  1.36x
obscura   |###############             |     1181  10  1.53x
oxi       |############################|   2143.3  10  2.77x
```

**Navigation p50** · lower is better

```text
Browser   0                           | 1918.75 ms
          +----------------------------+      p50   n  vs chrome
obscura   |######                      |   395.45  10  0.84x
webkit    |#######                     |    448.6  10  0.95x
chrome    |#######                     |   473.25  10  1.00x
firefox   |#########                   |   601.25  10  1.27x
browserr  |############                |    810.3  10  1.71x
oxi       |############################|  1918.75  10  4.05x
```

**Sampled CPU p50** · lower is better

```text
Browser   0                           | 1945 ms
          +----------------------------+    p50   n  vs chrome
webkit    |##                          |    105  10  0.08x
browserr  |############                |    800  10  0.60x
obscura   |#################           |   1160  10  0.87x
chrome    |###################         |   1330  10  1.00x
oxi       |##########################  |   1780  10  1.34x
firefox   |############################|   1945  10  1.46x
```

**Peak RSS p50** · lower is better

```text
Browser   0                           | 1178.6 MiB
          +----------------------------+     p50   n  vs chrome
webkit    |###                         |  126.05  10  0.17x
obscura   |###                         |   127.9  10  0.17x
oxi       |######                      |  255.75  10  0.34x
browserr  |############                |  514.15  10  0.69x
chrome    |##################          |  743.95  10  1.00x
firefox   |############################|  1178.6  10  1.58x
```

## Recorded visits · amazon-de — https://www.amazon.de/

### Cold (fresh process per visit)

| Browser | OK | Startup p50 | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 5/5 | 500 ms | 1411 ms | 1758 ms | 2974 ms | 5580 ms | 1102 MiB | 157 ms | 151 | 19.58 MB | 100% |
| firefox | 5/5 | 1126 ms | 1951 ms | 2323 ms | 3875 ms | 9530 ms | 1431 MiB | 220 ms | 121 | 19.25 MB | 60% |
| webkit | 5/5 | 412 ms | 258 ms | 425 ms | 927 ms | 430 ms | 123 MiB | 22 ms | 4 | 3.1 KB | 0% |
| moli | 5/5 | 118 ms | 147 ms | 499 ms | 633 ms | 140 ms | 89 MiB | 37 ms | 5 | 3.1 KB | 0% |
| obscura | 5/5 | 117 ms | 153 ms | 175 ms | 6576 ms | 5940 ms | 207 MiB | 3513 ms | 128 | 1.51 MB | 0% |
| oxi | 5/5 | 26 ms | 2878 ms | 3161 ms | 3176 ms | 450 ms | 103 MiB | 6 ms | — | — | 100% |
| browserr | 5/5 | 183 ms | 485 ms | 2031 ms | 1023 ms | 420 ms | 142 MiB | 24 ms | 2 | — | 0% |
### Warm (one session per block)

| Browser | OK | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 5/5 | 810 ms | 924 ms | 1380 ms | 2730 ms | 1279 MiB | 310 ms | 127 | 11.11 MB | 100% |
| firefox | 5/5 | 786 ms | 1195 ms | 1462 ms | 3360 ms | 1496 MiB | 193 ms | 124 | 22.23 MB | 80% |
| webkit | 5/5 | 832 ms | 969 ms | 1730 ms | 140 ms | 136 MiB | 522 ms | 121 | 1011.9 KB | 80% |
| moli | 5/5 | 1243 ms | 1510 ms | 1808 ms | 1750 ms | 284 MiB | 220 ms | 118 | 1.16 MB | 80% |
| obscura | 5/5 | 2396 ms | 3159 ms | 7088 ms | 6510 ms | 214 MiB | 3253 ms | 123 | 1.46 MB | 80% |
| oxi | 5/5 | 2769 ms | 2888 ms | 2976 ms | 440 ms | 110 MiB | 5 ms | — | — | 100% |
| browserr | 5/5 | 231 ms | 406 ms | 466 ms | 160 ms | 165 MiB | 22 ms | 2 | — | 20% |
| kitesurf | 4/5 | 2971 ms | 4574 ms | 6465 ms | 7110 ms | 912 MiB | 1908 ms | 118 | 1.01 MB | 75% |

## Recorded visits · google-de — https://www.google.de/

### Cold (fresh process per visit)

| Browser | OK | Startup p50 | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 10/10 | 529 ms | 538 ms | 673 ms | 1417 ms | 2685 ms | 738 MiB | 78 ms | 35 | 1.12 MB | 100% |
| firefox | 10/10 | 1358 ms | 1024 ms | 1113 ms | 3220 ms | 7295 ms | 1155 MiB | 119 ms | 40 | 1.24 MB | 100% |
| webkit | 10/10 | 484 ms | 632 ms | 772 ms | 1547 ms | 575 ms | 127 MiB | 168 ms | 35 | 1.19 MB | 100% |
| moli | 10/10 | 125 ms | 853 ms | 1028 ms | 1337 ms | 1055 ms | 161 MiB | 120 ms | 44 | 2.14 MB | 100% |
| obscura | 10/10 | 113 ms | 809 ms | 910 ms | 1644 ms | 1250 ms | 130 MiB | 341 ms | 18 | 1.05 MB | 100% |
| oxi | 10/10 | 27 ms | 1986 ms | 2234 ms | 2321 ms | 1600 ms | 234 MiB | 11 ms | — | — | 100% |
| browserr | 10/10 | 177 ms | 1008 ms | 2852 ms | 1571 ms | 1075 ms | 238 MiB | 37 ms | 55 | — | 100% |
### Warm (one session per block)

| Browser | OK | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 10/10 | 473 ms | 525 ms | 773 ms | 1330 ms | 744 MiB | 77 ms | 33 | 1.12 MB | 100% |
| firefox | 10/10 | 601 ms | 913 ms | 910 ms | 1945 ms | 1179 MiB | 80 ms | 41 | 1.28 MB | 100% |
| webkit | 10/10 | 449 ms | 595 ms | 827 ms | 105 ms | 126 MiB | 155 ms | 36 | 1.24 MB | 100% |
| moli | 10/10 | 750 ms | 832 ms | 1112 ms | 1015 ms | 195 MiB | 121 ms | 48 | 2.23 MB | 100% |
| obscura | 10/10 | 395 ms | 628 ms | 1181 ms | 1160 ms | 128 MiB | 393 ms | 21 | 1.08 MB | 100% |
| oxi | 10/10 | 1919 ms | 2121 ms | 2143 ms | 1780 ms | 256 MiB | 10 ms | — | — | 100% |
| browserr | 10/10 | 810 ms | 960 ms | 1054 ms | 800 ms | 514 MiB | 39 ms | 61 | — | 100% |
| kitesurf | 10/10 | 1402 ms | 1846 ms | 2423 ms | 2795 ms | 914 MiB | 279 ms | 29 | 1.28 MB | 100% |

## Recorded visits · karl-fail — https://karl.fail/

### Cold (fresh process per visit)

| Browser | OK | Startup p50 | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 100/100 | 492 ms | 84 ms | 117 ms | 953 ms | 1940 ms | 673 MiB | 62 ms | 9 | 37.9 KB | 100% |
| firefox | 100/100 | 1274 ms | 239 ms | 333 ms | 2512 ms | 5365 ms | 1036 MiB | 117 ms | 5 | 20.0 KB | 100% |
| webkit | 100/100 | 454 ms | 129 ms | 220 ms | 842 ms | 470 ms | 123 MiB | 31 ms | 6 | 25.9 KB | 100% |
| moli | 100/100 | 121 ms | 69 ms | 97 ms | 547 ms | 180 ms | 78 MiB | 59 ms | 7 | — | 100% |
| obscura | 100/100 | 113 ms | 87 ms | 118 ms | 507 ms | 70 ms | 49 MiB | 49 ms | 9 | 52.5 KB | 100% |
| oxi | 100/100 | 28 ms | 168 ms | 243 ms | 568 ms | 200 ms | 75 MiB | 98 ms | — | — | 100% |
| browserr | 96/100 | 171 ms | 248 ms | 2398 ms | 807 ms | 330 ms | 144 MiB | 25 ms | 0 | — | 100% |
### Warm (one session per block)

| Browser | OK | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 100/100 | 66 ms | 87 ms | 345 ms | 600 ms | 659 MiB | 60 ms | 9 | 37.9 KB | 100% |
| firefox | 100/100 | 70 ms | 104 ms | 351 ms | 870 ms | 1332 MiB | 66 ms | 5 | 20.0 KB | 100% |
| webkit | 100/100 | 82 ms | 109 ms | 319 ms | 40 ms | 123 MiB | 27 ms | 6 | 25.9 KB | 100% |
| moli | 100/100 | 41 ms | 51 ms | 347 ms | 100 ms | 92 MiB | 45 ms | 7 | — | 100% |
| obscura | 100/100 | 45 ms | 69 ms | 324 ms | 70 ms | 78 MiB | 49 ms | 9 | 52.5 KB | 100% |
| oxi | 100/100 | 130 ms | 174 ms | 436 ms | 280 ms | 85 MiB | 99 ms | — | — | 100% |
| browserr | 100/100 | 227 ms | 243 ms | 462 ms | 80 ms | 230 MiB | 23 ms | 0 | — | 100% |
| kitesurf | 100/100 | 235 ms | 356 ms | 665 ms | 540 ms | 707 MiB | 179 ms | 9 | 52.5 KB | 100% |

## Capability matrix

| Browser | Screenshot | Per-visit network | Performance API | Playwright API | Protocol |
| :-- | :-- | :-- | :-- | :-- | :-- |
| chrome | yes | Observed | yes | yes (channel chrome) | Playwright |
| firefox | yes | Observed | yes | yes (Playwright Firefox) | Playwright |
| webkit | yes | Observed | yes | yes (Playwright WebKit) | Playwright |
| moli | yes | Observed | yes | yes (CDP) | CDP |
| obscura | yes | Observed | no | yes (CDP) | CDP |
| oxi | yes | Separate HAR probe only | no | no (incomplete CDP; CLI session) | CLI session |
| browserr | yes | Fetch/XHR only | yes | no (native Python SDK) | native driver socket |
| kitesurf | yes | Observed | yes | yes (CDP WebSocket) | CDP WebSocket |
## Detailed distributions

These distributions include all recorded measurements, including incomplete visits. Tail percentiles with few observations are descriptive only.

### amazon-de / chrome / cold — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 266.0 | 499.8 | 1651.4 | 1989.3 | 2327.2 | 839.3 | 753.4 |
| Navigation (load) | 5 | 894.8 | 1411.2 | 1707.1 | 1758.2 | 1809.4 | 1361.3 | 318.8 |
| Screenshot | 5 | 94.5 | 156.6 | 293.7 | 311.3 | 328.9 | 193.6 | 82.3 |
| Total per visit | 5 | 1718.9 | 2974.3 | 3893.6 | 4163.3 | 4433.0 | 2990.4 | 868.2 |
| CPU time | 5 | 2570.0 | 5580.0 | 6196.0 | 6238.0 | 6280.0 | 5180.0 | 1343.3 |
| CPU / wall | 5 | 136.9 | 187.6 | 201.0 | 202.3 | 203.6 | 174.9 | 26.7 |
| Peak RSS | 5 | 909.2 | 1101.8 | 1140.2 | 1151.4 | 1162.6 | 1044.8 | 99.5 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 5 | 88 | 151 | 158 | 160 | 162 | 140 | 27 |
| Observed Content-Length | 5 | 1650088 | 20530916 | 34354825 | 38909558 | 43464291 | 20011664 | 13619535 |
| DOM elements | 5 | 1425 | 2392 | 2440 | 2454 | 2469 | 2098 | 412 |
| Text chars | 5 | 5105 | 8438 | 11117 | 11151 | 11184 | 8667 | 2270 |
| LCP | 5 | 668.0 | 768.0 | 853.6 | 868.8 | 884.0 | 774.4 | 71.3 |
| PNG size | 5 | 399494 | 497727 | 636807 | 642487 | 648167 | 514487 | 103876 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 20% · dHash distance to Chrome 0/64.

### amazon-de / chrome / warm — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 5 | 590.6 | 809.9 | 903.1 | 923.7 | 944.3 | 755.7 | 141.3 |
| Screenshot | 5 | 224.8 | 309.8 | 449.3 | 482.9 | 516.4 | 326.2 | 106.1 |
| Total per visit | 5 | 1218.0 | 1379.5 | 1447.3 | 1453.5 | 1459.8 | 1351.3 | 92.5 |
| CPU time | 5 | 2260.0 | 2730.0 | 3156.0 | 3268.0 | 3380.0 | 2726.0 | 383.5 |
| CPU / wall | 5 | 177.8 | 193.2 | 227.1 | 236.1 | 245.0 | 201.5 | 22.9 |
| Peak RSS | 5 | 956.0 | 1279.0 | 1280.6 | 1280.8 | 1281.1 | 1208.4 | 126.9 |
| Idle RSS | 5 | 274.0 | 956.0 | 1282.0 | 1282.8 | 1283.7 | 934.9 | 368.9 |
| Requests | 5 | 118 | 127 | 128 | 129 | 129 | 125 | 4 |
| Observed Content-Length | 5 | 1729171 | 11644962 | 12926282 | 13353387 | 13780493 | 8156210 | 5204032 |
| DOM elements | 5 | 1385 | 1707 | 1842 | 1857 | 1873 | 1688 | 166 |
| Text chars | 5 | 4349 | 5155 | 7371 | 7389 | 7406 | 5740 | 1353 |
| LCP | 5 | 408.0 | 592.0 | 658.4 | 675.2 | 692.0 | 545.6 | 109.8 |
| PNG size | 5 | 670968 | 800986 | 802684 | 802956 | 803228 | 774610 | 51878 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 40% · dHash distance to Chrome 0/64.

### amazon-de / firefox / cold — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 816.6 | 1125.9 | 1540.8 | 1614.9 | 1688.9 | 1179.6 | 305.7 |
| Navigation (load) | 5 | 381.8 | 1950.9 | 2257.1 | 2323.2 | 2389.2 | 1485.5 | 810.5 |
| Screenshot | 5 | 42.1 | 219.7 | 394.7 | 415.0 | 435.2 | 225.8 | 145.4 |
| Total per visit | 5 | 2167.1 | 3874.6 | 4990.7 | 5129.8 | 5268.9 | 3668.3 | 1195.3 |
| CPU time | 5 | 4550.0 | 9530.0 | 11684.0 | 11922.0 | 12160.0 | 8544.0 | 3003.0 |
| CPU / wall | 5 | 210.0 | 230.8 | 243.6 | 244.8 | 246.0 | 230.2 | 12.6 |
| Peak RSS | 5 | 1050.9 | 1431.0 | 1480.3 | 1489.5 | 1498.7 | 1300.5 | 197.6 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 5 | 4 | 121 | 150 | 150 | 151 | 86 | 67 |
| Observed Content-Length | 5 | 3216 | 20184572 | 24834087 | 26317995 | 27801904 | 13675054 | 11495808 |
| DOM elements | 5 | 12 | 1805 | 2215 | 2292 | 2369 | 1237 | 1016 |
| Text chars | 5 | 0 | 6503 | 8055 | 8404 | 8753 | 4453 | 3712 |
| LCP | 3 | 645.0 | 674.0 | 734.8 | 742.4 | 750.0 | 689.7 | 44.3 |
| PNG size | 5 | 5782 | 414841 | 534569 | 545306 | 556043 | 296961 | 241982 |
Render: non-blank 60% · complete DOM+text 60% · 1280x800 · frame consistency 40% · dHash distance to Chrome 14/64.

### amazon-de / firefox / warm — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 5 | 654.0 | 786.0 | 1130.8 | 1194.7 | 1258.6 | 861.0 | 223.6 |
| Screenshot | 5 | 44.1 | 193.2 | 488.3 | 504.0 | 519.7 | 252.7 | 194.4 |
| Total per visit | 5 | 1055.5 | 1461.6 | 1617.4 | 1667.1 | 1716.8 | 1384.5 | 227.4 |
| CPU time | 5 | 1730.0 | 3360.0 | 4496.0 | 4558.0 | 4620.0 | 3388.0 | 1033.1 |
| CPU / wall | 5 | 141.7 | 251.0 | 300.3 | 308.2 | 316.1 | 242.9 | 58.3 |
| Peak RSS | 5 | 1043.3 | 1496.3 | 1568.9 | 1583.9 | 1599.0 | 1408.2 | 195.7 |
| Idle RSS | 5 | 614.2 | 1384.0 | 1514.5 | 1520.5 | 1526.6 | 1215.7 | 343.7 |
| Requests | 5 | 4 | 124 | 131 | 133 | 134 | 97 | 48 |
| Observed Content-Length | 5 | 2776 | 23308823 | 23754148 | 23783074 | 23811999 | 17594325 | 9141450 |
| DOM elements | 5 | 12 | 1830 | 2229 | 2284 | 2340 | 1574 | 816 |
| Text chars | 5 | 0 | 3927 | 6619 | 6759 | 6899 | 4083 | 2433 |
| LCP | 4 | 378.0 | 472.5 | 707.7 | 743.9 | 780.0 | 525.8 | 158.9 |
| PNG size | 5 | 5782 | 1121390 | 1124255 | 1124331 | 1124407 | 899244 | 446734 |
Render: non-blank 80% · complete DOM+text 80% · 1280x800 · frame consistency 20% · dHash distance to Chrome 20/64.

### amazon-de / webkit / cold — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 400.3 | 411.8 | 902.8 | 1047.8 | 1192.8 | 576.5 | 309.1 |
| Navigation (load) | 5 | 215.6 | 257.7 | 403.1 | 424.6 | 446.1 | 295.6 | 87.2 |
| Screenshot | 5 | 18.5 | 21.5 | 29.1 | 31.2 | 33.4 | 23.1 | 5.3 |
| Total per visit | 5 | 901.4 | 926.5 | 1622.6 | 1829.7 | 2036.8 | 1155.8 | 441.9 |
| CPU time | 5 | 390.0 | 430.0 | 846.0 | 978.0 | 1110.0 | 560.0 | 275.7 |
| CPU / wall | 5 | 38.9 | 47.7 | 52.1 | 53.3 | 54.5 | 47.1 | 5.0 |
| Peak RSS | 5 | 121.1 | 122.8 | 123.2 | 123.3 | 123.3 | 122.5 | 0.8 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 0 |
| Observed Content-Length | 5 | 2776 | 3216 | 3216 | 3216 | 3216 | 3040 | 216 |
| DOM elements | 5 | 12 | 12 | 12 | 12 | 12 | 12 | 0 |
| Text chars | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 19742 | 19742 | 19742 | 19742 | 19742 | 19742 | 0 |
Render: non-blank 0% · complete DOM+text 0% · 1280x800 · frame consistency 100% · dHash distance to Chrome 14/64.

### amazon-de / webkit / warm — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 5 | 183.8 | 832.1 | 956.1 | 969.3 | 982.6 | 747.2 | 287.8 |
| Screenshot | 5 | 12.3 | 521.7 | 846.1 | 918.0 | 989.9 | 521.7 | 314.7 |
| Total per visit | 5 | 402.7 | 1730.3 | 2131.6 | 2240.4 | 2349.2 | 1580.4 | 640.6 |
| CPU time | 5 | 130.0 | 140.0 | 192.0 | 196.0 | 200.0 | 156.0 | 28.7 |
| CPU / wall | 5 | 7.2 | 8.5 | 25.0 | 29.9 | 34.8 | 13.8 | 10.6 |
| Peak RSS | 5 | 123.4 | 136.3 | 137.3 | 137.5 | 137.8 | 132.7 | 5.5 |
| Idle RSS | 5 | 91.8 | 135.9 | 136.6 | 136.8 | 137.0 | 124.8 | 17.3 |
| Requests | 5 | 4 | 121 | 127 | 129 | 130 | 97 | 47 |
| Observed Content-Length | 5 | 3216 | 1036193 | 1229401 | 1286545 | 1343688 | 881562 | 457676 |
| DOM elements | 5 | 12 | 1537 | 1726 | 1783 | 1839 | 1275 | 646 |
| Text chars | 5 | 0 | 6416 | 8635 | 8722 | 8809 | 5922 | 3152 |
| LCP | 4 | 420.0 | 604.0 | 682.8 | 689.4 | 696.0 | 581.0 | 105.8 |
| PNG size | 5 | 19742 | 689379 | 693870 | 695345 | 696820 | 556002 | 268158 |
Render: non-blank 80% · complete DOM+text 80% · 1280x800 · frame consistency 60% · dHash distance to Chrome 14/64.

### amazon-de / moli / cold — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 115.6 | 117.8 | 179.9 | 198.1 | 216.4 | 138.4 | 39.1 |
| Navigation (load) | 5 | 144.7 | 146.9 | 415.0 | 499.5 | 584.0 | 236.7 | 173.8 |
| Screenshot | 5 | 17.9 | 37.3 | 125.2 | 126.0 | 126.8 | 65.3 | 49.0 |
| Total per visit | 5 | 602.5 | 632.9 | 956.1 | 1056.0 | 1155.9 | 735.4 | 210.9 |
| CPU time | 5 | 130.0 | 140.0 | 222.0 | 226.0 | 230.0 | 170.0 | 41.5 |
| CPU / wall | 5 | 18.2 | 22.1 | 30.3 | 32.6 | 35.0 | 23.8 | 5.8 |
| Peak RSS | 5 | 88.5 | 89.0 | 96.6 | 96.9 | 97.2 | 91.9 | 3.8 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 0 |
| Observed Content-Length | 5 | 3212 | 3212 | 3212 | 3212 | 3212 | 3212 | 0 |
| DOM elements | 2 | 12 | 12 | 12 | 12 | 12 | 12 | 0 |
| Text chars | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 5887 | 5887 | 5887 | 5887 | 5887 | 5887 | 0 |
Render: non-blank 0% · complete DOM+text 0% · 1280x800 · frame consistency 100% · dHash distance to Chrome 14/64.

### amazon-de / moli / warm — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 5 | 185.8 | 1243.1 | 1483.2 | 1509.6 | 1536.0 | 1071.0 | 479.1 |
| Screenshot | 5 | 136.4 | 219.8 | 293.2 | 307.0 | 320.8 | 222.0 | 62.7 |
| Total per visit | 5 | 534.5 | 1808.1 | 2091.2 | 2138.3 | 2185.4 | 1645.0 | 575.4 |
| CPU time | 5 | 180.0 | 1750.0 | 2120.0 | 2200.0 | 2280.0 | 1554.0 | 717.7 |
| CPU / wall | 5 | 33.7 | 96.4 | 102.7 | 103.5 | 104.3 | 85.5 | 26.2 |
| Peak RSS | 5 | 90.6 | 284.4 | 326.9 | 327.1 | 327.3 | 256.9 | 87.4 |
| Idle RSS | 5 | 44.5 | 255.8 | 313.0 | 322.7 | 332.4 | 202.6 | 111.8 |
| Requests | 5 | 5 | 118 | 145 | 148 | 150 | 100 | 52 |
| Observed Content-Length | 5 | 3212 | 1212436 | 1297747 | 1323215 | 1348682 | 995062 | 499025 |
| DOM elements | 5 | 12 | 1542 | 1762 | 1814 | 1866 | 1280 | 654 |
| Text chars | 5 | 0 | 3523 | 4123 | 4130 | 4137 | 2694 | 1612 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 5887 | 253099 | 262961 | 263038 | 263115 | 207586 | 100945 |
Render: non-blank 80% · complete DOM+text 80% · 1280x800 · frame consistency 60% · dHash distance to Chrome 21/64.

### amazon-de / obscura / cold — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 112.5 | 116.7 | 117.4 | 117.6 | 117.8 | 116.0 | 1.8 |
| Navigation (load) | 5 | 134.5 | 152.9 | 173.8 | 175.3 | 176.9 | 154.8 | 16.2 |
| Screenshot | 5 | 2362.3 | 3513.1 | 8175.4 | 9679.4 | 11183.4 | 4727.6 | 3260.7 |
| Total per visit | 5 | 5275.6 | 6575.8 | 12468.2 | 14403.3 | 16338.3 | 8218.0 | 4089.9 |
| CPU time | 5 | 4840.0 | 5940.0 | 11534.0 | 13392.0 | 15250.0 | 7514.0 | 3889.2 |
| CPU / wall | 5 | 89.4 | 90.3 | 92.7 | 93.0 | 93.3 | 90.8 | 1.5 |
| Peak RSS | 5 | 202.3 | 206.5 | 210.0 | 210.8 | 211.6 | 206.7 | 3.0 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 5 | 120 | 128 | 130 | 131 | 132 | 127 | 4 |
| Observed Content-Length | 5 | 1436250 | 1586413 | 1702251 | 1703488 | 1704725 | 1576768 | 114164 |
| DOM elements | 0 | — | — | — | — | — | — | — |
| Text chars | 0 | — | — | — | — | — | — | — |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 121791 | 378721 | 455137 | 470842 | 486547 | 350482 | 122449 |
Render: non-blank 100% · complete DOM+text 0% · 1280x800 · frame consistency 20% · dHash distance to Chrome 10/64.

### amazon-de / obscura / warm — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 5 | 143.3 | 2395.6 | 2999.7 | 3159.0 | 3318.3 | 2140.7 | 1060.2 |
| Screenshot | 5 | 1930.3 | 3252.5 | 10834.2 | 13264.2 | 15694.2 | 5432.7 | 5159.9 |
| Total per visit | 5 | 5134.3 | 7088.2 | 18643.2 | 22131.4 | 25619.7 | 10536.3 | 7604.7 |
| CPU time | 5 | 4940.0 | 6510.0 | 18476.0 | 21968.0 | 25460.0 | 10194.0 | 7695.9 |
| CPU / wall | 5 | 91.0 | 96.2 | 98.8 | 99.1 | 99.4 | 95.2 | 3.3 |
| Peak RSS | 5 | 205.6 | 214.1 | 228.1 | 229.8 | 231.4 | 217.1 | 9.1 |
| Idle RSS | 5 | 21.7 | 198.5 | 228.0 | 229.7 | 231.4 | 174.3 | 77.5 |
| Requests | 5 | 120 | 123 | 157 | 167 | 178 | 133 | 22 |
| Observed Content-Length | 5 | 1475378 | 1531527 | 1683080 | 1731178 | 1779275 | 1563264 | 110600 |
| DOM elements | 4 | 900 | 1173 | 1487 | 1554 | 1621 | 1217 | 259 |
| Text chars | 4 | 3352 | 3531 | 4084 | 4198 | 4311 | 3681 | 371 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 523350 | 528417 | 588895 | 608874 | 628854 | 547598 | 40679 |
Render: non-blank 100% · complete DOM+text 80% · 1280x800 · frame consistency 60% · dHash distance to Chrome 12/64.

### amazon-de / oxi / cold — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 15.0 | 25.7 | 67.3 | 75.5 | 83.7 | 38.2 | 24.5 |
| Navigation (load) | 5 | 2744.4 | 2877.8 | 3092.6 | 3161.4 | 3230.3 | 2921.0 | 163.0 |
| Screenshot | 5 | 3.6 | 6.0 | 9.4 | 10.2 | 11.0 | 6.3 | 2.6 |
| Total per visit | 5 | 3031.6 | 3175.9 | 3434.8 | 3513.9 | 3593.0 | 3233.2 | 189.2 |
| CPU time | 5 | 310.0 | 450.0 | 574.0 | 612.0 | 650.0 | 462.0 | 108.7 |
| CPU / wall | 5 | 10.2 | 14.2 | 16.6 | 17.4 | 18.1 | 14.2 | 2.5 |
| Peak RSS | 5 | 103.0 | 103.4 | 103.9 | 104.0 | 104.0 | 103.5 | 0.4 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 5 | 13 | 13 | 13 | 13 | 13 | 13 | 0 |
| Text chars | 5 | 666 | 666 | 666 | 666 | 666 | 666 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 16498 | 16498 | 16498 | 16498 | 16498 | 16498 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x108 · frame consistency 100% · dHash distance to Chrome —/64.

### amazon-de / oxi / warm — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 5 | 2665.9 | 2768.9 | 2871.8 | 2888.4 | 2905.1 | 2785.3 | 78.3 |
| Screenshot | 5 | 3.6 | 4.6 | 6.3 | 6.5 | 6.6 | 5.0 | 1.1 |
| Total per visit | 5 | 2871.4 | 2976.3 | 3077.1 | 3094.0 | 3110.9 | 2991.6 | 78.1 |
| CPU time | 5 | 330.0 | 440.0 | 478.0 | 484.0 | 490.0 | 430.0 | 54.0 |
| CPU / wall | 5 | 11.5 | 14.5 | 15.8 | 16.2 | 16.5 | 14.4 | 1.6 |
| Peak RSS | 5 | 106.2 | 110.3 | 112.2 | 112.3 | 112.3 | 110.2 | 2.2 |
| Idle RSS | 5 | 23.0 | 110.0 | 111.1 | 111.3 | 111.6 | 92.3 | 34.7 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 5 | 13 | 13 | 13 | 13 | 13 | 13 | 0 |
| Text chars | 5 | 666 | 666 | 666 | 666 | 666 | 666 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 16498 | 16498 | 16498 | 16498 | 16498 | 16498 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x108 · frame consistency 100% · dHash distance to Chrome —/64.

### amazon-de / browserr / cold — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 167.5 | 183.1 | 199.9 | 204.9 | 210.0 | 185.4 | 13.8 |
| Navigation (load) | 5 | 473.1 | 485.3 | 1646.0 | 2030.9 | 2415.8 | 869.5 | 773.2 |
| Screenshot | 5 | 16.5 | 23.7 | 30.6 | 32.2 | 33.8 | 24.6 | 5.5 |
| Total per visit | 5 | 1000.8 | 1023.0 | 2192.8 | 2581.0 | 2969.1 | 1408.2 | 780.5 |
| CPU time | 5 | 360.0 | 420.0 | 452.0 | 456.0 | 460.0 | 410.0 | 39.0 |
| CPU / wall | 5 | 12.1 | 42.0 | 44.1 | 44.6 | 45.0 | 35.6 | 12.1 |
| Peak RSS | 5 | 140.6 | 141.5 | 142.2 | 142.2 | 142.2 | 141.4 | 0.7 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 5 | 2 | 2 | 2 | 2 | 2 | 2 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 5 | 12 | 12 | 12 | 12 | 12 | 12 | 0 |
| Text chars | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 5884 | 5884 | 5884 | 5884 | 5884 | 5884 | 0 |
Render: non-blank 0% · complete DOM+text 0% · 1280x800 · frame consistency 100% · dHash distance to Chrome 24/64.

### amazon-de / browserr / warm — 5/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 5 | 219.2 | 231.3 | 363.8 | 406.4 | 449.1 | 272.7 | 88.4 |
| Screenshot | 5 | 17.1 | 22.3 | 24.3 | 25.0 | 25.6 | 21.8 | 2.7 |
| Total per visit | 5 | 441.7 | 466.3 | 605.2 | 649.1 | 692.9 | 505.9 | 94.1 |
| CPU time | 5 | 110.0 | 160.0 | 160.0 | 160.0 | 160.0 | 146.0 | 19.6 |
| CPU / wall | 5 | 23.1 | 29.6 | 34.8 | 35.0 | 35.2 | 29.4 | 4.8 |
| Peak RSS | 5 | 138.8 | 165.3 | 190.0 | 192.2 | 194.5 | 167.3 | 19.8 |
| Idle RSS | 5 | 81.8 | 154.9 | 176.1 | 179.7 | 183.3 | 144.8 | 34.7 |
| Requests | 5 | 0 | 2 | 2 | 2 | 2 | 2 | 1 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 5 | 12 | 12 | 13 | 13 | 13 | 12 | 0 |
| Text chars | 5 | 0 | 0 | 42 | 56 | 70 | 14 | 28 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 5 | 5884 | 5884 | 9710 | 10986 | 12261 | 7159 | 2551 |
Render: non-blank 20% · complete DOM+text 20% · 1280x800 · frame consistency 100% · dHash distance to Chrome 22/64.

### amazon-de / kitesurf / warm — 4/5 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 5 | 543.9 | 2971.2 | 4534.6 | 4574.2 | 4613.8 | 2927.7 | 1512.4 |
| Screenshot | 4 | 138.6 | 1908.2 | 5990.3 | 6864.8 | 7739.2 | 2923.6 | 2872.6 |
| Total per visit | 5 | 926.7 | 6464.5 | 15227.6 | 15991.1 | 16754.5 | 8429.1 | 5676.6 |
| CPU time | 5 | 690.0 | 7110.0 | 30428.0 | 35454.0 | 40480.0 | 13880.0 | 14108.9 |
| CPU / wall | 5 | 74.5 | 114.0 | 192.4 | 217.0 | 241.6 | 131.7 | 57.1 |
| Peak RSS | 5 | 877.7 | 911.9 | 1057.0 | 1091.8 | 1126.7 | 950.0 | 92.3 |
| Idle RSS | 5 | 574.2 | 877.7 | 936.2 | 944.3 | 952.4 | 835.7 | 134.4 |
| Requests | 5 | 5 | 118 | 119 | 120 | 120 | 94 | 45 |
| Observed Content-Length | 5 | 3126 | 1054098 | 1226441 | 1283832 | 1341223 | 884663 | 458348 |
| DOM elements | 5 | 12 | 1771 | 2085 | 2190 | 2294 | 1524 | 783 |
| Text chars | 5 | 0 | 6753 | 8459 | 8954 | 9449 | 5985 | 3161 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 4 | 19648 | 569633 | 614158 | 623241 | 632323 | 447809 | 248525 |
Render: non-blank 75% · complete DOM+text 75% · 1280x720 · frame consistency 25% · dHash distance to Chrome —/64.

Top errors:
- 1× `page.screenshot: Timeout 20000ms exceeded.`

### google-de / chrome / cold — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 349.1 | 528.8 | 770.3 | 1149.5 | 1528.7 | 596.2 | 330.2 |
| Navigation (load) | 10 | 451.1 | 537.5 | 623.0 | 673.2 | 723.4 | 534.6 | 81.5 |
| Screenshot | 10 | 56.9 | 77.5 | 96.4 | 98.7 | 101.0 | 80.1 | 12.6 |
| Total per visit | 10 | 1252.7 | 1416.8 | 1697.5 | 2154.0 | 2610.4 | 1527.5 | 372.4 |
| CPU time | 10 | 2450.0 | 2685.0 | 3213.0 | 3226.5 | 3240.0 | 2752.0 | 272.2 |
| CPU / wall | 10 | 124.1 | 192.1 | 203.5 | 214.3 | 225.1 | 185.4 | 25.5 |
| Peak RSS | 10 | 723.0 | 737.6 | 742.4 | 742.6 | 742.8 | 736.1 | 6.0 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 10 | 34 | 35 | 36 | 36 | 36 | 35 | 1 |
| Observed Content-Length | 10 | 1170833 | 1176115 | 1187786 | 1221132 | 1254478 | 1183949 | 23642 |
| DOM elements | 10 | 511 | 515 | 518 | 518 | 518 | 515 | 3 |
| Text chars | 10 | 1955 | 1955 | 1955 | 1955 | 1955 | 1955 | 0 |
| LCP | 10 | 240.0 | 256.0 | 325.6 | 332.8 | 340.0 | 268.8 | 32.6 |
| PNG size | 10 | 150850 | 150850 | 150850 | 150850 | 150850 | 150850 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 0/64.

### google-de / chrome / warm — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 10 | 370.5 | 473.3 | 510.0 | 524.8 | 539.6 | 468.3 | 45.1 |
| Screenshot | 10 | 59.9 | 76.8 | 87.6 | 88.0 | 88.4 | 76.6 | 8.7 |
| Total per visit | 10 | 643.9 | 772.9 | 816.6 | 816.7 | 816.7 | 765.5 | 50.9 |
| CPU time | 10 | 910.0 | 1330.0 | 1531.0 | 1715.5 | 1900.0 | 1324.0 | 264.9 |
| CPU / wall | 10 | 126.7 | 170.2 | 202.9 | 220.8 | 238.7 | 172.5 | 29.9 |
| Peak RSS | 10 | 736.2 | 744.0 | 748.2 | 748.5 | 748.8 | 743.1 | 4.5 |
| Idle RSS | 10 | 274.5 | 738.1 | 747.2 | 748.0 | 748.8 | 622.4 | 162.8 |
| Requests | 10 | 32 | 33 | 33 | 34 | 34 | 33 | 1 |
| Observed Content-Length | 10 | 1171360 | 1175225 | 1178236 | 1178714 | 1179191 | 1175250 | 2834 |
| DOM elements | 10 | 512 | 513 | 513 | 513 | 513 | 513 | 1 |
| Text chars | 10 | 1955 | 1955 | 1955 | 1955 | 1955 | 1955 | 0 |
| LCP | 10 | 184.0 | 204.0 | 262.0 | 271.0 | 280.0 | 213.6 | 29.4 |
| PNG size | 10 | 150850 | 150850 | 150850 | 150850 | 150850 | 150850 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 0/64.

### google-de / firefox / cold — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 1042.1 | 1357.7 | 1546.3 | 1617.7 | 1689.1 | 1323.5 | 195.3 |
| Navigation (load) | 10 | 723.0 | 1024.1 | 1110.9 | 1113.4 | 1116.0 | 992.0 | 115.5 |
| Screenshot | 10 | 52.2 | 119.0 | 187.7 | 243.2 | 298.7 | 135.4 | 66.9 |
| Total per visit | 10 | 2692.6 | 3220.0 | 3543.9 | 3560.7 | 3577.5 | 3174.1 | 290.8 |
| CPU time | 10 | 5360.0 | 7295.0 | 7615.0 | 7682.5 | 7750.0 | 7088.0 | 652.5 |
| CPU / wall | 10 | 199.1 | 231.9 | 239.9 | 244.6 | 249.4 | 223.9 | 17.9 |
| Peak RSS | 10 | 1094.0 | 1154.5 | 1167.3 | 1167.9 | 1168.5 | 1147.2 | 22.5 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 10 | 36 | 40 | 44 | 47 | 51 | 41 | 4 |
| Observed Content-Length | 10 | 1172574 | 1302717 | 1372823 | 1375429 | 1378034 | 1304419 | 52648 |
| DOM elements | 10 | 531 | 651 | 656 | 658 | 660 | 631 | 37 |
| Text chars | 10 | 1997 | 1997 | 2004 | 2036 | 2067 | 2004 | 21 |
| LCP | 10 | 440.0 | 465.5 | 561.5 | 581.8 | 602.0 | 492.4 | 51.7 |
| PNG size | 10 | 183624 | 183624 | 183726 | 184183 | 184641 | 183726 | 305 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 90% · dHash distance to Chrome 15/64.

### google-de / firefox / warm — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 10 | 393.1 | 601.3 | 752.0 | 913.3 | 1074.7 | 607.2 | 189.0 |
| Screenshot | 10 | 43.6 | 80.3 | 133.2 | 216.8 | 300.4 | 97.3 | 70.6 |
| Total per visit | 10 | 649.3 | 909.8 | 1270.1 | 1317.1 | 1364.1 | 926.8 | 222.4 |
| CPU time | 10 | 1210.0 | 1945.0 | 3207.0 | 3778.5 | 4350.0 | 2145.0 | 917.0 |
| CPU / wall | 10 | 174.6 | 210.7 | 285.1 | 302.0 | 318.9 | 223.9 | 44.7 |
| Peak RSS | 10 | 1050.0 | 1178.6 | 1218.3 | 1219.6 | 1220.9 | 1156.8 | 59.7 |
| Idle RSS | 10 | 546.4 | 1136.5 | 1210.1 | 1215.5 | 1220.9 | 1056.3 | 205.5 |
| Requests | 10 | 39 | 41 | 41 | 41 | 41 | 41 | 1 |
| Observed Content-Length | 10 | 1303049 | 1345068 | 1348523 | 1349969 | 1351415 | 1341631 | 13070 |
| DOM elements | 10 | 654 | 681 | 682 | 682 | 682 | 678 | 8 |
| Text chars | 10 | 1997 | 1997 | 1997 | 1997 | 1997 | 1997 | 0 |
| LCP | 10 | 205.0 | 332.5 | 525.1 | 539.0 | 553.0 | 359.9 | 111.3 |
| PNG size | 10 | 183624 | 184641 | 184641 | 184641 | 184641 | 184438 | 407 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 80% · dHash distance to Chrome 16/64.

### google-de / webkit / cold — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 328.7 | 484.1 | 619.1 | 851.8 | 1084.4 | 535.0 | 195.3 |
| Navigation (load) | 10 | 491.7 | 631.8 | 738.9 | 772.0 | 805.0 | 636.4 | 90.0 |
| Screenshot | 10 | 92.3 | 167.7 | 327.8 | 763.6 | 1199.4 | 265.1 | 314.2 |
| Total per visit | 10 | 1360.1 | 1547.3 | 1825.9 | 2588.7 | 3351.5 | 1694.1 | 562.7 |
| CPU time | 10 | 440.0 | 575.0 | 650.0 | 785.0 | 920.0 | 597.0 | 118.4 |
| CPU / wall | 10 | 27.5 | 37.3 | 39.7 | 39.9 | 40.1 | 36.2 | 3.9 |
| Peak RSS | 10 | 120.1 | 127.4 | 131.1 | 131.1 | 131.1 | 126.9 | 3.2 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 10 | 30 | 35 | 38 | 38 | 38 | 34 | 3 |
| Observed Content-Length | 10 | 1213461 | 1243500 | 1263301 | 1273023 | 1282745 | 1239144 | 22188 |
| DOM elements | 10 | 586 | 610 | 623 | 636 | 649 | 609 | 18 |
| Text chars | 10 | 1966 | 1966 | 1966 | 1966 | 1966 | 1966 | 0 |
| LCP | 9 | 520.0 | 628.0 | 675.2 | 681.6 | 688.0 | 613.3 | 55.0 |
| PNG size | 10 | 189614 | 189614 | 189614 | 189614 | 189614 | 189614 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 13/64.

### google-de / webkit / warm — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 10 | 314.3 | 448.6 | 543.5 | 595.1 | 646.7 | 454.0 | 87.9 |
| Screenshot | 10 | 66.0 | 155.4 | 175.0 | 180.0 | 185.0 | 135.1 | 41.9 |
| Total per visit | 10 | 591.7 | 827.1 | 960.6 | 990.2 | 1019.8 | 828.8 | 110.5 |
| CPU time | 10 | 60.0 | 105.0 | 144.0 | 162.0 | 180.0 | 108.0 | 33.1 |
| CPU / wall | 10 | 9.6 | 12.5 | 15.1 | 18.6 | 22.1 | 12.9 | 3.4 |
| Peak RSS | 10 | 123.4 | 126.0 | 130.5 | 130.5 | 130.5 | 126.8 | 2.5 |
| Idle RSS | 10 | 91.7 | 125.0 | 129.9 | 130.2 | 130.5 | 122.4 | 10.7 |
| Requests | 10 | 31 | 36 | 37 | 37 | 37 | 35 | 2 |
| Observed Content-Length | 10 | 1258525 | 1303181 | 1306404 | 1306820 | 1307237 | 1291885 | 16940 |
| DOM elements | 10 | 630 | 633 | 673 | 675 | 676 | 646 | 19 |
| Text chars | 10 | 1966 | 1966 | 1966 | 1966 | 1966 | 1966 | 0 |
| LCP | 10 | 272.0 | 394.0 | 524.8 | 564.4 | 604.0 | 415.6 | 90.0 |
| PNG size | 10 | 189614 | 189614 | 189614 | 189614 | 189614 | 189614 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 13/64.

### google-de / moli / cold — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 121.6 | 124.8 | 138.2 | 185.7 | 233.2 | 135.4 | 32.7 |
| Navigation (load) | 10 | 668.5 | 852.9 | 925.9 | 1027.9 | 1130.0 | 856.8 | 117.9 |
| Screenshot | 10 | 92.6 | 120.0 | 127.5 | 130.0 | 132.6 | 115.9 | 12.5 |
| Total per visit | 10 | 1152.0 | 1336.9 | 1454.8 | 1609.4 | 1764.0 | 1366.3 | 154.9 |
| CPU time | 10 | 830.0 | 1055.0 | 1226.0 | 1343.0 | 1460.0 | 1085.0 | 163.2 |
| CPU / wall | 10 | 72.0 | 79.1 | 83.3 | 84.4 | 85.4 | 79.1 | 3.8 |
| Peak RSS | 10 | 151.6 | 161.4 | 165.6 | 167.6 | 169.6 | 160.0 | 5.6 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 10 | 42 | 44 | 49 | 49 | 49 | 45 | 3 |
| Observed Content-Length | 10 | 2175768 | 2239647 | 2365320 | 2368468 | 2371617 | 2255979 | 72243 |
| DOM elements | 10 | 502 | 617 | 652 | 663 | 673 | 617 | 43 |
| Text chars | 10 | 1952 | 1964 | 1971 | 2003 | 2034 | 1966 | 23 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 191082 | 191082 | 191082 | 191082 | 191082 | 191082 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 14/64.

### google-de / moli / warm — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 10 | 554.6 | 750.3 | 803.3 | 831.9 | 860.4 | 729.8 | 85.4 |
| Screenshot | 10 | 78.4 | 121.4 | 134.6 | 134.9 | 135.2 | 113.1 | 20.4 |
| Total per visit | 10 | 858.2 | 1111.8 | 1134.6 | 1182.1 | 1229.7 | 1074.1 | 98.1 |
| CPU time | 10 | 700.0 | 1015.0 | 1170.0 | 1170.0 | 1170.0 | 996.0 | 145.8 |
| CPU / wall | 10 | 81.5 | 94.6 | 98.7 | 102.1 | 105.6 | 92.4 | 7.4 |
| Peak RSS | 10 | 165.4 | 194.6 | 198.7 | 199.3 | 199.9 | 191.6 | 9.7 |
| Idle RSS | 10 | 44.4 | 187.3 | 195.5 | 197.0 | 198.4 | 173.0 | 43.7 |
| Requests | 10 | 47 | 48 | 50 | 51 | 52 | 49 | 1 |
| Observed Content-Length | 10 | 2242040 | 2340072 | 2354606 | 2387162 | 2419718 | 2330725 | 44143 |
| DOM elements | 10 | 615 | 643 | 643 | 644 | 644 | 640 | 8 |
| Text chars | 10 | 28 | 1952 | 1964 | 1964 | 1964 | 1223 | 900 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 191082 | 191082 | 194102 | 194102 | 194102 | 191988 | 1384 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 14/64.

### google-de / obscura / cold — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 110.1 | 113.3 | 116.1 | 117.7 | 119.2 | 113.7 | 2.4 |
| Navigation (load) | 10 | 668.4 | 808.9 | 901.0 | 910.1 | 919.2 | 813.7 | 76.0 |
| Screenshot | 10 | 201.8 | 340.9 | 390.0 | 440.2 | 490.5 | 341.2 | 68.7 |
| Total per visit | 10 | 1230.3 | 1643.7 | 1919.5 | 1929.2 | 1938.8 | 1647.7 | 211.9 |
| CPU time | 10 | 660.0 | 1250.0 | 1584.0 | 1602.0 | 1620.0 | 1252.0 | 275.6 |
| CPU / wall | 10 | 53.6 | 75.5 | 83.7 | 84.0 | 84.3 | 75.0 | 8.3 |
| Peak RSS | 10 | 112.1 | 130.1 | 135.4 | 135.6 | 135.9 | 129.0 | 6.4 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 10 | 17 | 18 | 19 | 20 | 21 | 18 | 1 |
| Observed Content-Length | 10 | 1104838 | 1104838 | 1104838 | 1104838 | 1104838 | 1104838 | 0 |
| DOM elements | 10 | 585 | 608 | 612 | 613 | 614 | 600 | 12 |
| Text chars | 10 | 1983 | 1983 | 2055 | 2055 | 2055 | 1997 | 29 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 144796 | 144796 | 150296 | 150296 | 150296 | 145896 | 2200 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 12/64.

### google-de / obscura / warm — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 10 | 313.7 | 395.4 | 450.4 | 627.5 | 804.6 | 417.4 | 133.1 |
| Screenshot | 10 | 210.8 | 392.5 | 490.1 | 511.5 | 532.9 | 381.5 | 93.1 |
| Total per visit | 10 | 819.8 | 1181.0 | 1370.8 | 1383.1 | 1395.3 | 1150.8 | 179.6 |
| CPU time | 10 | 820.0 | 1160.0 | 1424.0 | 1442.0 | 1460.0 | 1123.0 | 204.8 |
| CPU / wall | 10 | 73.8 | 100.1 | 105.0 | 106.8 | 108.7 | 97.7 | 9.0 |
| Peak RSS | 10 | 124.5 | 127.9 | 132.2 | 132.2 | 132.2 | 128.6 | 2.6 |
| Idle RSS | 10 | 21.7 | 127.3 | 128.7 | 130.4 | 132.2 | 115.8 | 31.6 |
| Requests | 10 | 17 | 21 | 24 | 24 | 24 | 21 | 2 |
| Observed Content-Length | 10 | 1104838 | 1132631 | 1132631 | 1132631 | 1132631 | 1129852 | 8338 |
| DOM elements | 10 | 586 | 612 | 614 | 623 | 632 | 611 | 10 |
| Text chars | 10 | 1983 | 1983 | 1983 | 1983 | 1983 | 1983 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 144796 | 144796 | 144796 | 144796 | 144796 | 144796 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 12/64.

### google-de / oxi / cold — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 17.1 | 27.1 | 36.8 | 48.1 | 59.4 | 29.6 | 10.8 |
| Navigation (load) | 10 | 1465.4 | 1985.6 | 2232.6 | 2233.7 | 2234.8 | 1965.2 | 236.1 |
| Screenshot | 10 | 8.9 | 10.7 | 13.5 | 14.1 | 14.7 | 11.1 | 1.9 |
| Total per visit | 10 | 1812.9 | 2321.4 | 2567.3 | 2573.8 | 2580.3 | 2298.8 | 237.3 |
| CPU time | 10 | 930.0 | 1600.0 | 1843.0 | 1856.5 | 1870.0 | 1547.0 | 284.4 |
| CPU / wall | 10 | 51.3 | 69.0 | 72.6 | 72.8 | 73.1 | 66.7 | 6.3 |
| Peak RSS | 10 | 203.6 | 234.3 | 240.1 | 244.3 | 248.4 | 233.3 | 10.8 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 10 | 516 | 518 | 542 | 542 | 542 | 526 | 12 |
| Text chars | 10 | 135161 | 135244 | 136991 | 137011 | 137031 | 135903 | 850 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 16073 | 16073 | 16073 | 16073 | 16073 | 16073 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x720 · frame consistency 100% · dHash distance to Chrome —/64.

### google-de / oxi / warm — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 10 | 1185.6 | 1918.8 | 2037.2 | 2121.4 | 2205.6 | 1766.0 | 321.7 |
| Screenshot | 10 | 7.2 | 9.8 | 12.2 | 12.3 | 12.3 | 9.8 | 1.5 |
| Total per visit | 10 | 1408.2 | 2143.3 | 2261.4 | 2345.8 | 2430.1 | 1991.1 | 323.6 |
| CPU time | 10 | 980.0 | 1780.0 | 1862.0 | 1871.0 | 1880.0 | 1588.0 | 305.4 |
| CPU / wall | 10 | 69.6 | 80.0 | 85.0 | 85.2 | 85.3 | 79.4 | 4.8 |
| Peak RSS | 10 | 232.6 | 255.8 | 258.0 | 258.2 | 258.3 | 251.7 | 7.9 |
| Idle RSS | 10 | 23.0 | 251.2 | 257.6 | 257.9 | 258.1 | 226.9 | 68.7 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 10 | 442 | 442 | 442 | 442 | 442 | 442 | 0 |
| Text chars | 10 | 117215 | 117242 | 117272 | 117275 | 117279 | 117244 | 25 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 16073 | 16073 | 16073 | 16073 | 16073 | 16073 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x720 · frame consistency 100% · dHash distance to Chrome —/64.

### google-de / browserr / cold — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 159.2 | 177.2 | 205.9 | 256.9 | 307.8 | 188.8 | 41.5 |
| Navigation (load) | 10 | 672.2 | 1008.0 | 2830.9 | 2852.1 | 2873.2 | 1665.0 | 957.0 |
| Screenshot | 10 | 27.0 | 36.9 | 47.1 | 47.4 | 47.8 | 37.3 | 7.5 |
| Total per visit | 10 | 1220.8 | 1571.4 | 3397.7 | 3443.0 | 3488.4 | 2221.2 | 964.5 |
| CPU time | 10 | 760.0 | 1075.0 | 1319.0 | 1359.5 | 1400.0 | 1074.0 | 209.7 |
| CPU / wall | 10 | 22.6 | 73.8 | 86.7 | 87.4 | 88.0 | 59.5 | 26.7 |
| Peak RSS | 10 | 229.0 | 237.5 | 240.0 | 241.8 | 243.6 | 236.1 | 4.6 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 10 | 49 | 55 | 61 | 61 | 61 | 55 | 6 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 10 | 648 | 649 | 652 | 663 | 674 | 651 | 8 |
| Text chars | 10 | 1957 | 1957 | 1957 | 1957 | 1957 | 1957 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 103650 | 103650 | 103650 | 103650 | 103650 | 103650 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 23/64.

### google-de / browserr / warm — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 10 | 531.2 | 810.3 | 952.9 | 960.1 | 967.4 | 786.1 | 128.4 |
| Screenshot | 10 | 20.5 | 38.6 | 45.5 | 46.4 | 47.3 | 37.8 | 7.8 |
| Total per visit | 10 | 789.2 | 1054.3 | 1200.8 | 1215.9 | 1231.0 | 1034.8 | 128.9 |
| CPU time | 10 | 510.0 | 800.0 | 973.0 | 1031.5 | 1090.0 | 771.0 | 178.3 |
| CPU / wall | 10 | 55.1 | 76.8 | 87.2 | 87.9 | 88.5 | 73.8 | 10.6 |
| Peak RSS | 10 | 242.0 | 514.1 | 624.7 | 643.8 | 662.9 | 488.6 | 135.6 |
| Idle RSS | 10 | 81.8 | 455.7 | 601.6 | 611.0 | 620.5 | 429.5 | 167.8 |
| Requests | 10 | 61 | 61 | 61 | 61 | 61 | 61 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 10 | 649 | 677 | 677 | 677 | 677 | 674 | 8 |
| Text chars | 10 | 1957 | 1957 | 1957 | 1957 | 1957 | 1957 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 103650 | 103650 | 103650 | 103650 | 103650 | 103650 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 23/64.

### google-de / kitesurf / warm — 10/10 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 10 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 10 | 768.9 | 1401.7 | 1698.5 | 1846.2 | 1993.8 | 1333.9 | 333.2 |
| Screenshot | 10 | 206.2 | 278.9 | 343.4 | 513.7 | 684.0 | 303.5 | 131.9 |
| Total per visit | 10 | 1496.1 | 2423.4 | 3485.1 | 3507.5 | 3529.9 | 2524.4 | 588.9 |
| CPU time | 10 | 1520.0 | 2795.0 | 4460.0 | 4730.0 | 5000.0 | 3025.0 | 950.5 |
| CPU / wall | 10 | 101.6 | 117.3 | 127.9 | 134.8 | 141.6 | 117.9 | 10.8 |
| Peak RSS | 10 | 816.2 | 913.6 | 936.8 | 955.0 | 973.1 | 899.1 | 43.5 |
| Idle RSS | 10 | 633.4 | 852.8 | 917.3 | 938.2 | 959.0 | 830.6 | 94.3 |
| Requests | 10 | 25 | 29 | 29 | 29 | 29 | 28 | 2 |
| Observed Content-Length | 10 | 1317906 | 1338369 | 1346332 | 1359006 | 1371681 | 1337808 | 14065 |
| DOM elements | 10 | 677 | 701 | 701 | 701 | 701 | 698 | 7 |
| Text chars | 10 | 267 | 267 | 267 | 267 | 267 | 267 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 10 | 207253 | 207253 | 207253 | 207253 | 207253 | 207253 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x720 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / chrome / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 278.1 | 492.2 | 629.0 | 729.3 | 1171.8 | 493.0 | 137.9 |
| Navigation (load) | 100 | 59.3 | 84.5 | 114.5 | 116.8 | 141.1 | 88.8 | 16.6 |
| Screenshot | 100 | 43.0 | 62.2 | 77.1 | 84.3 | 104.7 | 63.6 | 11.7 |
| Total per visit | 100 | 657.1 | 952.7 | 1113.5 | 1234.4 | 1691.8 | 953.1 | 161.2 |
| CPU time | 100 | 1100.0 | 1940.0 | 2222.0 | 2250.0 | 2580.0 | 1896.1 | 296.6 |
| CPU / wall | 100 | 124.7 | 201.6 | 222.1 | 226.5 | 230.3 | 199.9 | 18.6 |
| Peak RSS | 100 | 654.7 | 673.0 | 681.4 | 682.7 | 687.2 | 673.3 | 6.8 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 31935 | 38853 | 38853 | 38853 | 38853 | 38784 | 688 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 100 | 88.0 | 128.0 | 160.0 | 176.0 | 204.0 | 130.0 | 24.0 |
| PNG size | 100 | 58572 | 70677 | 70677 | 70677 | 70677 | 70555 | 1204 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 0/64.

### karl-fail / chrome / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 48.8 | 65.7 | 74.5 | 86.7 | 136.1 | 66.3 | 11.9 |
| Screenshot | 100 | 38.7 | 60.3 | 74.0 | 79.0 | 88.3 | 61.4 | 10.5 |
| Total per visit | 100 | 300.6 | 344.5 | 363.3 | 375.5 | 418.7 | 342.3 | 20.1 |
| CPU time | 100 | 390.0 | 600.0 | 730.0 | 770.5 | 900.0 | 602.1 | 109.9 |
| CPU / wall | 100 | 122.2 | 176.2 | 208.2 | 216.9 | 251.3 | 175.2 | 26.6 |
| Peak RSS | 100 | 634.3 | 658.8 | 696.2 | 697.1 | 700.4 | 666.8 | 19.5 |
| Idle RSS | 100 | 276.1 | 535.3 | 695.0 | 697.1 | 700.4 | 560.1 | 104.0 |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 38853 | 38853 | 38853 | 38853 | 38853 | 38853 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 100 | 68.0 | 100.0 | 112.4 | 116.0 | 144.0 | 98.6 | 14.3 |
| PNG size | 100 | 70677 | 70677 | 70677 | 70677 | 70677 | 70677 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 0/64.

### karl-fail / firefox / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 563.0 | 1273.9 | 1586.0 | 1634.7 | 2091.4 | 1252.6 | 271.7 |
| Navigation (load) | 100 | 152.2 | 238.7 | 316.3 | 333.5 | 428.9 | 247.4 | 51.1 |
| Screenshot | 100 | 40.7 | 117.0 | 388.6 | 400.4 | 443.5 | 191.3 | 134.3 |
| Total per visit | 100 | 1486.3 | 2511.7 | 2706.9 | 2740.7 | 3378.6 | 2441.7 | 280.4 |
| CPU time | 100 | 3210.0 | 5365.0 | 5931.0 | 5991.5 | 6160.0 | 5294.4 | 584.8 |
| CPU / wall | 100 | 163.7 | 218.4 | 232.5 | 234.1 | 242.5 | 217.4 | 13.8 |
| Peak RSS | 100 | 970.4 | 1036.0 | 1039.3 | 1039.6 | 1041.1 | 1030.4 | 15.5 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 100 | 5 | 5 | 5 | 5 | 5 | 5 | 0 |
| Observed Content-Length | 100 | 20444 | 20444 | 20444 | 20444 | 20444 | 20444 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 100 | 133.0 | 196.0 | 255.1 | 277.0 | 369.0 | 205.6 | 40.0 |
| PNG size | 100 | 78923 | 78923 | 78923 | 78923 | 78923 | 78923 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 2/64.

### karl-fail / firefox / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 50.2 | 70.4 | 90.0 | 104.0 | 254.6 | 75.5 | 25.7 |
| Screenshot | 100 | 36.9 | 66.3 | 96.3 | 122.1 | 207.3 | 69.5 | 26.7 |
| Total per visit | 100 | 301.6 | 350.5 | 433.0 | 456.3 | 807.2 | 362.5 | 61.9 |
| CPU time | 100 | 450.0 | 870.0 | 1155.0 | 1262.0 | 2290.0 | 875.2 | 255.4 |
| CPU / wall | 100 | 147.7 | 245.8 | 283.0 | 306.6 | 334.6 | 238.6 | 40.0 |
| Peak RSS | 100 | 943.0 | 1331.7 | 1613.7 | 1646.4 | 1729.8 | 1324.9 | 199.0 |
| Idle RSS | 100 | 622.7 | 1193.9 | 1578.9 | 1640.4 | 1716.8 | 1258.2 | 226.6 |
| Requests | 100 | 5 | 5 | 5 | 5 | 5 | 5 | 0 |
| Observed Content-Length | 100 | 20444 | 20444 | 20444 | 20444 | 20444 | 20444 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 100 | 52.0 | 76.0 | 92.1 | 100.8 | 247.0 | 79.1 | 22.6 |
| PNG size | 100 | 78923 | 78923 | 78923 | 78923 | 78923 | 78923 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 2/64.

### karl-fail / webkit / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 221.7 | 453.7 | 539.7 | 669.9 | 1050.4 | 441.9 | 125.1 |
| Navigation (load) | 100 | 66.7 | 129.4 | 152.7 | 220.1 | 447.0 | 131.4 | 52.0 |
| Screenshot | 100 | 14.9 | 31.0 | 37.3 | 40.3 | 1536.2 | 44.7 | 150.1 |
| Total per visit | 100 | 548.5 | 841.7 | 975.5 | 1132.7 | 3053.3 | 850.7 | 269.5 |
| CPU time | 100 | 250.0 | 470.0 | 530.0 | 550.5 | 910.0 | 452.0 | 93.0 |
| CPU / wall | 100 | 29.8 | 55.5 | 59.0 | 59.5 | 60.8 | 53.9 | 5.2 |
| Peak RSS | 100 | 115.4 | 122.7 | 123.3 | 123.6 | 124.0 | 122.5 | 1.2 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 100 | 6 | 6 | 6 | 6 | 7 | 6 | 0 |
| Observed Content-Length | 100 | 151 | 26479 | 26479 | 26479 | 26479 | 26216 | 2620 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3346 | 3346 | 3346 | 3346 | 3346 | 3346 | 0 |
| LCP | 99 | 94.0 | 180.0 | 226.4 | 234.1 | 403.0 | 177.1 | 48.4 |
| PNG size | 100 | 78462 | 92315 | 92315 | 92315 | 92315 | 92176 | 1378 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 1/64.

### karl-fail / webkit / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 53.6 | 81.5 | 94.0 | 108.7 | 133.1 | 81.7 | 14.3 |
| Screenshot | 100 | 14.7 | 26.8 | 33.7 | 37.6 | 77.1 | 27.9 | 9.0 |
| Total per visit | 100 | 274.9 | 319.1 | 348.6 | 365.7 | 384.9 | 319.9 | 22.3 |
| CPU time | 100 | 20.0 | 40.0 | 60.0 | 60.0 | 110.0 | 45.2 | 12.2 |
| CPU / wall | 100 | 6.9 | 13.3 | 17.8 | 18.6 | 32.1 | 14.1 | 3.3 |
| Peak RSS | 100 | 68.0 | 122.5 | 125.2 | 125.6 | 126.5 | 111.0 | 22.5 |
| Idle RSS | 100 | 67.8 | 122.3 | 125.1 | 125.5 | 126.3 | 110.5 | 22.5 |
| Requests | 100 | 6 | 6 | 6 | 7 | 7 | 6 | 0 |
| Observed Content-Length | 100 | 26479 | 26479 | 26479 | 26479 | 26479 | 26479 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3346 | 3346 | 3346 | 3346 | 3346 | 3346 | 0 |
| LCP | 100 | 37.0 | 56.5 | 64.1 | 70.2 | 132.0 | 56.6 | 12.0 |
| PNG size | 100 | 92315 | 92315 | 92315 | 92315 | 92315 | 92315 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 1/64.

### karl-fail / moli / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 112.3 | 120.8 | 128.0 | 131.6 | 314.4 | 124.1 | 20.4 |
| Navigation (load) | 100 | 56.1 | 69.4 | 85.2 | 96.7 | 209.8 | 73.1 | 18.2 |
| Screenshot | 100 | 33.7 | 58.6 | 73.9 | 79.3 | 87.3 | 57.6 | 12.9 |
| Total per visit | 100 | 466.2 | 547.0 | 620.9 | 632.4 | 995.9 | 555.2 | 67.8 |
| CPU time | 100 | 70.0 | 180.0 | 190.0 | 190.0 | 280.0 | 144.4 | 51.8 |
| CPU / wall | 100 | 14.0 | 29.1 | 33.6 | 33.9 | 35.5 | 25.5 | 7.5 |
| Peak RSS | 100 | 67.0 | 77.7 | 86.2 | 86.7 | 86.9 | 76.5 | 7.5 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 100 | 7 | 7 | 7 | 7 | 7 | 7 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 60217 | 60217 | 60217 | 60217 | 60217 | 60217 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 0/64.

### karl-fail / moli / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 29.8 | 40.6 | 49.6 | 50.6 | 73.3 | 42.0 | 6.5 |
| Screenshot | 100 | 24.0 | 45.2 | 59.6 | 61.4 | 82.9 | 45.1 | 11.0 |
| Total per visit | 100 | 289.8 | 347.0 | 389.1 | 397.4 | 473.0 | 349.1 | 31.5 |
| CPU time | 100 | 20.0 | 100.0 | 140.0 | 140.5 | 180.0 | 88.7 | 40.8 |
| CPU / wall | 100 | 5.8 | 27.3 | 37.2 | 39.6 | 44.9 | 25.0 | 10.7 |
| Peak RSS | 100 | 78.0 | 92.0 | 96.1 | 96.6 | 97.8 | 92.3 | 3.1 |
| Idle RSS | 100 | 44.6 | 91.6 | 95.8 | 96.5 | 97.8 | 91.1 | 5.6 |
| Requests | 100 | 7 | 7 | 7 | 7 | 7 | 7 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 60217 | 60217 | 60217 | 60217 | 60217 | 60217 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 0/64.

### karl-fail / obscura / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 109.5 | 113.4 | 115.6 | 116.4 | 119.5 | 113.4 | 2.0 |
| Navigation (load) | 100 | 71.9 | 86.8 | 102.8 | 118.1 | 404.9 | 95.9 | 44.7 |
| Screenshot | 100 | 29.0 | 49.4 | 65.0 | 67.0 | 77.0 | 50.1 | 10.3 |
| Total per visit | 100 | 454.1 | 506.8 | 552.7 | 574.3 | 793.7 | 512.6 | 47.6 |
| CPU time | 100 | 30.0 | 70.0 | 180.0 | 180.5 | 210.0 | 84.9 | 45.6 |
| CPU / wall | 100 | 4.9 | 13.9 | 33.3 | 33.9 | 39.0 | 16.4 | 8.1 |
| Peak RSS | 100 | 33.4 | 48.8 | 67.7 | 68.1 | 73.8 | 48.7 | 12.4 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 53786 | 53786 | 53786 | 53786 | 53786 | 53786 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 70203 | 70203 | 70203 | 70203 | 70203 | 70203 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 5/64.

### karl-fail / obscura / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 35.8 | 45.3 | 54.3 | 68.7 | 342.2 | 52.0 | 36.8 |
| Screenshot | 100 | 24.6 | 49.3 | 69.1 | 71.6 | 86.2 | 50.6 | 14.5 |
| Total per visit | 100 | 275.7 | 324.4 | 371.3 | 382.4 | 636.2 | 334.6 | 48.2 |
| CPU time | 100 | 10.0 | 70.0 | 131.0 | 140.0 | 150.0 | 73.0 | 44.0 |
| CPU / wall | 100 | 3.1 | 21.4 | 38.8 | 39.8 | 44.5 | 21.5 | 12.4 |
| Peak RSS | 100 | 38.8 | 77.8 | 78.6 | 78.7 | 79.1 | 75.9 | 5.0 |
| Idle RSS | 100 | 21.8 | 77.0 | 78.6 | 78.6 | 79.1 | 74.9 | 6.4 |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 53786 | 53786 | 53786 | 53786 | 53786 | 53786 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 70203 | 70203 | 70203 | 70203 | 70203 | 70203 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 5/64.

### karl-fail / oxi / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 14.9 | 27.9 | 35.5 | 36.5 | 69.0 | 28.4 | 8.7 |
| Navigation (load) | 100 | 103.1 | 168.4 | 220.2 | 243.2 | 351.9 | 175.7 | 41.9 |
| Screenshot | 100 | 47.1 | 98.3 | 122.8 | 126.0 | 155.6 | 94.5 | 23.1 |
| Total per visit | 100 | 431.7 | 567.5 | 652.9 | 675.3 | 862.1 | 574.1 | 74.9 |
| CPU time | 100 | 70.0 | 200.0 | 310.0 | 320.0 | 350.0 | 226.8 | 69.4 |
| CPU / wall | 100 | 16.2 | 37.8 | 49.7 | 50.6 | 53.6 | 38.8 | 8.8 |
| Peak RSS | 100 | 42.1 | 75.2 | 75.5 | 75.7 | 76.6 | 72.1 | 8.6 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 5251 | 5251 | 5251 | 5251 | 5251 | 5251 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 355212 | 355212 | 355212 | 355212 | 355212 | 355212 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x3040 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / oxi / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 73.2 | 130.4 | 165.0 | 174.2 | 837.1 | 139.4 | 76.8 |
| Screenshot | 100 | 48.5 | 99.1 | 121.5 | 124.7 | 192.9 | 100.7 | 24.8 |
| Total per visit | 100 | 325.6 | 436.4 | 500.1 | 530.1 | 1225.7 | 447.4 | 93.8 |
| CPU time | 100 | 70.0 | 280.0 | 510.0 | 540.0 | 850.0 | 306.0 | 134.8 |
| CPU / wall | 100 | 19.6 | 63.3 | 102.4 | 109.8 | 123.7 | 67.1 | 23.4 |
| Peak RSS | 100 | 74.8 | 84.5 | 90.5 | 94.4 | 95.3 | 85.0 | 4.6 |
| Idle RSS | 100 | 23.0 | 81.7 | 87.2 | 91.9 | 92.8 | 81.8 | 7.5 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 5251 | 5251 | 5251 | 5251 | 5251 | 5251 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 355212 | 355212 | 355212 | 355212 | 355212 | 355212 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x3040 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / browserr / cold — 96/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 96 | 139.3 | 171.4 | 193.3 | 200.1 | 416.2 | 177.1 | 34.6 |
| Navigation (load) | 96 | 212.0 | 248.1 | 2361.6 | 2397.9 | 2530.3 | 873.3 | 921.6 |
| Screenshot | 96 | 14.1 | 25.1 | 34.3 | 37.0 | 47.9 | 26.2 | 6.6 |
| Total per visit | 96 | 692.8 | 806.9 | 2876.6 | 2907.5 | 3222.3 | 1402.2 | 923.6 |
| CPU time | 100 | 0.0 | 330.0 | 461.0 | 490.0 | 720.0 | 338.6 | 110.5 |
| CPU / wall | 96 | 10.0 | 36.5 | 55.8 | 59.3 | 62.9 | 34.5 | 16.6 |
| Peak RSS | 96 | 132.3 | 143.9 | 145.7 | 146.1 | 150.2 | 143.7 | 2.5 |
| Idle RSS | 0 | — | — | — | — | — | — | — |
| Requests | 96 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 96 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 96 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 96 | 61306 | 61306 | 61306 | 61306 | 61306 | 61306 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 25/64.

Top errors:
- 4× `browserr daemon did not become ready`

### karl-fail / browserr / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 204.9 | 227.4 | 239.6 | 243.5 | 260.4 | 226.5 | 11.4 |
| Screenshot | 100 | 13.2 | 23.1 | 32.3 | 33.8 | 45.3 | 23.6 | 6.2 |
| Total per visit | 100 | 429.1 | 461.7 | 481.1 | 486.6 | 497.7 | 460.1 | 16.2 |
| CPU time | 100 | 50.0 | 80.0 | 101.0 | 120.0 | 150.0 | 83.3 | 19.3 |
| CPU / wall | 100 | 10.7 | 17.9 | 22.6 | 24.4 | 32.9 | 18.1 | 4.0 |
| Peak RSS | 100 | 136.3 | 230.3 | 332.4 | 367.9 | 401.5 | 238.8 | 65.2 |
| Idle RSS | 100 | 81.8 | 220.7 | 325.2 | 361.3 | 394.8 | 230.3 | 67.2 |
| Requests | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 61306 | 61306 | 61306 | 61306 | 61306 | 61306 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome 25/64.

### karl-fail / kitesurf / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 127.7 | 234.6 | 303.6 | 356.1 | 1288.0 | 246.4 | 130.1 |
| Screenshot | 100 | 93.1 | 178.5 | 239.2 | 279.2 | 887.3 | 188.5 | 89.5 |
| Total per visit | 100 | 451.2 | 664.5 | 812.3 | 932.3 | 2227.6 | 688.3 | 224.8 |
| CPU time | 100 | 190.0 | 540.0 | 833.0 | 1001.5 | 6850.0 | 625.6 | 665.0 |
| CPU / wall | 100 | 42.1 | 80.0 | 99.0 | 119.9 | 307.5 | 84.2 | 29.2 |
| Peak RSS | 100 | 389.3 | 707.3 | 971.2 | 987.8 | 1004.3 | 743.6 | 152.7 |
| Idle RSS | 100 | 389.3 | 703.2 | 958.9 | 983.3 | 1004.3 | 728.8 | 155.7 |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 53786 | 53786 | 53786 | 53786 | 53786 | 53786 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3353 | 3353 | 3353 | 3353 | 3353 | 3353 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 96995 | 96995 | 96995 | 96995 | 96995 | 96995 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x720 · frame consistency 100% · dHash distance to Chrome —/64.


_Repeat runs: pass `--baseline path/to/old/summary.json` to add before/after deltas._

## Methodology

- Cold uses a fresh process. Warm reuses an engine session. Adapter protocols differ in their readiness signals, screenshot scope and instrumentation.
- Archived totals are sums of recorded phases and a configured settle allowance. New records use elapsed startup, visit and shutdown wall time. Compare within the same timing protocol.
- CPU and RSS are sampled process-tree measurements. Short-lived helpers and startup CPU can be missed. RSS includes shared resident pages counted for each process.
- The local fixture uses explicit content checks and a nonblank screenshot. Live render matching checks screenshot, HTTP error status when known, and DOM/text/image counts against Chrome in the same scenario. Same-size screenshots with hashes also require dHash distance ≤28/64. This is a coarse screen for partial output.
- Transfer is an observed Content-Length sum where available, including possible cached responses. It is not wire traffic.
- Live pages vary with network, cache, site content and run order. Ratios describe this dataset. See the project README for interpretation.

## Files

- `raw/<run>__<browser>__<scenario>.jsonl` — one full record per visit.
- `summary.json` / `summary.csv` — aggregates and flat per-visit table.
- `screenshots/` — sample visits (1, middle, last).
- `environment.json` — host, versions, settings, schedule and diagnostic trace paths.
- `logs/` — browser server stderr.
- `traces/` — optional Playwright trace archives from separate diagnostic visits.
