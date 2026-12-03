# Agent browser benchmark

Generated 2026-12-03T14:39:24.951Z.

## Parallel throughput on a small memory budget

**Obscura** had the highest measured attempt rates within the browser RAM budgets below. Throughput counts all finished attempts, including errors and render failures. The failed-check count includes both.

| Browser RAM budget (MiB) | Browser | Warm sessions | Attempts/min | Failed checks | Peak RSS (MiB) | Average CPU cores |
| --: | :-- | --: | --: | --: | --: | --: |
| 512 | Obscura | 4 | 456 | 0/16 | 286 | 0.7 |
| 1024 | Obscura | 8 | 734 | 0/32 | 572 | 1.1 |

At the same 8 sessions, Chrome recorded 285 attempts/min and used 5173 MiB peak RSS. The highest rate across the isolated ramp was **833 attempts/min** for Browserr at 32 sessions and 2951 MiB peak RSS.

Rates are extrapolated from short, warm `karl.fail` batches on this Mac with four measured visits per session. The original ramp required verified warmups and stopped increasing concurrency at its first missed render, latency, or memory target. Sustained throughput across varied CT hostnames and other machines remains unmeasured. [Recorded isolated ramp](CONCURRENCY.md) · [Kitesurf shared-server results](CONCURRENCY-KITESURF.md).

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

## Environment

| Item | Value |
| :-- | :-- |
| Host | Apple M4 · 10 cores · 16 GB · Mac16,13 |
| OS | Darwin 27.2.0 arm64 |
| Node / Playwright | v26.14.0 / 1.65.2 |
| Workload | Live pages |
| Fixture SHA-256 | — |
| Dataset status | complete |
| Execution order | rotating-rounds · 5 rounds · seed verified-2026-12-03 |
| Warm-up visits per warm block | — |
| Process sample traces | Disabled |
| Timing protocol | wall-v2 |
| Collected | 2026-12-03T10:35:30.997Z |
| Power | Now drawing from 'AC Power' &#124;  -InternalBattery-0 (id=23199843)	80%; AC attached; not charging present: true |
| Low power mode | 0 |
| Sampling | process-tree ps every 100 ms |
| Latency probe | before p50 52.6 ms · after p50 31.6 ms |
| Command | `node bench/run.mjs --live --seed verified-2026-12-03 --references <reference-dir> --out <output>` |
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
| kitesurf | 1c9fd88 | 835 MB |
## Browser comparison · karl-fail

Compares completed screenshot operations regardless of render verification.
A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.

### Cold visits

| Browser | Recorded | OK | Validated | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 100/100 | 100/100 | 100/100 | 71 | 139 | 924 | 895 | 671 | Measured |
| firefox | 100/100 | 100/100 | 100/100 | 119 | 247 | 1538 | 2100 | 1041 | Measured |
| webkit | 100/100 | 100/100 | 100/100 | 96 | 153 | 933 | 220 | 124 | Measured |
| moli | 100/100 | 100/100 | 0/100 | 75 | 123 | 10660 | 200 | 85 | Measured |
| obscura | 100/100 | 100/100 | 100/100 | 109 | 155 | 515 | 100 | 66 | Measured |
| oxi | 100/100 | 100/100 | 0/100 | 125 | 283 | 10632 | 300 | 74 | Measured |
| browserr | 100/100 | 99/100 | 99/100 | 220 | 2208 | 993 | 210 | 145 | Measured |
| kitesurf | — | — | — | — | — | — | — | — | Unsupported scenario |

**Visit total p50** · lower is better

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

**Navigation p50** · lower is better

```text
  Browser   0                   220.3  p50 ms    n  vs chrome
            +------+-----+-----+-----+
> chrome    |########................|  70.85  100  1.00x
  moli      |########................|   74.6  100  1.05x
  webkit    |##########..............|     96  100  1.35x
  obscura   |############............|  108.6  100  1.53x
  firefox   |#############...........| 119.05  100  1.68x
  oxi       |##############..........|  124.8  100  1.76x
  browserr  |########################|  220.3   99  3.11x
```

**Sampled CPU p50** · lower is better

```text
  Browser   0                    2100  p50 ms    n  vs chrome
            +------+-----+-----+-----+
> obscura   |#.......................|    100  100  0.11x
  moli      |##......................|    200  100  0.22x
  browserr  |##......................|    210   99  0.23x
  webkit    |###.....................|    220  100  0.25x
  oxi       |###.....................|    300  100  0.34x
  chrome    |##########..............|    895  100  1.00x
  firefox   |########################|   2100  100  2.35x
```

**Peak RSS p50** · lower is better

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

### Warm visits

| Browser | Recorded | OK | Validated | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 100/100 | 100/100 | 100/100 | 56 | 90 | 411 | 310 | 684 | Measured |
| firefox | 100/100 | 100/100 | 100/100 | 56 | 118 | 451 | 360 | 1155 | Measured |
| webkit | 100/100 | 100/100 | 100/100 | 71 | 168 | 471 | 25 | 122 | Measured |
| moli | 100/100 | 100/100 | 0/100 | 37 | 77 | 10476 | 110 | 86 | Measured |
| obscura | 100/100 | 100/100 | 100/100 | 58 | 117 | 337 | 50 | 74 | Measured |
| oxi | 100/100 | 100/100 | 0/100 | 81 | 133 | 10490 | 695 | 77 | Measured |
| browserr | 100/100 | 100/100 | 100/100 | 225 | 241 | 699 | 70 | 215 | Measured |
| kitesurf | 100/100 | 100/100 | 100/100 | 134 | 232 | 647 | 220 | 638 | Measured |

**Visit total p50** · lower is better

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

**Navigation p50** · lower is better

```text
  Browser   0                   225.1  p50 ms    n  vs chrome
            +------+-----+-----+-----+
> moli      |####....................|   36.7  100  0.65x
  firefox   |######..................|  56.05  100  1.00x
  chrome    |######..................|   56.3  100  1.00x
  obscura   |######..................|  58.15  100  1.03x
  webkit    |########................|  70.55  100  1.25x
  oxi       |#########...............|  81.35  100  1.44x
  kitesurf  |##############..........|  134.3  100  2.39x
  browserr  |########################|  225.1  100  4.00x
```

**Sampled CPU p50** · lower is better

```text
  Browser   0                     695  p50 ms    n  vs chrome
            +------+-----+-----+-----+
> webkit    |#.......................|     25  100  0.08x
  obscura   |##......................|     50  100  0.16x
  browserr  |##......................|     70  100  0.23x
  moli      |####....................|    110  100  0.35x
  kitesurf  |########................|    220  100  0.71x
  chrome    |###########.............|    310  100  1.00x
  firefox   |############............|    360  100  1.16x
  oxi       |########################|    695  100  2.24x
```

**Peak RSS p50** · lower is better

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

## Browser comparison · deutsche-rentenversicherung

Compares completed screenshot operations regardless of render verification.
A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.

### Cold visits

| Browser | Recorded | OK | Validated | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 25/25 | 25/25 | 25/25 | 267 | 377 | 1259 | 1370 | 757 | Measured |
| firefox | 25/25 | 25/25 | 25/25 | 654 | 1166 | 2756 | 4580 | 1147 | Measured |
| webkit | 25/25 | 25/25 | 25/25 | 426 | 634 | 1137 | 240 | 133 | Measured |
| moli | 25/25 | 25/25 | 0/25 | 448 | 759 | 10929 | 700 | 212 | Measured |
| obscura | 25/25 | 25/25 | 0/25 | 876 | 1400 | 4327 | 3060 | 155 | Measured |
| oxi | 25/25 | 25/25 | 0/25 | 782 | 1289 | 11484 | 660 | 232 | Measured |
| browserr | 25/25 | 25/25 | 0/25 | 686 | 2821 | 1483 | 610 | 303 | Measured |
| kitesurf | — | — | — | — | — | — | — | — | Unsupported scenario |

**Visit total p50** · lower is better

```text
  Browser   0                 11484.2   p50 ms   n  vs chrome
            +------+-----+-----+-----+
> webkit    |##......................|  1136.6  25  0.90x
  chrome    |###.....................|  1258.7  25  1.00x
  browserr  |###.....................|  1482.5  25  1.18x
  firefox   |######..................|  2755.5  25  2.19x
  obscura   |#########...............|  4326.5  25  3.44x
  moli      |#######################.|   10929  25  8.68x
  oxi       |########################| 11484.2  25  9.12x
```

**Navigation p50** · lower is better

```text
  Browser   0                   876.4  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> chrome    |#######.................|  266.5  25  1.00x
  webkit    |############............|  425.5  25  1.60x
  moli      |############............|  447.9  25  1.68x
  firefox   |##################......|  654.4  25  2.46x
  browserr  |###################.....|    686  25  2.57x
  oxi       |#####################...|  782.1  25  2.93x
  obscura   |########################|  876.4  25  3.29x
```

**Sampled CPU p50** · lower is better

```text
  Browser   0                    4580  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> webkit    |#.......................|    240  25  0.18x
  browserr  |###.....................|    610  25  0.45x
  oxi       |###.....................|    660  25  0.48x
  moli      |####....................|    700  25  0.51x
  chrome    |#######.................|   1370  25  1.00x
  obscura   |################........|   3060  25  2.23x
  firefox   |########################|   4580  25  3.34x
```

**Peak RSS p50** · lower is better

```text
  Browser   0                    1147  p50 MiB   n  vs chrome
            +------+-----+-----+-----+
> webkit    |###.....................|   132.9  25  0.18x
  obscura   |###.....................|   155.2  25  0.20x
  moli      |####....................|   211.5  25  0.28x
  oxi       |#####...................|   231.8  25  0.31x
  browserr  |######..................|   302.7  25  0.40x
  chrome    |################........|   757.2  25  1.00x
  firefox   |########################|    1147  25  1.51x
```

### Warm visits

| Browser | Recorded | OK | Validated | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 25/25 | 25/25 | 25/25 | 98 | 333 | 669 | 530 | 758 | Measured |
| firefox | 25/25 | 25/25 | 25/25 | 138 | 441 | 567 | 710 | 1188 | Measured |
| webkit | 25/25 | 25/25 | 25/25 | 372 | 595 | 800 | 40 | 130 | Measured |
| moli | 25/25 | 25/25 | 0/25 | 462 | 550 | 10806 | 660 | 245 | Measured |
| obscura | 25/25 | 25/25 | 0/25 | 813 | 1397 | 4039 | 3230 | 165 | Measured |
| oxi | 25/25 | 25/25 | 0/25 | 863 | 1322 | 11423 | 700 | 248 | Measured |
| browserr | 25/25 | 25/25 | 0/25 | 436 | 891 | 918 | 480 | 494 | Measured |
| kitesurf | 25/25 | 25/25 | 0/25 | 638 | 1012 | 11149 | 1640 | 773 | Measured |

**Visit total p50** · lower is better

```text
  Browser   0                 11423.3   p50 ms   n  vs chrome
            +------+-----+-----+-----+
> firefox   |#.......................|   566.9  25  0.85x
  chrome    |#.......................|   668.6  25  1.00x
  webkit    |##......................|   799.5  25  1.20x
  browserr  |##......................|   918.4  25  1.37x
  obscura   |########................|  4038.5  25  6.04x
  moli      |#######################.| 10806.1  25  16.16x
  kitesurf  |#######################.| 11149.3  25  16.68x
  oxi       |########################| 11423.3  25  17.09x
```

**Navigation p50** · lower is better

```text
  Browser   0                     863  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> chrome    |###.....................|   97.6  25  1.00x
  firefox   |####....................|  137.7  25  1.41x
  webkit    |##########..............|  371.6  25  3.81x
  browserr  |############............|  436.1  25  4.47x
  moli      |#############...........|  462.4  25  4.74x
  kitesurf  |##################......|  637.9  25  6.54x
  obscura   |#######################.|  813.1  25  8.33x
  oxi       |########################|    863  25  8.84x
```

**Sampled CPU p50** · lower is better

```text
  Browser   0                    3230  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> webkit    |#.......................|     40  25  0.08x
  browserr  |####....................|    480  25  0.91x
  chrome    |####....................|    530  25  1.00x
  moli      |#####...................|    660  25  1.25x
  oxi       |#####...................|    700  25  1.32x
  firefox   |#####...................|    710  25  1.34x
  kitesurf  |############............|   1640  25  3.09x
  obscura   |########################|   3230  25  6.09x
```

**Peak RSS p50** · lower is better

```text
  Browser   0                  1187.6  p50 MiB   n  vs chrome
            +------+-----+-----+-----+
> webkit    |###.....................|   130.2  25  0.17x
  obscura   |###.....................|     165  25  0.22x
  moli      |#####...................|   244.9  25  0.32x
  oxi       |#####...................|   248.4  25  0.33x
  browserr  |##########..............|     494  25  0.65x
  chrome    |###############.........|   757.8  25  1.00x
  kitesurf  |################........|   772.8  25  1.02x
  firefox   |########################|  1187.6  25  1.57x
```

## Browser comparison · google-de

Compares completed screenshot operations regardless of render verification.
A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.

### Cold visits

| Browser | Recorded | OK | Validated | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 25/25 | 25/25 | 25/25 | 355 | 468 | 1212 | 1240 | 739 | Measured |
| firefox | 25/25 | 25/25 | 24/25 | 494 | 739 | 1987 | 2820 | 1154 | Measured |
| webkit | 25/25 | 25/25 | 25/25 | 477 | 721 | 1492 | 260 | 131 | Measured |
| moli | 25/25 | 25/25 | 0/25 | 506 | 872 | 11120 | 660 | 155 | Measured |
| obscura | 25/25 | 25/25 | 23/25 | 677 | 836 | 1341 | 680 | 128 | Measured |
| oxi | 25/25 | 25/25 | 0/25 | 1283 | 1936 | 11735 | 990 | 246 | Measured |
| browserr | 25/25 | 25/25 | 24/25 | 657 | 2694 | 1659 | 580 | 238 | Measured |
| kitesurf | — | — | — | — | — | — | — | — | Unsupported scenario |

**Visit total p50** · lower is better

```text
  Browser   0                 11734.8   p50 ms   n  vs chrome
            +------+-----+-----+-----+
> chrome    |##......................|  1212.4  25  1.00x
  obscura   |###.....................|  1340.9  25  1.11x
  webkit    |###.....................|  1492.3  25  1.23x
  browserr  |###.....................|  1659.4  25  1.37x
  firefox   |####....................|  1987.1  25  1.64x
  moli      |#######################.| 11119.6  25  9.17x
  oxi       |########################| 11734.8  25  9.68x
```

**Navigation p50** · lower is better

```text
  Browser   0                  1283.4  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> chrome    |#######.................|  355.3  25  1.00x
  webkit    |#########...............|  477.3  25  1.34x
  firefox   |#########...............|  493.8  25  1.39x
  moli      |#########...............|  505.8  25  1.42x
  browserr  |############............|  656.7  25  1.85x
  obscura   |#############...........|  677.3  25  1.91x
  oxi       |########################| 1283.4  25  3.61x
```

**Sampled CPU p50** · lower is better

```text
  Browser   0                    2820  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> webkit    |##......................|    260  25  0.21x
  browserr  |#####...................|    580  25  0.47x
  moli      |######..................|    660  25  0.53x
  obscura   |######..................|    680  25  0.55x
  oxi       |########................|    990  25  0.80x
  chrome    |###########.............|   1240  25  1.00x
  firefox   |########################|   2820  25  2.27x
```

**Peak RSS p50** · lower is better

```text
  Browser   0                  1154.4  p50 MiB   n  vs chrome
            +------+-----+-----+-----+
> obscura   |###.....................|   128.4  25  0.17x
  webkit    |###.....................|   131.1  25  0.18x
  moli      |###.....................|   155.1  25  0.21x
  browserr  |#####...................|   238.3  25  0.32x
  oxi       |#####...................|   245.8  25  0.33x
  chrome    |###############.........|   739.1  25  1.00x
  firefox   |########################|  1154.4  25  1.56x
```

### Warm visits

| Browser | Recorded | OK | Validated | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 25/25 | 25/25 | 25/25 | 261 | 403 | 591 | 580 | 738 | Measured |
| firefox | 25/25 | 25/25 | 25/25 | 354 | 649 | 773 | 850 | 1145 | Measured |
| webkit | 25/25 | 25/25 | 25/25 | 280 | 486 | 722 | 50 | 130 | Measured |
| moli | 25/25 | 25/25 | 20/25 | 458 | 608 | 758 | 420 | 173 | Measured |
| obscura | 25/25 | 25/25 | 25/25 | 285 | 826 | 660 | 460 | 133 | Measured |
| oxi | 25/25 | 25/25 | 0/25 | 1020 | 1509 | 11415 | 1090 | 249 | Measured |
| browserr | 25/25 | 25/25 | 25/25 | 473 | 674 | 960 | 400 | 357 | Measured |
| kitesurf | 25/25 | 25/25 | 25/25 | 746 | 1025 | 1087 | 860 | 878 | Measured |

**Visit total p50** · lower is better

```text
  Browser   0                 11414.5   p50 ms   n  vs chrome
            +------+-----+-----+-----+
> chrome    |#.......................|     591  25  1.00x
  obscura   |#.......................|   659.6  25  1.12x
  webkit    |##......................|     722  25  1.22x
  moli      |##......................|   757.5  25  1.28x
  firefox   |##......................|   772.6  25  1.31x
  browserr  |##......................|   959.6  25  1.62x
  kitesurf  |##......................|    1087  25  1.84x
  oxi       |########################| 11414.5  25  19.31x
```

**Navigation p50** · lower is better

```text
  Browser   0                  1020.2  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> chrome    |######..................|  261.3  25  1.00x
  webkit    |#######.................|  279.7  25  1.07x
  obscura   |#######.................|  284.8  25  1.09x
  firefox   |########................|  353.9  25  1.35x
  moli      |###########.............|  458.4  25  1.75x
  browserr  |###########.............|  472.8  25  1.81x
  kitesurf  |##################......|  746.2  25  2.86x
  oxi       |########################| 1020.2  25  3.90x
```

**Sampled CPU p50** · lower is better

```text
  Browser   0                    1090  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> webkit    |#.......................|     50  25  0.09x
  browserr  |#########...............|    400  25  0.69x
  moli      |#########...............|    420  25  0.72x
  obscura   |##########..............|    460  25  0.79x
  chrome    |#############...........|    580  25  1.00x
  firefox   |###################.....|    850  25  1.47x
  kitesurf  |###################.....|    860  25  1.48x
  oxi       |########################|   1090  25  1.88x
```

**Peak RSS p50** · lower is better

```text
  Browser   0                  1145.3  p50 MiB   n  vs chrome
            +------+-----+-----+-----+
> webkit    |###.....................|   129.9  25  0.18x
  obscura   |###.....................|   132.7  25  0.18x
  moli      |####....................|   172.6  25  0.23x
  oxi       |#####...................|     249  25  0.34x
  browserr  |#######.................|   356.9  25  0.48x
  chrome    |###############.........|   737.9  25  1.00x
  kitesurf  |##################......|   877.7  25  1.19x
  firefox   |########################|  1145.3  25  1.55x
```

## Browser comparison · rockstar-vi

Compares completed screenshot operations regardless of render verification.
A dash marks an unavailable or ineligible measurement. Navigation p95 requires at least 20 measurements.

### Cold visits

| Browser | Recorded | OK | Validated | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 25/25 | 25/25 | 25/25 | 200 | 282 | 7915 | 6680 | 2055 | Measured |
| firefox | 25/25 | 25/25 | 25/25 | 377 | 473 | 6162 | 5360 | 1474 | Measured |
| webkit | 25/25 | 25/25 | 12/25 | 444 | 675 | 11253 | 700 | 132 | Measured |
| moli | 25/25 | 25/25 | 0/25 | 1071 | 1329 | 11718 | 2390 | 292 | Measured |
| obscura | 25/25 | 25/25 | 0/25 | 1402 | 1862 | 5894 | 2190 | 260 | Measured |
| oxi | 25/25 | 25/25 | 0/25 | 2358 | 2645 | 13120 | 1310 | 243 | Measured |
| browserr | 25/25 | 24/25 | 0/25 | 1503 | 4027 | 12449 | 6610 | 845 | Measured |
| kitesurf | — | — | — | — | — | — | — | — | Unsupported scenario |

**Visit total p50** · lower is better

```text
  Browser   0                 13119.8    p50 ms   n  vs chrome
            +------+-----+-----+-----+
> obscura   |###########.............|   5893.5  25  0.74x
  firefox   |###########.............|   6162.1  25  0.78x
  chrome    |##############..........|   7915.4  25  1.00x
  webkit    |#####################...|  11253.1  25  1.42x
  moli      |#####################...|  11717.8  25  1.48x
  browserr  |#######################.| 12449.15  24  1.57x
  oxi       |########################|  13119.8  25  1.66x
```

**Navigation p50** · lower is better

```text
  Browser   0                  2358.2   p50 ms   n  vs chrome
            +------+-----+-----+-----+
> chrome    |##......................|   200.4  25  1.00x
  firefox   |####....................|   376.9  25  1.88x
  webkit    |#####...................|   444.1  25  2.22x
  moli      |###########.............|  1070.9  25  5.34x
  obscura   |##############..........|  1401.6  25  6.99x
  browserr  |###############.........| 1502.55  24  7.50x
  oxi       |########################|  2358.2  25  11.77x
```

**Sampled CPU p50** · lower is better

```text
  Browser   0                    6680  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> webkit    |###.....................|    700  25  0.10x
  oxi       |#####...................|   1310  25  0.20x
  obscura   |########................|   2190  25  0.33x
  moli      |#########...............|   2390  25  0.36x
  firefox   |###################.....|   5360  25  0.80x
  browserr  |########################|   6610  24  0.99x
  chrome    |########################|   6680  25  1.00x
```

**Peak RSS p50** · lower is better

```text
  Browser   0                    2055  p50 MiB   n  vs chrome
            +------+-----+-----+-----+
> webkit    |##......................|   131.8  25  0.06x
  oxi       |###.....................|   243.3  25  0.12x
  obscura   |###.....................|   259.9  25  0.13x
  moli      |###.....................|   291.5  25  0.14x
  browserr  |##########..............|     845  24  0.41x
  firefox   |#################.......|  1473.5  25  0.72x
  chrome    |########################|    2055  25  1.00x
```

### Warm visits

| Browser | Recorded | OK | Validated | Nav p50 (ms) | Nav p95 (ms) | Total p50 (ms) | CPU p50 (ms) | RSS p50 (MiB) | Comparison |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | :-- |
| chrome | 25/25 | 25/25 | 25/25 | 241 | 548 | 7649 | 7210 | 1951 | Measured |
| firefox | 25/25 | 25/25 | 5/25 | 25 | 517 | 10523 | 480 | 1094 | Measured |
| webkit | 25/25 | 25/25 | 2/25 | 20 | 567 | 10535 | 60 | 133 | Measured |
| moli | 25/25 | 25/25 | 0/25 | 1050 | 2468 | 11550 | 2290 | 316 | Measured |
| obscura | 25/25 | 25/25 | 0/25 | 16 | 1418 | 10375 | 40 | 227 | Measured |
| oxi | 25/25 | 25/25 | 0/25 | 2458 | 7983 | 13166 | 1340 | 285 | Measured |
| browserr | 25/25 | 25/25 | 0/25 | 633 | 1879 | 11190 | 3340 | 759 | Measured |
| kitesurf | 25/25 | 25/25 | 0/25 | 1589 | 2079 | 12023 | 4020 | 868 | Measured |

**Visit total p50** · lower is better

```text
  Browser   0                 13165.5   p50 ms   n  vs chrome
            +------+-----+-----+-----+
> chrome    |##############..........|  7648.8  25  1.00x
  obscura   |###################.....| 10375.2  25  1.36x
  firefox   |###################.....| 10522.8  25  1.38x
  webkit    |###################.....| 10534.5  25  1.38x
  browserr  |####################....| 11189.8  25  1.46x
  moli      |#####################...| 11549.7  25  1.51x
  kitesurf  |######################..| 12022.9  25  1.57x
  oxi       |########################| 13165.5  25  1.72x
```

**Navigation p50** · lower is better

```text
  Browser   0                  2457.9  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> obscura   |#.......................|   16.3  25  0.07x
  webkit    |#.......................|   20.2  25  0.08x
  firefox   |#.......................|   25.1  25  0.10x
  chrome    |##......................|  240.9  25  1.00x
  browserr  |######..................|  633.3  25  2.63x
  moli      |##########..............| 1049.7  25  4.36x
  kitesurf  |################........| 1588.6  25  6.59x
  oxi       |########################| 2457.9  25  10.20x
```

**Sampled CPU p50** · lower is better

```text
  Browser   0                    7210  p50 ms   n  vs chrome
            +------+-----+-----+-----+
> obscura   |#.......................|     40  25  0.01x
  webkit    |#.......................|     60  25  0.01x
  firefox   |##......................|    480  25  0.07x
  oxi       |####....................|   1340  25  0.19x
  moli      |########................|   2290  25  0.32x
  browserr  |###########.............|   3340  25  0.46x
  kitesurf  |#############...........|   4020  25  0.56x
  chrome    |########################|   7210  25  1.00x
```

**Peak RSS p50** · lower is better

```text
  Browser   0                  1951.2  p50 MiB   n  vs chrome
            +------+-----+-----+-----+
> webkit    |##......................|   133.1  25  0.07x
  obscura   |###.....................|   227.3  25  0.12x
  oxi       |####....................|   284.9  25  0.15x
  moli      |####....................|   315.6  25  0.16x
  browserr  |#########...............|   759.3  25  0.39x
  kitesurf  |###########.............|   868.4  25  0.45x
  firefox   |#############...........|  1094.1  25  0.56x
  chrome    |########################|  1951.2  25  1.00x
```

## Recorded visits · deutsche-rentenversicherung — https://www.deutsche-rentenversicherung.de/

### Cold (fresh process per visit)

| Browser | OK | Startup p50 | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 25/25 | 367 ms | 267 ms | 377 ms | 1259 ms | 1370 ms | 757 MiB | 77 ms | 76 | 3.54 MB | 100% |
| firefox | 25/25 | 874 ms | 654 ms | 1166 ms | 2756 ms | 4580 ms | 1147 MiB | 64 ms | 77 | 3.55 MB | 100% |
| webkit | 25/25 | 214 ms | 426 ms | 634 ms | 1137 ms | 240 ms | 133 MiB | 62 ms | 79 | 3.54 MB | 100% |
| moli | 25/25 | 116 ms | 448 ms | 759 ms | 10929 ms | 700 ms | 212 MiB | 52 ms | 84 | 3.92 MB | 100% |
| obscura | 25/25 | 110 ms | 876 ms | 1400 ms | 4327 ms | 3060 ms | 155 MiB | 209 ms | 105 | 4.96 MB | 100% |
| oxi | 25/25 | 14 ms | 782 ms | 1289 ms | 11484 ms | 660 ms | 232 MiB | 97 ms | — | — | 100% |
| browserr | 25/25 | 156 ms | 686 ms | 2821 ms | 1483 ms | 610 ms | 303 MiB | 42 ms | 8 | — | 100% |
### Warm (one session per block)

| Browser | OK | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 25/25 | 98 ms | 333 ms | 669 ms | 530 ms | 758 MiB | 56 ms | 76 | 3.54 MB | 100% |
| firefox | 25/25 | 138 ms | 441 ms | 567 ms | 710 ms | 1188 MiB | 39 ms | 77 | 3.55 MB | 100% |
| webkit | 25/25 | 372 ms | 595 ms | 800 ms | 40 ms | 130 MiB | 59 ms | 79 | 3.54 MB | 100% |
| moli | 25/25 | 462 ms | 550 ms | 10806 ms | 660 ms | 245 MiB | 53 ms | 84 | 3.92 MB | 100% |
| obscura | 25/25 | 813 ms | 1397 ms | 4039 ms | 3230 ms | 165 MiB | 223 ms | 105 | 4.96 MB | 100% |
| oxi | 25/25 | 863 ms | 1322 ms | 11423 ms | 700 ms | 248 MiB | 94 ms | — | — | 100% |
| browserr | 25/25 | 436 ms | 891 ms | 918 ms | 480 ms | 494 MiB | 44 ms | 8 | — | 100% |
| kitesurf | 25/25 | 638 ms | 1012 ms | 11149 ms | 1640 ms | 773 MiB | 96 ms | 70 | 3.53 MB | 100% |

## Recorded visits · google-de — https://www.google.de/

### Cold (fresh process per visit)

| Browser | OK | Startup p50 | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 25/25 | 228 ms | 355 ms | 468 ms | 1212 ms | 1240 ms | 739 MiB | 42 ms | 39 | 1.11 MB | 100% |
| firefox | 25/25 | 531 ms | 494 ms | 739 ms | 1987 ms | 2820 ms | 1154 MiB | 32 ms | 43 | 1.24 MB | 100% |
| webkit | 25/25 | 258 ms | 477 ms | 721 ms | 1492 ms | 260 ms | 131 MiB | 29 ms | 44 | 1.19 MB | 100% |
| moli | 25/25 | 116 ms | 506 ms | 872 ms | 11120 ms | 660 ms | 155 MiB | 47 ms | 54 | 2.22 MB | 100% |
| obscura | 25/25 | 110 ms | 677 ms | 836 ms | 1341 ms | 680 ms | 128 MiB | 45 ms | 30 | 1.05 MB | 100% |
| oxi | 25/25 | 15 ms | 1283 ms | 1936 ms | 11735 ms | 990 ms | 246 MiB | 7 ms | — | — | 100% |
| browserr | 25/25 | 162 ms | 657 ms | 2694 ms | 1659 ms | 580 ms | 238 MiB | 29 ms | 59 | — | 100% |
### Warm (one session per block)

| Browser | OK | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 25/25 | 261 ms | 403 ms | 591 ms | 580 ms | 738 MiB | 46 ms | 31 | 1.09 MB | 100% |
| firefox | 25/25 | 354 ms | 649 ms | 773 ms | 850 ms | 1145 MiB | 29 ms | 38 | 1.26 MB | 100% |
| webkit | 25/25 | 280 ms | 486 ms | 722 ms | 50 ms | 130 MiB | 24 ms | 36 | 1.21 MB | 100% |
| moli | 25/25 | 458 ms | 608 ms | 758 ms | 420 ms | 173 MiB | 43 ms | 47 | 2.21 MB | 100% |
| obscura | 25/25 | 285 ms | 826 ms | 660 ms | 460 ms | 133 MiB | 47 ms | 24 | 1.08 MB | 100% |
| oxi | 25/25 | 1020 ms | 1509 ms | 11415 ms | 1090 ms | 249 MiB | 7 ms | — | — | 100% |
| browserr | 25/25 | 473 ms | 674 ms | 960 ms | 400 ms | 357 MiB | 30 ms | 59 | — | 100% |
| kitesurf | 25/25 | 746 ms | 1025 ms | 1087 ms | 860 ms | 878 MiB | 61 ms | 25 | 1.21 MB | 100% |

## Recorded visits · karl-fail — https://karl.fail/

### Cold (fresh process per visit)

| Browser | OK | Startup p50 | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 100/100 | 241 ms | 71 ms | 139 ms | 924 ms | 895 ms | 671 MiB | 42 ms | 9 | 37.9 KB | 100% |
| firefox | 100/100 | 507 ms | 119 ms | 247 ms | 1538 ms | 2100 ms | 1041 MiB | 38 ms | 5 | 20.0 KB | 100% |
| webkit | 100/100 | 223 ms | 96 ms | 153 ms | 933 ms | 220 ms | 124 MiB | 21 ms | 6 | 25.9 KB | 100% |
| moli | 100/100 | 117 ms | 75 ms | 123 ms | 10660 ms | 200 ms | 85 MiB | 41 ms | 7 | — | 100% |
| obscura | 100/100 | 110 ms | 109 ms | 155 ms | 515 ms | 100 ms | 66 MiB | 32 ms | 9 | 52.5 KB | 100% |
| oxi | 100/100 | 15 ms | 125 ms | 283 ms | 10632 ms | 300 ms | 74 MiB | 55 ms | — | — | 100% |
| browserr | 99/100 | 159 ms | 220 ms | 2208 ms | 993 ms | 210 ms | 145 MiB | 21 ms | 0 | — | 100% |
### Warm (one session per block)

| Browser | OK | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 100/100 | 56 ms | 90 ms | 411 ms | 310 ms | 684 MiB | 52 ms | 9 | 37.9 KB | 100% |
| firefox | 100/100 | 56 ms | 118 ms | 451 ms | 360 ms | 1155 MiB | 32 ms | 5 | 20.0 KB | 100% |
| webkit | 100/100 | 71 ms | 168 ms | 471 ms | 25 ms | 122 MiB | 19 ms | 6 | 25.9 KB | 100% |
| moli | 100/100 | 37 ms | 77 ms | 10476 ms | 110 ms | 86 MiB | 29 ms | 7 | — | 100% |
| obscura | 100/100 | 58 ms | 117 ms | 337 ms | 50 ms | 74 MiB | 32 ms | 9 | 52.5 KB | 100% |
| oxi | 100/100 | 81 ms | 133 ms | 10490 ms | 695 ms | 77 MiB | 53 ms | — | — | 100% |
| browserr | 100/100 | 225 ms | 241 ms | 699 ms | 70 ms | 215 MiB | 22 ms | 0 | — | 100% |
| kitesurf | 100/100 | 134 ms | 232 ms | 647 ms | 220 ms | 638 MiB | 54 ms | 9 | 52.5 KB | 100% |

## Recorded visits · rockstar-vi — https://www.rockstargames.com/VI

### Cold (fresh process per visit)

| Browser | OK | Startup p50 | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 25/25 | 254 ms | 200 ms | 282 ms | 7915 ms | 6680 ms | 2055 MiB | 148 ms | 156 | 13.79 MB | 100% |
| firefox | 25/25 | 596 ms | 377 ms | 473 ms | 6162 ms | 5360 ms | 1474 MiB | 65 ms | 158 | 3.21 MB | 100% |
| webkit | 25/25 | 228 ms | 444 ms | 675 ms | 11253 ms | 700 ms | 132 MiB | 86 ms | 159 | 3.21 MB | 100% |
| moli | 25/25 | 116 ms | 1071 ms | 1329 ms | 11718 ms | 2390 ms | 292 MiB | 72 ms | 183 | 30.25 MB | 100% |
| obscura | 25/25 | 110 ms | 1402 ms | 1862 ms | 5894 ms | 2190 ms | 260 MiB | 372 ms | 187 | 30.86 MB | 100% |
| oxi | 25/25 | 15 ms | 2358 ms | 2645 ms | 13120 ms | 1310 ms | 243 MiB | 139 ms | — | — | 100% |
| browserr | 24/25 | 169 ms | 1503 ms | 4027 ms | 12449 ms | 6610 ms | 845 MiB | 40 ms | 2 | — | 100% |
### Warm (one session per block)

| Browser | OK | Nav p50 | Nav p95 | Total p50 | CPU p50 | Peak RSS p50 | Screenshot p50 | Requests | Content-Length | DOM + text |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| chrome | 25/25 | 241 ms | 548 ms | 7649 ms | 7210 ms | 1951 MiB | 154 ms | 154 | 3.32 MB | 100% |
| firefox | 25/25 | 25 ms | 517 ms | 10523 ms | 480 ms | 1094 MiB | 24 ms | 1 | 382 B | 100% |
| webkit | 25/25 | 20 ms | 567 ms | 10535 ms | 60 ms | 133 MiB | 17 ms | 1 | 382 B | 100% |
| moli | 25/25 | 1050 ms | 2468 ms | 11550 ms | 2290 ms | 316 MiB | 62 ms | 180 | 30.36 MB | 100% |
| obscura | 25/25 | 16 ms | 1418 ms | 10375 ms | 40 ms | 227 MiB | 19 ms | 1 | 382 B | 100% |
| oxi | 25/25 | 2458 ms | 7983 ms | 13166 ms | 1340 ms | 285 MiB | 127 ms | — | — | 100% |
| browserr | 25/25 | 633 ms | 1879 ms | 11190 ms | 3340 ms | 759 MiB | 40 ms | 0 | — | 100% |
| kitesurf | 25/25 | 1589 ms | 2079 ms | 12023 ms | 4020 ms | 868 MiB | 97 ms | 154 | 4.00 MB | 100% |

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

### deutsche-rentenversicherung / chrome / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 222.6 | 367.3 | 657.3 | 1177.2 | 1369.6 | 445.2 | 299.2 |
| Navigation (load) | 25 | 195.8 | 266.5 | 364.8 | 376.9 | 393.4 | 284.6 | 56.3 |
| Screenshot | 25 | 48.0 | 77.3 | 92.7 | 105.3 | 128.6 | 78.1 | 17.3 |
| Total per visit | 25 | 895.4 | 1258.7 | 1882.5 | 2597.3 | 2916.4 | 1381.6 | 532.5 |
| CPU time | 25 | 1110.0 | 1370.0 | 2694.0 | 2806.0 | 3360.0 | 1726.4 | 635.5 |
| CPU / wall | 25 | 77.6 | 129.0 | 148.9 | 152.3 | 157.4 | 126.8 | 20.1 |
| Peak RSS | 25 | 698.3 | 757.2 | 766.8 | 768.8 | 771.3 | 753.9 | 15.2 |
| Idle RSS | 25 | 267.3 | 274.9 | 323.2 | 323.8 | 325.4 | 293.8 | 25.1 |
| Requests | 25 | 76 | 76 | 76 | 76 | 76 | 76 | 0 |
| Observed Content-Length | 25 | 3712415 | 3712798 | 3712798 | 3712798 | 3712798 | 3712645 | 188 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 8906 | 8906 | 8915 | 8915 | 8915 | 8910 | 4 |
| LCP | 25 | 112.0 | 164.0 | 273.6 | 358.4 | 420.0 | 187.5 | 74.3 |
| PNG size | 25 | 412435 | 419563 | 419563 | 419563 | 419563 | 417282 | 3325 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / chrome / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 74.7 | 97.6 | 300.3 | 333.4 | 397.8 | 151.3 | 94.4 |
| Screenshot | 25 | 38.6 | 56.3 | 74.9 | 124.7 | 171.8 | 65.2 | 28.2 |
| Total per visit | 25 | 514.0 | 668.6 | 962.5 | 984.1 | 1203.5 | 743.3 | 157.5 |
| CPU time | 25 | 420.0 | 530.0 | 1100.0 | 1184.0 | 1440.0 | 671.2 | 284.2 |
| CPU / wall | 25 | 64.4 | 76.7 | 116.2 | 129.1 | 160.8 | 88.2 | 24.1 |
| Peak RSS | 25 | 722.6 | 757.8 | 764.1 | 764.8 | 770.3 | 754.9 | 11.8 |
| Idle RSS | 25 | 274.2 | 467.4 | 703.4 | 749.0 | 761.5 | 479.5 | 139.3 |
| Requests | 25 | 76 | 76 | 76 | 76 | 76 | 76 | 0 |
| Observed Content-Length | 25 | 3712415 | 3712798 | 3712798 | 3712798 | 3712798 | 3712645 | 188 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 8906 | 8906 | 8915 | 8915 | 8915 | 8910 | 4 |
| LCP | 25 | 52.0 | 68.0 | 220.8 | 292.8 | 320.0 | 108.6 | 77.6 |
| PNG size | 25 | 419563 | 419563 | 419563 | 419563 | 419563 | 419563 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / firefox / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 452.4 | 873.9 | 1924.9 | 2155.9 | 2732.5 | 1065.0 | 609.2 |
| Navigation (load) | 25 | 335.6 | 654.4 | 1042.3 | 1166.5 | 1190.9 | 644.6 | 262.2 |
| Screenshot | 25 | 37.1 | 63.7 | 112.1 | 158.4 | 184.0 | 72.5 | 39.1 |
| Total per visit | 25 | 1575.9 | 2755.5 | 5217.1 | 5465.9 | 7106.3 | 3220.3 | 1539.6 |
| CPU time | 25 | 2400.0 | 4580.0 | 8004.0 | 8096.0 | 8980.0 | 4946.4 | 2288.3 |
| CPU / wall | 25 | 126.4 | 153.6 | 168.9 | 169.9 | 173.7 | 153.5 | 12.9 |
| Peak RSS | 25 | 1052.5 | 1147.0 | 1151.5 | 1152.0 | 1152.4 | 1127.8 | 34.1 |
| Idle RSS | 25 | 332.2 | 339.6 | 341.8 | 342.0 | 342.5 | 339.3 | 2.5 |
| Requests | 25 | 77 | 77 | 77 | 77 | 77 | 77 | 0 |
| Observed Content-Length | 25 | 3718410 | 3718793 | 3718793 | 3718793 | 3718793 | 3718640 | 188 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 8913 | 8913 | 8922 | 8922 | 8922 | 8917 | 4 |
| LCP | 25 | 152.0 | 291.0 | 591.0 | 813.4 | 979.0 | 354.4 | 209.2 |
| PNG size | 25 | 507634 | 507634 | 507634 | 507634 | 507634 | 507634 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / firefox / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 90.2 | 137.7 | 394.9 | 440.8 | 580.6 | 193.2 | 128.6 |
| Screenshot | 25 | 34.5 | 39.0 | 41.8 | 43.0 | 58.5 | 39.6 | 4.4 |
| Total per visit | 25 | 510.5 | 566.9 | 998.5 | 1069.0 | 1347.3 | 673.0 | 217.4 |
| CPU time | 25 | 550.0 | 710.0 | 1496.0 | 1552.0 | 2230.0 | 868.4 | 416.9 |
| CPU / wall | 25 | 101.2 | 123.8 | 153.6 | 155.4 | 165.5 | 124.5 | 16.9 |
| Peak RSS | 25 | 1117.7 | 1187.6 | 1240.3 | 1251.3 | 1287.8 | 1186.9 | 41.6 |
| Idle RSS | 25 | 620.1 | 906.5 | 1187.3 | 1198.7 | 1205.4 | 934.9 | 204.3 |
| Requests | 25 | 77 | 77 | 77 | 77 | 77 | 77 | 0 |
| Observed Content-Length | 25 | 3718410 | 3718793 | 3718793 | 3718793 | 3718793 | 3718640 | 188 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 8913 | 8913 | 8922 | 8922 | 8922 | 8917 | 4 |
| LCP | 25 | 56.0 | 79.0 | 191.8 | 213.8 | 244.0 | 99.6 | 54.8 |
| PNG size | 25 | 507634 | 507634 | 507634 | 507634 | 507634 | 507634 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / webkit / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 194.3 | 213.5 | 313.0 | 319.4 | 664.2 | 256.5 | 94.2 |
| Navigation (load) | 25 | 393.9 | 425.5 | 623.1 | 633.5 | 679.0 | 477.8 | 91.0 |
| Screenshot | 25 | 59.1 | 62.3 | 76.8 | 80.8 | 91.2 | 66.0 | 8.1 |
| Total per visit | 25 | 1054.2 | 1136.6 | 1537.2 | 1567.4 | 2056.8 | 1253.2 | 244.6 |
| CPU time | 25 | 220.0 | 240.0 | 336.0 | 356.0 | 550.0 | 268.4 | 69.5 |
| CPU / wall | 25 | 17.7 | 21.4 | 22.9 | 23.4 | 26.7 | 21.3 | 1.8 |
| Peak RSS | 25 | 132.5 | 132.9 | 133.3 | 133.4 | 133.6 | 133.0 | 0.3 |
| Idle RSS | 25 | 88.0 | 90.9 | 91.1 | 91.1 | 91.1 | 90.2 | 1.0 |
| Requests | 25 | 79 | 79 | 79 | 79 | 79 | 79 | 0 |
| Observed Content-Length | 25 | 3710307 | 3710690 | 3710690 | 3710690 | 3710690 | 3710537 | 188 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 8776 | 8776 | 8785 | 8785 | 8785 | 8780 | 4 |
| LCP | 25 | 280.0 | 316.0 | 495.2 | 532.0 | 584.0 | 379.2 | 93.8 |
| PNG size | 25 | 516020 | 516020 | 516020 | 516020 | 516020 | 516020 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / webkit / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 315.1 | 371.6 | 506.8 | 595.4 | 803.7 | 408.5 | 106.4 |
| Screenshot | 25 | 56.6 | 59.1 | 65.1 | 67.9 | 75.9 | 60.9 | 4.2 |
| Total per visit | 25 | 731.6 | 799.5 | 1157.2 | 1286.2 | 1598.8 | 887.5 | 203.7 |
| CPU time | 25 | 30.0 | 40.0 | 122.0 | 146.0 | 170.0 | 58.8 | 38.9 |
| CPU / wall | 25 | 3.8 | 5.3 | 10.5 | 10.7 | 11.5 | 6.2 | 2.3 |
| Peak RSS | 25 | 122.1 | 130.2 | 135.1 | 135.4 | 135.6 | 130.9 | 3.8 |
| Idle RSS | 25 | 85.6 | 129.5 | 134.5 | 134.8 | 135.2 | 123.1 | 16.6 |
| Requests | 25 | 79 | 79 | 79 | 79 | 79 | 79 | 0 |
| Observed Content-Length | 25 | 3651385 | 3710690 | 3710690 | 3710690 | 3710690 | 3698752 | 23684 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1699 | 1 |
| Text chars | 25 | 8760 | 8776 | 8785 | 8785 | 8785 | 8775 | 8 |
| LCP | 25 | 204.0 | 264.0 | 436.0 | 485.6 | 692.0 | 315.8 | 113.1 |
| PNG size | 25 | 516020 | 516020 | 516020 | 516020 | 516020 | 516020 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / moli / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 110.5 | 116.3 | 209.1 | 220.5 | 251.8 | 132.6 | 40.2 |
| Navigation (load) | 25 | 404.6 | 447.9 | 692.1 | 759.2 | 2114.6 | 544.8 | 333.6 |
| Screenshot | 25 | 48.7 | 52.3 | 56.9 | 57.3 | 59.0 | 52.6 | 2.8 |
| Total per visit | 25 | 10854.6 | 10929.0 | 11229.5 | 11324.8 | 12559.5 | 11040.3 | 337.4 |
| CPU time | 25 | 670.0 | 700.0 | 746.0 | 766.0 | 780.0 | 706.4 | 30.3 |
| CPU / wall | 25 | 5.5 | 6.4 | 6.8 | 6.9 | 7.0 | 6.4 | 0.3 |
| Peak RSS | 25 | 201.1 | 211.5 | 217.0 | 217.6 | 218.2 | 211.1 | 5.1 |
| Idle RSS | 25 | 11.9 | 44.3 | 44.5 | 44.5 | 44.6 | 31.5 | 15.5 |
| Requests | 25 | 84 | 84 | 84 | 84 | 84 | 84 | 0 |
| Observed Content-Length | 25 | 4052579 | 4111884 | 4111884 | 4111884 | 4111884 | 4107032 | 16058 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 7318 | 7343 | 7389 | 7393 | 7393 | 7355 | 25 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 64257 | 64273 | 64276 | 64277 | 64279 | 64272 | 5 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 16% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / moli / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 375.0 | 462.4 | 520.8 | 550.0 | 786.1 | 463.9 | 81.7 |
| Screenshot | 25 | 47.6 | 53.3 | 58.3 | 63.5 | 69.0 | 53.9 | 4.8 |
| Total per visit | 25 | 10702.2 | 10806.1 | 10862.2 | 10924.6 | 11142.3 | 10806.9 | 89.0 |
| CPU time | 25 | 580.0 | 660.0 | 708.0 | 744.0 | 920.0 | 661.6 | 68.0 |
| CPU / wall | 25 | 5.4 | 6.2 | 6.5 | 6.8 | 8.3 | 6.1 | 0.6 |
| Peak RSS | 25 | 210.8 | 244.9 | 263.7 | 271.1 | 273.1 | 242.7 | 17.7 |
| Idle RSS | 25 | 44.4 | 221.0 | 253.2 | 262.3 | 264.6 | 189.0 | 76.5 |
| Requests | 25 | 84 | 84 | 84 | 84 | 84 | 84 | 0 |
| Observed Content-Length | 25 | 4111501 | 4111884 | 4111884 | 4111884 | 4111884 | 4111731 | 188 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 7334 | 7343 | 7389 | 7393 | 7393 | 7360 | 24 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 64265 | 64273 | 64277 | 64277 | 64278 | 64273 | 3 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 24% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / obscura / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 107.5 | 109.8 | 116.7 | 121.3 | 123.6 | 111.8 | 4.2 |
| Navigation (load) | 25 | 693.9 | 876.4 | 1376.7 | 1400.1 | 2231.5 | 1005.2 | 322.8 |
| Screenshot | 25 | 204.8 | 209.4 | 330.4 | 351.9 | 428.3 | 254.5 | 62.3 |
| Total per visit | 25 | 3681.0 | 4326.5 | 5761.0 | 6022.8 | 6070.1 | 4614.7 | 816.0 |
| CPU time | 25 | 2960.0 | 3060.0 | 4806.0 | 4930.0 | 5310.0 | 3680.0 | 836.4 |
| CPU / wall | 25 | 59.5 | 80.2 | 87.0 | 88.1 | 89.2 | 79.3 | 6.8 |
| Peak RSS | 25 | 151.4 | 155.2 | 161.6 | 161.8 | 162.9 | 157.2 | 3.8 |
| Idle RSS | 25 | 20.6 | 20.7 | 21.7 | 21.8 | 21.8 | 20.9 | 0.4 |
| Requests | 25 | 105 | 105 | 105 | 105 | 105 | 105 | 0 |
| Observed Content-Length | 25 | 5054656 | 5201820 | 5348601 | 5348601 | 5348601 | 5231873 | 117246 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 8965 | 8965 | 8974 | 8974 | 8974 | 8969 | 4 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 120159 | 120159 | 120159 | 120159 | 120159 | 120159 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / obscura / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 615.7 | 813.1 | 1322.4 | 1397.1 | 1696.7 | 918.0 | 270.8 |
| Screenshot | 25 | 202.4 | 223.2 | 416.9 | 684.7 | 829.8 | 291.0 | 159.8 |
| Total per visit | 25 | 3462.2 | 4038.5 | 7140.5 | 8594.5 | 9834.1 | 4788.1 | 1687.1 |
| CPU time | 25 | 2880.0 | 3230.0 | 6480.0 | 7668.0 | 8520.0 | 3960.4 | 1596.3 |
| CPU / wall | 25 | 73.9 | 81.1 | 89.5 | 92.1 | 92.7 | 81.8 | 5.1 |
| Peak RSS | 25 | 138.6 | 165.0 | 171.5 | 172.2 | 172.4 | 162.3 | 10.1 |
| Idle RSS | 25 | 21.7 | 157.1 | 166.9 | 170.7 | 172.4 | 127.2 | 54.6 |
| Requests | 25 | 105 | 105 | 105 | 105 | 105 | 105 | 0 |
| Observed Content-Length | 25 | 5054656 | 5201820 | 5348601 | 5348601 | 5348601 | 5213409 | 116909 |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 8965 | 8965 | 8974 | 8974 | 8974 | 8969 | 4 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 120159 | 120159 | 120159 | 120159 | 120159 | 120159 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / oxi / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 13.0 | 14.4 | 57.1 | 58.8 | 60.6 | 22.0 | 16.2 |
| Navigation (load) | 25 | 654.2 | 782.1 | 1189.6 | 1288.5 | 1726.4 | 881.2 | 245.3 |
| Screenshot | 25 | 91.3 | 96.9 | 101.2 | 103.8 | 106.1 | 97.2 | 3.6 |
| Total per visit | 25 | 11297.6 | 11484.2 | 11856.0 | 11963.3 | 12358.5 | 11545.8 | 247.4 |
| CPU time | 25 | 630.0 | 660.0 | 690.0 | 706.0 | 710.0 | 666.0 | 21.7 |
| CPU / wall | 25 | 5.5 | 5.7 | 6.0 | 6.0 | 6.2 | 5.8 | 0.2 |
| Peak RSS | 25 | 159.5 | 231.8 | 233.9 | 234.1 | 235.2 | 218.4 | 24.0 |
| Idle RSS | 25 | 22.7 | 22.9 | 23.0 | 23.0 | 23.0 | 22.9 | 0.1 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 1620 | 1622 | 1622 | 1622 | 1622 | 1622 | 1 |
| Text chars | 25 | 50404 | 50404 | 50413 | 50413 | 50413 | 50406 | 4 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 731443 | 731537 | 731537 | 731537 | 731537 | 731514 | 40 |
Render: non-blank 100% · complete DOM+text 100% · 1280x6910 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / oxi / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 642.0 | 863.0 | 1104.4 | 1322.3 | 1386.0 | 868.3 | 213.5 |
| Screenshot | 25 | 89.4 | 93.7 | 104.5 | 107.0 | 128.6 | 96.7 | 8.0 |
| Total per visit | 25 | 11212.7 | 11423.3 | 11696.8 | 11912.7 | 12018.5 | 11438.8 | 220.9 |
| CPU time | 25 | 530.0 | 700.0 | 782.0 | 798.0 | 810.0 | 688.4 | 78.8 |
| CPU / wall | 25 | 4.7 | 6.0 | 6.9 | 6.9 | 7.2 | 6.0 | 0.7 |
| Peak RSS | 25 | 159.0 | 248.4 | 274.0 | 280.8 | 282.2 | 244.2 | 29.4 |
| Idle RSS | 25 | 22.8 | 232.7 | 258.7 | 266.4 | 268.3 | 188.6 | 87.2 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 1620 | 1622 | 1622 | 1622 | 1622 | 1622 | 1 |
| Text chars | 25 | 50404 | 50404 | 50413 | 50413 | 50413 | 50406 | 4 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 731443 | 731537 | 731537 | 731537 | 731537 | 731518 | 38 |
Render: non-blank 100% · complete DOM+text 100% · 1280x6910 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / browserr / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 145.1 | 156.3 | 186.2 | 205.6 | 221.4 | 163.3 | 19.1 |
| Navigation (load) | 25 | 634.0 | 686.0 | 2801.1 | 2820.9 | 3131.2 | 1140.1 | 866.8 |
| Screenshot | 25 | 32.4 | 42.2 | 47.2 | 47.8 | 49.4 | 40.6 | 5.7 |
| Total per visit | 25 | 1426.2 | 1482.5 | 3672.1 | 3699.9 | 3951.7 | 1937.4 | 892.3 |
| CPU time | 25 | 580.0 | 610.0 | 706.0 | 718.0 | 750.0 | 629.2 | 44.2 |
| CPU / wall | 25 | 18.0 | 41.7 | 42.5 | 42.7 | 42.7 | 36.5 | 8.9 |
| Peak RSS | 25 | 296.6 | 302.7 | 305.1 | 306.2 | 308.0 | 302.1 | 2.9 |
| Idle RSS | 25 | 55.0 | 58.3 | 58.6 | 58.6 | 58.7 | 57.7 | 1.3 |
| Requests | 25 | 8 | 8 | 8 | 8 | 8 | 8 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1698 | 1 |
| Text chars | 25 | 8892 | 8908 | 8917 | 8917 | 8917 | 8909 | 6 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 632857 | 632857 | 632857 | 632857 | 632857 | 632857 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / browserr / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 209.2 | 436.1 | 744.6 | 891.3 | 1041.5 | 427.9 | 237.3 |
| Screenshot | 25 | 32.2 | 43.7 | 67.9 | 69.7 | 71.1 | 47.2 | 11.1 |
| Total per visit | 25 | 684.0 | 918.4 | 1252.3 | 1371.5 | 1550.6 | 928.8 | 242.5 |
| CPU time | 25 | 350.0 | 480.0 | 778.0 | 846.0 | 1090.0 | 522.8 | 191.2 |
| CPU / wall | 25 | 40.7 | 53.2 | 73.0 | 74.2 | 74.9 | 55.8 | 10.2 |
| Peak RSS | 25 | 293.8 | 494.0 | 660.9 | 686.1 | 699.7 | 481.8 | 126.8 |
| Idle RSS | 25 | 81.8 | 402.6 | 576.9 | 598.2 | 605.1 | 367.1 | 169.4 |
| Requests | 25 | 8 | 8 | 8 | 8 | 8 | 8 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 1697 | 1699 | 1699 | 1699 | 1699 | 1699 | 1 |
| Text chars | 25 | 8892 | 8908 | 8917 | 8917 | 8917 | 8907 | 8 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 632857 | 632857 | 632857 | 632857 | 632857 | 632857 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### deutsche-rentenversicherung / kitesurf / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 558.7 | 637.9 | 890.9 | 1012.0 | 1803.3 | 717.1 | 248.5 |
| Screenshot | 25 | 74.4 | 96.4 | 109.3 | 155.1 | 178.2 | 102.0 | 22.5 |
| Total per visit | 25 | 10969.6 | 11149.3 | 11416.8 | 11640.1 | 12441.1 | 11238.9 | 283.4 |
| CPU time | 25 | 1490.0 | 1640.0 | 2106.0 | 2250.0 | 8650.0 | 2008.4 | 1370.6 |
| CPU / wall | 25 | 13.3 | 14.7 | 18.2 | 20.1 | 69.5 | 17.6 | 10.7 |
| Peak RSS | 25 | 656.1 | 772.8 | 925.8 | 927.1 | 940.2 | 799.3 | 87.7 |
| Idle RSS | 25 | 375.2 | 736.9 | 855.1 | 892.4 | 908.8 | 708.6 | 146.4 |
| Requests | 25 | 70 | 70 | 70 | 70 | 70 | 70 | 0 |
| Observed Content-Length | 25 | 3647207 | 3706512 | 3706512 | 3706512 | 3706512 | 3694574 | 23684 |
| DOM elements | 25 | 1644 | 1646 | 1646 | 1646 | 1646 | 1646 | 1 |
| Text chars | 25 | 7358 | 7374 | 7383 | 7383 | 7383 | 7373 | 8 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 532628 | 532628 | 532628 | 532628 | 532628 | 532628 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### google-de / chrome / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 216.7 | 228.3 | 614.5 | 644.0 | 725.7 | 320.1 | 156.6 |
| Navigation (load) | 25 | 291.1 | 355.3 | 466.7 | 468.3 | 492.1 | 369.7 | 61.9 |
| Screenshot | 25 | 31.5 | 42.4 | 53.1 | 56.2 | 71.1 | 43.9 | 8.2 |
| Total per visit | 25 | 1144.2 | 1212.4 | 1670.0 | 1699.9 | 2000.3 | 1346.3 | 225.7 |
| CPU time | 25 | 1170.0 | 1240.0 | 1892.0 | 1924.0 | 2040.0 | 1378.4 | 277.1 |
| CPU / wall | 25 | 74.6 | 103.7 | 127.7 | 130.2 | 133.7 | 103.1 | 15.2 |
| Peak RSS | 25 | 722.7 | 739.1 | 745.6 | 746.4 | 747.7 | 737.5 | 6.3 |
| Idle RSS | 25 | 267.2 | 321.3 | 323.6 | 324.2 | 324.4 | 310.4 | 20.3 |
| Requests | 25 | 38 | 39 | 40 | 40 | 40 | 39 | 1 |
| Observed Content-Length | 25 | 1162195 | 1168890 | 1245160 | 1249531 | 1251729 | 1184874 | 29278 |
| DOM elements | 25 | 511 | 515 | 534 | 539 | 543 | 518 | 9 |
| Text chars | 25 | 222 | 222 | 222 | 222 | 222 | 222 | 0 |
| LCP | 25 | 228.0 | 248.0 | 272.8 | 279.2 | 320.0 | 253.1 | 18.8 |
| PNG size | 25 | 149610 | 149902 | 149905 | 149905 | 149905 | 149823 | 126 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### google-de / chrome / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 217.2 | 261.3 | 378.8 | 403.3 | 452.3 | 275.4 | 66.6 |
| Screenshot | 25 | 34.5 | 46.2 | 58.9 | 60.0 | 61.4 | 48.4 | 7.5 |
| Total per visit | 25 | 559.2 | 591.0 | 1058.2 | 1072.1 | 1171.8 | 689.0 | 191.3 |
| CPU time | 25 | 500.0 | 580.0 | 904.0 | 944.0 | 1080.0 | 662.0 | 167.3 |
| CPU / wall | 25 | 82.5 | 92.8 | 110.7 | 120.8 | 124.5 | 96.8 | 10.3 |
| Peak RSS | 25 | 709.0 | 737.9 | 744.2 | 745.4 | 746.2 | 736.5 | 8.1 |
| Idle RSS | 25 | 274.1 | 460.5 | 744.2 | 745.4 | 746.2 | 512.2 | 170.8 |
| Requests | 25 | 30 | 31 | 39 | 39 | 40 | 33 | 3 |
| Observed Content-Length | 25 | 1142417 | 1146980 | 1253423 | 1254340 | 1254817 | 1170900 | 41437 |
| DOM elements | 25 | 359 | 360 | 514 | 517 | 538 | 397 | 62 |
| Text chars | 25 | 208 | 222 | 222 | 222 | 222 | 220 | 5 |
| LCP | 25 | 160.0 | 184.0 | 272.8 | 276.0 | 296.0 | 197.9 | 40.2 |
| PNG size | 25 | 149626 | 150957 | 155864 | 155864 | 155864 | 151505 | 1956 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 60% · dHash distance to Chrome —/64.

### google-de / firefox / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 463.3 | 530.8 | 814.3 | 928.1 | 1062.5 | 603.0 | 160.6 |
| Navigation (load) | 25 | 439.0 | 493.8 | 681.4 | 739.4 | 757.9 | 536.8 | 91.4 |
| Screenshot | 25 | 28.8 | 32.3 | 35.1 | 38.5 | 40.3 | 32.7 | 2.7 |
| Total per visit | 25 | 1833.7 | 1987.1 | 2664.5 | 2691.4 | 2742.2 | 2136.1 | 304.7 |
| CPU time | 25 | 2540.0 | 2820.0 | 3986.0 | 4158.0 | 4310.0 | 3020.0 | 532.3 |
| CPU / wall | 25 | 114.2 | 140.5 | 152.7 | 154.7 | 172.7 | 141.2 | 10.8 |
| Peak RSS | 25 | 1061.2 | 1154.4 | 1157.1 | 1158.0 | 1158.9 | 1147.0 | 23.9 |
| Idle RSS | 25 | 337.8 | 341.3 | 342.6 | 342.7 | 342.8 | 341.1 | 1.4 |
| Requests | 25 | 40 | 43 | 43 | 43 | 46 | 43 | 1 |
| Observed Content-Length | 25 | 1037671 | 1301107 | 1305487 | 1315355 | 1318538 | 1285231 | 53879 |
| DOM elements | 25 | 538 | 655 | 657 | 660 | 660 | 650 | 23 |
| Text chars | 25 | 264 | 264 | 264 | 264 | 334 | 267 | 14 |
| LCP | 25 | 303.0 | 343.0 | 448.6 | 474.6 | 498.0 | 356.9 | 53.9 |
| PNG size | 25 | 57517 | 152235 | 153719 | 154931 | 159009 | 148921 | 18715 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 84% · dHash distance to Chrome —/64.

### google-de / firefox / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 265.5 | 353.9 | 483.1 | 649.0 | 830.7 | 387.4 | 131.0 |
| Screenshot | 25 | 22.5 | 29.4 | 44.8 | 48.4 | 50.5 | 32.9 | 8.3 |
| Total per visit | 25 | 626.8 | 772.6 | 1221.1 | 1473.8 | 1876.0 | 875.2 | 304.1 |
| CPU time | 25 | 550.0 | 850.0 | 1512.0 | 2076.0 | 2890.0 | 1032.0 | 542.0 |
| CPU / wall | 25 | 81.5 | 110.0 | 134.2 | 142.1 | 154.1 | 113.0 | 18.1 |
| Peak RSS | 25 | 1067.8 | 1145.3 | 1233.6 | 1259.9 | 1278.0 | 1158.6 | 51.9 |
| Idle RSS | 25 | 610.8 | 883.9 | 1177.1 | 1197.4 | 1239.3 | 931.0 | 214.8 |
| Requests | 25 | 36 | 38 | 43 | 43 | 44 | 39 | 2 |
| Observed Content-Length | 25 | 1244754 | 1323153 | 1393149 | 1396754 | 1397690 | 1323478 | 41542 |
| DOM elements | 25 | 525 | 528 | 654 | 654 | 660 | 553 | 51 |
| Text chars | 25 | 264 | 264 | 334 | 334 | 334 | 278 | 28 |
| LCP | 25 | 157.0 | 197.0 | 331.0 | 440.2 | 565.0 | 234.5 | 96.5 |
| PNG size | 25 | 151033 | 152241 | 157494 | 157873 | 157935 | 153090 | 2246 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 56% · dHash distance to Chrome —/64.

### google-de / webkit / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 196.9 | 258.0 | 627.4 | 798.6 | 1343.1 | 371.1 | 262.8 |
| Navigation (load) | 25 | 376.1 | 477.3 | 706.0 | 720.9 | 826.4 | 522.5 | 122.1 |
| Screenshot | 25 | 24.0 | 29.3 | 58.9 | 64.4 | 68.2 | 35.0 | 13.2 |
| Total per visit | 25 | 1216.4 | 1492.3 | 2395.6 | 2597.2 | 3527.6 | 1705.8 | 575.5 |
| CPU time | 25 | 230.0 | 260.0 | 638.0 | 690.0 | 1160.0 | 393.6 | 218.1 |
| CPU / wall | 25 | 17.1 | 20.4 | 26.8 | 26.9 | 32.9 | 21.9 | 3.8 |
| Peak RSS | 25 | 124.9 | 131.1 | 131.8 | 131.9 | 132.0 | 130.0 | 2.0 |
| Idle RSS | 25 | 88.3 | 91.0 | 91.1 | 91.1 | 91.3 | 90.4 | 0.9 |
| Requests | 25 | 39 | 44 | 47 | 47 | 48 | 43 | 3 |
| Observed Content-Length | 25 | 1180171 | 1252284 | 1269939 | 1305519 | 1318213 | 1253340 | 25158 |
| DOM elements | 25 | 515 | 660 | 670 | 677 | 690 | 656 | 30 |
| Text chars | 25 | 224 | 233 | 302 | 302 | 302 | 246 | 28 |
| LCP | 25 | 384.0 | 464.0 | 692.0 | 719.2 | 752.0 | 513.9 | 112.5 |
| PNG size | 25 | 186812 | 190194 | 196405 | 196650 | 198196 | 191567 | 2820 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 76% · dHash distance to Chrome —/64.

### google-de / webkit / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 220.5 | 279.7 | 475.5 | 485.9 | 531.8 | 322.4 | 104.6 |
| Screenshot | 25 | 19.2 | 24.1 | 37.4 | 39.9 | 1127.6 | 70.3 | 215.9 |
| Total per visit | 25 | 611.9 | 722.0 | 1233.0 | 1325.0 | 2350.3 | 852.0 | 376.0 |
| CPU time | 25 | 30.0 | 50.0 | 112.0 | 128.0 | 150.0 | 62.4 | 30.6 |
| CPU / wall | 25 | 3.8 | 7.7 | 9.7 | 10.6 | 11.1 | 7.4 | 1.8 |
| Peak RSS | 25 | 119.3 | 129.9 | 132.6 | 133.1 | 133.7 | 129.5 | 2.7 |
| Idle RSS | 25 | 91.5 | 129.1 | 131.5 | 132.7 | 133.2 | 121.8 | 15.3 |
| Requests | 25 | 27 | 36 | 42 | 44 | 45 | 37 | 4 |
| Observed Content-Length | 25 | 1217269 | 1270592 | 1275588 | 1277459 | 1278575 | 1261555 | 18301 |
| DOM elements | 25 | 479 | 527 | 653 | 654 | 660 | 550 | 53 |
| Text chars | 25 | 233 | 233 | 233 | 233 | 233 | 233 | 0 |
| LCP | 24 | 228.0 | 274.0 | 472.0 | 499.2 | 548.0 | 320.0 | 94.1 |
| PNG size | 25 | 188467 | 190012 | 191663 | 191668 | 191677 | 190538 | 876 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 96% · dHash distance to Chrome —/64.

### google-de / moli / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 113.0 | 116.4 | 206.1 | 212.0 | 243.2 | 137.0 | 39.6 |
| Navigation (load) | 25 | 424.9 | 505.8 | 750.5 | 872.3 | 1035.3 | 576.7 | 144.8 |
| Screenshot | 25 | 36.5 | 47.2 | 73.8 | 99.0 | 107.3 | 51.7 | 18.2 |
| Total per visit | 25 | 11019.2 | 11119.6 | 11430.6 | 11461.4 | 11650.0 | 11185.2 | 160.5 |
| CPU time | 25 | 550.0 | 660.0 | 756.0 | 1244.0 | 1570.0 | 710.0 | 231.3 |
| CPU / wall | 25 | 5.0 | 5.9 | 6.7 | 10.9 | 13.5 | 6.3 | 1.9 |
| Peak RSS | 25 | 144.3 | 155.1 | 160.2 | 161.8 | 162.7 | 154.5 | 4.9 |
| Idle RSS | 25 | 11.8 | 43.4 | 44.5 | 44.5 | 44.6 | 30.2 | 15.8 |
| Requests | 25 | 47 | 54 | 55 | 56 | 63 | 53 | 3 |
| Observed Content-Length | 25 | 2094544 | 2330217 | 2370170 | 2430614 | 2474950 | 2297898 | 93675 |
| DOM elements | 25 | 484 | 620 | 643 | 675 | 698 | 604 | 53 |
| Text chars | 25 | 219 | 231 | 301 | 301 | 301 | 244 | 29 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 48081 | 157746 | 165277 | 165277 | 167684 | 155386 | 22120 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 92% · dHash distance to Chrome —/64.

### google-de / moli / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 393.3 | 458.4 | 606.2 | 607.6 | 695.9 | 484.0 | 75.0 |
| Screenshot | 25 | 35.8 | 43.4 | 54.3 | 55.7 | 70.4 | 46.0 | 7.5 |
| Total per visit | 25 | 680.4 | 757.5 | 11084.2 | 11116.6 | 11173.9 | 2811.1 | 4140.5 |
| CPU time | 25 | 360.0 | 420.0 | 616.0 | 652.0 | 660.0 | 456.4 | 94.4 |
| CPU / wall | 25 | 5.1 | 52.9 | 59.6 | 62.4 | 65.0 | 45.8 | 20.4 |
| Peak RSS | 25 | 152.9 | 172.6 | 181.6 | 184.5 | 186.2 | 171.5 | 9.8 |
| Idle RSS | 25 | 44.4 | 167.8 | 179.1 | 181.0 | 181.5 | 141.3 | 50.0 |
| Requests | 25 | 44 | 47 | 55 | 57 | 57 | 48 | 4 |
| Observed Content-Length | 25 | 2218018 | 2321896 | 2434311 | 2437310 | 2441894 | 2343966 | 54725 |
| DOM elements | 25 | 488 | 493 | 620 | 622 | 677 | 529 | 57 |
| Text chars | 25 | 37 | 219 | 289 | 299 | 301 | 194 | 86 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 157686 | 157746 | 165277 | 165277 | 165277 | 159325 | 3001 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 96% · dHash distance to Chrome —/64.

### google-de / obscura / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 107.5 | 110.0 | 114.9 | 116.4 | 116.7 | 110.7 | 2.5 |
| Navigation (load) | 25 | 617.2 | 677.3 | 806.5 | 836.4 | 868.6 | 694.3 | 68.5 |
| Screenshot | 25 | 35.8 | 44.7 | 57.4 | 58.2 | 59.6 | 46.2 | 5.8 |
| Total per visit | 25 | 1265.8 | 1340.9 | 1486.6 | 1515.3 | 1519.0 | 1371.5 | 76.0 |
| CPU time | 25 | 570.0 | 680.0 | 846.0 | 850.0 | 870.0 | 706.4 | 76.7 |
| CPU / wall | 25 | 44.3 | 51.1 | 58.8 | 59.7 | 62.1 | 51.5 | 4.6 |
| Peak RSS | 25 | 117.7 | 128.4 | 135.7 | 135.9 | 137.4 | 128.5 | 6.0 |
| Idle RSS | 25 | 20.6 | 20.7 | 21.3 | 21.7 | 21.8 | 20.8 | 0.3 |
| Requests | 25 | 28 | 30 | 31 | 31 | 31 | 30 | 1 |
| Observed Content-Length | 25 | 836180 | 1104838 | 1104838 | 1104838 | 1104838 | 1083345 | 72885 |
| DOM elements | 25 | 519 | 655 | 670 | 676 | 678 | 653 | 28 |
| Text chars | 25 | 241 | 250 | 293 | 322 | 322 | 258 | 24 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 39745 | 153348 | 156067 | 157177 | 158240 | 145150 | 30930 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 92% · dHash distance to Chrome —/64.

### google-de / obscura / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 234.5 | 284.8 | 700.0 | 826.0 | 1001.2 | 391.9 | 210.8 |
| Screenshot | 25 | 37.8 | 46.8 | 239.0 | 249.7 | 305.8 | 96.2 | 81.8 |
| Total per visit | 25 | 554.3 | 659.6 | 1303.4 | 1426.2 | 2066.9 | 869.6 | 380.1 |
| CPU time | 25 | 320.0 | 460.0 | 1126.0 | 1146.0 | 1820.0 | 620.8 | 359.9 |
| CPU / wall | 25 | 40.5 | 64.9 | 98.2 | 100.9 | 103.1 | 70.1 | 16.7 |
| Peak RSS | 25 | 110.1 | 132.7 | 138.0 | 138.4 | 141.6 | 129.8 | 8.0 |
| Idle RSS | 25 | 17.0 | 121.5 | 130.2 | 132.1 | 132.7 | 102.2 | 41.1 |
| Requests | 25 | 21 | 24 | 30 | 31 | 31 | 25 | 3 |
| Observed Content-Length | 25 | 1104838 | 1132631 | 1132631 | 1132631 | 1132631 | 1122626 | 13341 |
| DOM elements | 25 | 357 | 516 | 634 | 654 | 666 | 504 | 85 |
| Text chars | 25 | 241 | 250 | 250 | 250 | 250 | 248 | 4 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 152605 | 153348 | 153950 | 154391 | 154417 | 153324 | 490 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### google-de / oxi / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 13.2 | 14.7 | 24.4 | 26.9 | 30.8 | 17.4 | 4.9 |
| Navigation (load) | 25 | 1118.7 | 1283.4 | 1860.4 | 1936.4 | 2636.4 | 1455.4 | 361.9 |
| Screenshot | 25 | 4.9 | 6.7 | 8.1 | 8.8 | 13.1 | 6.9 | 1.6 |
| Total per visit | 25 | 11577.0 | 11734.8 | 12375.7 | 12431.5 | 13094.6 | 11916.2 | 369.4 |
| CPU time | 25 | 930.0 | 990.0 | 1518.0 | 1590.0 | 2200.0 | 1130.8 | 289.7 |
| CPU / wall | 25 | 8.0 | 8.5 | 12.3 | 12.8 | 16.8 | 9.4 | 2.0 |
| Peak RSS | 25 | 202.3 | 245.8 | 247.6 | 248.0 | 249.2 | 240.8 | 9.8 |
| Idle RSS | 25 | 22.7 | 22.9 | 23.0 | 23.0 | 23.1 | 22.9 | 0.1 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 445 | 519 | 532 | 541 | 542 | 515 | 20 |
| Text chars | 25 | 117180 | 135176 | 136222 | 136978 | 137036 | 133876 | 4835 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 16073 | 16073 | 16073 | 16073 | 16073 | 16073 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x720 · frame consistency 100% · dHash distance to Chrome —/64.

### google-de / oxi / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 904.0 | 1020.2 | 1400.8 | 1508.5 | 1553.8 | 1121.9 | 190.6 |
| Screenshot | 25 | 5.8 | 6.9 | 10.9 | 11.6 | 13.1 | 7.6 | 1.9 |
| Total per visit | 25 | 11281.0 | 11414.5 | 11780.9 | 11914.6 | 11956.8 | 11504.6 | 200.2 |
| CPU time | 25 | 930.0 | 1090.0 | 1260.0 | 1336.0 | 1390.0 | 1102.0 | 123.7 |
| CPU / wall | 25 | 8.0 | 9.5 | 10.9 | 11.5 | 11.8 | 9.6 | 1.0 |
| Peak RSS | 25 | 234.0 | 249.0 | 252.6 | 253.3 | 253.7 | 246.4 | 6.1 |
| Idle RSS | 25 | 22.8 | 236.5 | 250.6 | 251.4 | 253.1 | 172.3 | 90.3 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 516 | 542 | 567 | 567 | 567 | 543 | 14 |
| Text chars | 25 | 134475 | 138053 | 139886 | 139902 | 139921 | 137819 | 1470 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 16073 | 16073 | 16073 | 16073 | 16073 | 16073 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x720 · frame consistency 100% · dHash distance to Chrome —/64.

### google-de / browserr / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 154.1 | 162.4 | 191.0 | 206.3 | 232.0 | 169.0 | 19.0 |
| Navigation (load) | 25 | 629.7 | 656.7 | 2660.2 | 2693.8 | 2816.3 | 1067.8 | 813.4 |
| Screenshot | 25 | 20.7 | 28.8 | 33.7 | 37.3 | 40.6 | 29.4 | 4.7 |
| Total per visit | 25 | 1603.5 | 1659.4 | 3759.8 | 3881.9 | 4140.2 | 2096.0 | 881.4 |
| CPU time | 25 | 540.0 | 580.0 | 640.0 | 672.0 | 700.0 | 590.8 | 41.7 |
| CPU / wall | 25 | 15.5 | 34.2 | 36.2 | 36.5 | 37.9 | 31.2 | 7.2 |
| Peak RSS | 25 | 225.7 | 238.3 | 242.8 | 243.4 | 244.2 | 237.3 | 5.0 |
| Idle RSS | 25 | 52.2 | 58.4 | 58.7 | 58.7 | 58.8 | 57.5 | 1.9 |
| Requests | 25 | 59 | 59 | 71 | 71 | 71 | 63 | 6 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 532 | 649 | 668 | 675 | 675 | 648 | 25 |
| Text chars | 25 | 231 | 231 | 231 | 231 | 301 | 234 | 14 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 89819 | 89839 | 90505 | 90765 | 92950 | 90057 | 642 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### google-de / browserr / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 439.9 | 472.8 | 660.8 | 673.7 | 719.9 | 514.1 | 88.4 |
| Screenshot | 25 | 20.8 | 29.6 | 42.6 | 59.1 | 94.1 | 34.1 | 14.7 |
| Total per visit | 25 | 898.5 | 959.6 | 1377.3 | 1409.8 | 1474.3 | 1061.6 | 195.4 |
| CPU time | 25 | 310.0 | 400.0 | 642.0 | 670.0 | 690.0 | 439.2 | 117.1 |
| CPU / wall | 25 | 32.8 | 38.2 | 51.9 | 54.7 | 55.7 | 41.2 | 7.0 |
| Peak RSS | 25 | 232.8 | 356.9 | 451.7 | 469.7 | 473.3 | 351.9 | 74.5 |
| Idle RSS | 25 | 81.9 | 307.4 | 399.3 | 422.4 | 426.7 | 275.9 | 111.4 |
| Requests | 25 | 47 | 59 | 71 | 71 | 71 | 57 | 8 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 522 | 527 | 649 | 649 | 654 | 553 | 49 |
| Text chars | 25 | 217 | 231 | 301 | 301 | 301 | 243 | 30 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 89839 | 90112 | 95158 | 95158 | 95172 | 91507 | 2007 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 84% · dHash distance to Chrome —/64.

### google-de / kitesurf / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 519.6 | 746.2 | 1003.0 | 1024.8 | 1100.0 | 767.9 | 150.5 |
| Screenshot | 25 | 49.0 | 61.4 | 145.8 | 205.8 | 286.5 | 86.1 | 55.9 |
| Total per visit | 25 | 837.8 | 1087.0 | 1422.8 | 1543.6 | 1613.6 | 1148.3 | 203.3 |
| CPU time | 25 | 600.0 | 860.0 | 1432.0 | 1776.0 | 1870.0 | 974.4 | 341.6 |
| CPU / wall | 25 | 65.8 | 75.2 | 108.2 | 115.4 | 118.4 | 83.0 | 14.8 |
| Peak RSS | 25 | 741.6 | 877.7 | 1022.9 | 1026.7 | 1048.9 | 900.0 | 86.9 |
| Idle RSS | 25 | 577.6 | 843.9 | 967.0 | 969.4 | 1030.6 | 843.1 | 104.3 |
| Requests | 25 | 19 | 25 | 28 | 28 | 28 | 25 | 3 |
| Observed Content-Length | 25 | 1213458 | 1272305 | 1308905 | 1309286 | 1309418 | 1270636 | 32808 |
| DOM elements | 25 | 557 | 676 | 683 | 684 | 685 | 651 | 47 |
| Text chars | 25 | 267 | 267 | 267 | 267 | 267 | 267 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 290306 | 291137 | 293712 | 294065 | 294074 | 291467 | 1206 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 60% · dHash distance to Chrome —/64.

### karl-fail / chrome / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 188.0 | 240.8 | 602.5 | 650.3 | 4850.9 | 393.1 | 478.7 |
| Navigation (load) | 100 | 50.8 | 70.8 | 119.5 | 139.0 | 185.7 | 81.1 | 28.9 |
| Screenshot | 100 | 19.1 | 41.9 | 68.8 | 78.4 | 194.1 | 47.3 | 21.7 |
| Total per visit | 100 | 691.5 | 923.5 | 1579.5 | 1685.2 | 5929.4 | 1096.8 | 569.4 |
| CPU time | 100 | 790.0 | 895.0 | 2080.0 | 2160.5 | 2280.0 | 1223.8 | 489.9 |
| CPU / wall | 100 | 17.2 | 113.7 | 145.5 | 148.3 | 158.8 | 113.9 | 24.0 |
| Peak RSS | 100 | 664.7 | 670.7 | 680.8 | 682.9 | 684.9 | 672.0 | 4.7 |
| Idle RSS | 100 | 269.9 | 318.1 | 323.9 | 324.9 | 328.8 | 301.9 | 23.6 |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 38853 | 38853 | 38853 | 38853 | 38853 | 38853 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 100 | 64.0 | 92.0 | 172.0 | 196.0 | 204.0 | 109.9 | 38.7 |
| PNG size | 100 | 70668 | 70677 | 70677 | 70677 | 70677 | 70677 | 2 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / chrome / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 39.0 | 56.3 | 84.1 | 90.0 | 101.5 | 61.3 | 15.9 |
| Screenshot | 100 | 36.1 | 52.0 | 71.9 | 81.9 | 150.9 | 55.8 | 17.1 |
| Total per visit | 100 | 371.2 | 411.1 | 561.8 | 606.4 | 713.8 | 445.4 | 80.6 |
| CPU time | 100 | 220.0 | 310.0 | 650.0 | 670.5 | 780.0 | 378.3 | 152.3 |
| CPU / wall | 100 | 58.0 | 76.9 | 115.0 | 119.1 | 127.8 | 82.4 | 19.0 |
| Peak RSS | 100 | 652.7 | 683.8 | 691.5 | 693.1 | 696.9 | 677.9 | 12.8 |
| Idle RSS | 100 | 274.0 | 455.4 | 689.9 | 693.1 | 696.9 | 517.5 | 114.4 |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 38853 | 38853 | 38853 | 38853 | 38853 | 38853 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 100 | 56.0 | 76.0 | 124.0 | 136.0 | 140.0 | 84.8 | 23.9 |
| PNG size | 100 | 70677 | 70677 | 70677 | 70677 | 70677 | 70677 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / firefox / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 452.9 | 506.6 | 905.1 | 941.2 | 1431.9 | 608.0 | 190.8 |
| Navigation (load) | 100 | 101.8 | 119.0 | 232.2 | 247.2 | 548.3 | 148.3 | 62.7 |
| Screenshot | 100 | 29.6 | 37.6 | 52.7 | 70.7 | 91.1 | 41.5 | 11.7 |
| Total per visit | 100 | 1462.4 | 1538.1 | 2503.2 | 2712.7 | 3648.9 | 1802.7 | 452.0 |
| CPU time | 100 | 1960.0 | 2100.0 | 3880.0 | 4081.0 | 4450.0 | 2528.3 | 745.3 |
| CPU / wall | 100 | 112.2 | 137.7 | 150.9 | 157.7 | 164.0 | 139.1 | 9.1 |
| Peak RSS | 100 | 953.1 | 1041.3 | 1043.6 | 1043.8 | 1060.0 | 1035.2 | 18.2 |
| Idle RSS | 100 | 335.6 | 341.3 | 342.5 | 342.6 | 342.8 | 341.0 | 1.4 |
| Requests | 100 | 5 | 5 | 5 | 5 | 5 | 5 | 0 |
| Observed Content-Length | 100 | 20444 | 20444 | 20444 | 20444 | 20444 | 20444 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 100 | 94.0 | 116.5 | 208.3 | 232.4 | 536.0 | 139.2 | 58.8 |
| PNG size | 100 | 78923 | 78923 | 78923 | 78923 | 78923 | 78923 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / firefox / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 37.1 | 56.0 | 100.8 | 117.8 | 387.0 | 68.2 | 40.8 |
| Screenshot | 100 | 22.8 | 31.8 | 87.2 | 127.2 | 179.9 | 45.9 | 33.1 |
| Total per visit | 100 | 387.3 | 450.7 | 808.4 | 834.1 | 2056.0 | 549.8 | 225.1 |
| CPU time | 100 | 280.0 | 360.0 | 991.0 | 1046.0 | 2450.0 | 505.6 | 317.0 |
| CPU / wall | 100 | 51.0 | 83.5 | 114.2 | 128.0 | 174.4 | 88.1 | 21.3 |
| Peak RSS | 100 | 858.1 | 1155.3 | 1221.2 | 1244.4 | 1292.8 | 1116.0 | 105.3 |
| Idle RSS | 100 | 616.0 | 977.6 | 1189.7 | 1207.9 | 1271.2 | 977.6 | 178.3 |
| Requests | 100 | 5 | 5 | 5 | 5 | 5 | 5 | 0 |
| Observed Content-Length | 100 | 20444 | 20444 | 20444 | 20444 | 20444 | 20444 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 100 | 36.0 | 62.0 | 94.1 | 120.5 | 361.0 | 70.9 | 37.3 |
| PNG size | 100 | 78923 | 78923 | 78923 | 78923 | 78923 | 78923 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / webkit / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 194.5 | 222.7 | 395.8 | 467.6 | 2444.5 | 306.6 | 242.1 |
| Navigation (load) | 100 | 65.3 | 96.0 | 144.2 | 153.2 | 346.5 | 104.9 | 37.2 |
| Screenshot | 100 | 12.9 | 21.3 | 31.5 | 38.1 | 63.7 | 22.9 | 7.8 |
| Total per visit | 100 | 721.4 | 932.7 | 1340.6 | 1484.7 | 6124.4 | 1107.6 | 552.5 |
| CPU time | 100 | 200.0 | 220.0 | 400.0 | 422.0 | 1030.0 | 285.8 | 113.5 |
| CPU / wall | 100 | 16.8 | 24.9 | 29.2 | 30.5 | 34.6 | 25.9 | 2.8 |
| Peak RSS | 100 | 113.3 | 123.9 | 124.4 | 124.5 | 124.8 | 123.8 | 1.2 |
| Idle RSS | 100 | 86.5 | 91.0 | 91.2 | 91.2 | 91.3 | 90.4 | 1.0 |
| Requests | 100 | 6 | 6 | 6 | 6 | 7 | 6 | 0 |
| Observed Content-Length | 100 | 26479 | 26479 | 26479 | 26479 | 26479 | 26479 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3346 | 3346 | 3346 | 3346 | 3346 | 3346 | 0 |
| LCP | 100 | 84.0 | 101.5 | 194.4 | 208.1 | 2456.0 | 150.1 | 235.5 |
| PNG size | 100 | 92315 | 92315 | 92315 | 92315 | 92315 | 92315 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / webkit / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 45.3 | 70.5 | 118.1 | 167.9 | 215.7 | 81.0 | 36.6 |
| Screenshot | 100 | 11.7 | 18.9 | 29.2 | 35.3 | 74.5 | 21.4 | 8.5 |
| Total per visit | 100 | 411.3 | 471.1 | 718.9 | 828.4 | 1317.6 | 554.2 | 163.8 |
| CPU time | 100 | 10.0 | 25.0 | 50.0 | 80.0 | 210.0 | 34.0 | 29.4 |
| CPU / wall | 100 | 1.8 | 4.8 | 7.5 | 8.6 | 16.8 | 5.6 | 2.2 |
| Peak RSS | 100 | 118.4 | 122.4 | 127.5 | 128.0 | 128.4 | 123.3 | 2.9 |
| Idle RSS | 100 | 89.0 | 122.2 | 127.4 | 127.7 | 128.1 | 121.6 | 7.6 |
| Requests | 100 | 6 | 6 | 6 | 7 | 7 | 6 | 0 |
| Observed Content-Length | 100 | 26479 | 26479 | 26479 | 26479 | 26479 | 26479 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3346 | 3346 | 3346 | 3346 | 3346 | 3346 | 0 |
| LCP | 100 | 32.0 | 49.0 | 75.1 | 101.0 | 285.0 | 58.0 | 33.9 |
| PNG size | 100 | 92315 | 92315 | 92315 | 92315 | 92315 | 92315 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / moli / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 112.4 | 117.5 | 126.9 | 147.6 | 225.5 | 123.3 | 21.1 |
| Navigation (load) | 100 | 58.4 | 74.6 | 98.5 | 122.8 | 389.4 | 84.0 | 38.5 |
| Screenshot | 100 | 34.0 | 41.5 | 65.6 | 77.0 | 188.6 | 47.9 | 20.0 |
| Total per visit | 100 | 10480.2 | 10659.6 | 10710.6 | 10742.1 | 10813.3 | 10633.4 | 86.1 |
| CPU time | 100 | 170.0 | 200.0 | 241.0 | 300.0 | 360.0 | 208.3 | 33.3 |
| CPU / wall | 100 | 1.6 | 1.9 | 2.3 | 2.8 | 3.4 | 2.0 | 0.3 |
| Peak RSS | 100 | 76.7 | 85.3 | 86.3 | 86.5 | 88.1 | 83.3 | 3.3 |
| Idle RSS | 100 | 11.8 | 44.4 | 44.5 | 44.5 | 44.7 | 31.9 | 15.5 |
| Requests | 100 | 7 | 7 | 7 | 7 | 7 | 7 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 60217 | 60217 | 60217 | 60217 | 60217 | 60217 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / moli / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 29.5 | 36.7 | 52.4 | 77.2 | 114.3 | 42.8 | 15.5 |
| Screenshot | 100 | 22.1 | 29.4 | 35.2 | 39.4 | 79.4 | 31.1 | 8.6 |
| Total per visit | 100 | 10318.1 | 10475.5 | 10508.3 | 10529.6 | 10636.9 | 10477.1 | 40.0 |
| CPU time | 100 | 90.0 | 110.0 | 140.0 | 140.0 | 240.0 | 114.4 | 22.2 |
| CPU / wall | 100 | 0.9 | 1.0 | 1.3 | 1.3 | 2.3 | 1.1 | 0.2 |
| Peak RSS | 100 | 76.8 | 86.5 | 90.1 | 90.4 | 91.7 | 86.5 | 3.3 |
| Idle RSS | 100 | 44.3 | 85.2 | 88.8 | 91.0 | 92.0 | 83.2 | 9.6 |
| Requests | 100 | 7 | 7 | 7 | 7 | 7 | 7 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 60217 | 60217 | 60217 | 60217 | 60217 | 60217 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / obscura / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 107.2 | 110.2 | 112.6 | 114.7 | 127.0 | 110.6 | 2.4 |
| Navigation (load) | 100 | 84.3 | 108.6 | 132.2 | 154.7 | 460.6 | 114.5 | 41.0 |
| Screenshot | 100 | 25.4 | 31.6 | 34.4 | 35.2 | 38.2 | 31.6 | 2.4 |
| Total per visit | 100 | 477.8 | 515.0 | 554.9 | 575.9 | 880.1 | 523.1 | 45.6 |
| CPU time | 100 | 80.0 | 100.0 | 111.0 | 120.0 | 130.0 | 102.3 | 9.9 |
| CPU / wall | 100 | 13.6 | 19.5 | 21.6 | 22.0 | 24.1 | 19.6 | 1.6 |
| Peak RSS | 100 | 59.2 | 66.1 | 71.8 | 71.8 | 74.0 | 66.7 | 2.6 |
| Idle RSS | 100 | 20.6 | 20.7 | 20.8 | 20.9 | 21.8 | 20.7 | 0.2 |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 53786 | 53786 | 53786 | 53786 | 53786 | 53786 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 70203 | 70203 | 70203 | 70203 | 70203 | 70203 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / obscura / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 37.0 | 58.1 | 102.6 | 117.1 | 1379.2 | 79.3 | 134.1 |
| Screenshot | 100 | 24.4 | 32.3 | 69.8 | 73.5 | 87.1 | 36.7 | 14.3 |
| Total per visit | 100 | 304.4 | 336.9 | 449.6 | 502.8 | 2236.1 | 377.0 | 195.0 |
| CPU time | 100 | 10.0 | 50.0 | 101.0 | 130.5 | 160.0 | 54.3 | 35.8 |
| CPU / wall | 100 | 3.0 | 12.6 | 28.8 | 30.9 | 34.3 | 14.7 | 8.8 |
| Peak RSS | 100 | 44.8 | 74.5 | 77.4 | 77.9 | 78.6 | 71.4 | 6.7 |
| Idle RSS | 100 | 21.7 | 72.8 | 76.2 | 77.4 | 78.6 | 68.8 | 11.8 |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 53786 | 53786 | 53786 | 53786 | 53786 | 53786 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 70203 | 70203 | 70203 | 70203 | 70203 | 70203 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / oxi / cold — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 13.0 | 14.8 | 25.7 | 34.1 | 96.0 | 18.9 | 13.6 |
| Navigation (load) | 100 | 103.2 | 124.8 | 204.4 | 282.7 | 382.7 | 147.7 | 54.7 |
| Screenshot | 100 | 45.8 | 55.1 | 65.0 | 68.8 | 81.7 | 56.4 | 6.8 |
| Total per visit | 100 | 10573.1 | 10631.6 | 10773.9 | 10804.1 | 11019.6 | 10660.4 | 82.2 |
| CPU time | 100 | 270.0 | 300.0 | 340.0 | 360.0 | 420.0 | 306.4 | 27.7 |
| CPU / wall | 100 | 2.5 | 2.8 | 3.2 | 3.3 | 3.9 | 2.9 | 0.3 |
| Peak RSS | 100 | 66.9 | 74.3 | 76.4 | 76.8 | 77.1 | 73.2 | 2.5 |
| Idle RSS | 100 | 0.1 | 22.9 | 23.0 | 23.0 | 23.1 | 22.4 | 3.2 |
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
| Navigation (load) | 100 | 66.0 | 81.3 | 98.2 | 133.2 | 412.2 | 91.4 | 47.1 |
| Screenshot | 100 | 44.0 | 53.0 | 59.0 | 60.3 | 67.6 | 53.8 | 4.3 |
| Total per visit | 100 | 10462.2 | 10489.9 | 10518.6 | 10544.7 | 10870.1 | 10503.9 | 55.2 |
| CPU time | 100 | 210.0 | 695.0 | 1235.0 | 1311.0 | 1620.0 | 734.4 | 359.8 |
| CPU / wall | 100 | 2.0 | 6.7 | 11.7 | 12.5 | 15.4 | 7.0 | 3.4 |
| Peak RSS | 100 | 48.8 | 76.8 | 80.4 | 80.9 | 83.0 | 76.0 | 5.8 |
| Idle RSS | 100 | 22.7 | 75.3 | 78.9 | 80.0 | 81.5 | 72.8 | 11.8 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 5251 | 5251 | 5251 | 5251 | 5251 | 5251 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 355212 | 355212 | 355212 | 355212 | 355212 | 355212 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x3040 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / browserr / cold — 99/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 99 | 147.7 | 158.6 | 182.8 | 197.1 | 237.1 | 164.0 | 15.9 |
| Navigation (load) | 99 | 205.6 | 220.3 | 231.2 | 2207.8 | 2386.3 | 367.4 | 528.9 |
| Screenshot | 99 | 13.8 | 21.3 | 24.8 | 27.7 | 53.2 | 21.5 | 5.3 |
| Total per visit | 99 | 953.5 | 992.7 | 1079.0 | 3047.6 | 3219.2 | 1149.9 | 549.7 |
| CPU time | 100 | 80.0 | 210.0 | 290.0 | 320.5 | 540.0 | 224.5 | 53.7 |
| CPU / wall | 99 | 8.1 | 20.7 | 24.3 | 28.6 | 46.3 | 21.1 | 4.9 |
| Peak RSS | 99 | 134.7 | 145.1 | 148.7 | 150.1 | 150.6 | 145.8 | 2.3 |
| Idle RSS | 99 | 48.7 | 58.4 | 58.7 | 58.8 | 59.3 | 57.8 | 1.9 |
| Requests | 99 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 99 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 99 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 99 | 61306 | 61306 | 61306 | 61306 | 61306 | 61306 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

Top errors:
- 1× `browserr daemon did not become ready`

### karl-fail / browserr / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 206.1 | 225.1 | 239.1 | 241.0 | 247.9 | 225.9 | 9.2 |
| Screenshot | 100 | 13.2 | 21.9 | 25.8 | 26.0 | 29.9 | 21.8 | 3.2 |
| Total per visit | 100 | 654.5 | 699.4 | 715.3 | 723.5 | 727.4 | 697.6 | 15.4 |
| CPU time | 100 | 50.0 | 70.0 | 80.0 | 110.5 | 140.0 | 73.2 | 16.4 |
| CPU / wall | 100 | 7.2 | 10.0 | 11.8 | 15.8 | 20.7 | 10.5 | 2.4 |
| Peak RSS | 100 | 144.3 | 214.9 | 261.2 | 279.6 | 298.4 | 213.4 | 39.5 |
| Idle RSS | 100 | 81.6 | 207.7 | 254.9 | 272.5 | 291.4 | 203.0 | 46.0 |
| Requests | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3338 | 3338 | 3338 | 3338 | 3338 | 3338 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 61306 | 61306 | 61306 | 61306 | 61306 | 61306 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### karl-fail / kitesurf / warm — 100/100 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 100 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 100 | 102.4 | 134.3 | 214.4 | 231.5 | 757.7 | 159.7 | 75.3 |
| Screenshot | 100 | 46.7 | 54.3 | 69.2 | 74.1 | 171.3 | 58.4 | 14.6 |
| Total per visit | 100 | 604.0 | 647.0 | 773.8 | 810.6 | 1618.8 | 687.1 | 115.7 |
| CPU time | 100 | 120.0 | 220.0 | 361.0 | 392.0 | 730.0 | 251.6 | 95.4 |
| CPU / wall | 100 | 19.7 | 33.7 | 47.4 | 49.1 | 70.2 | 35.9 | 8.8 |
| Peak RSS | 100 | 525.8 | 638.0 | 701.4 | 718.9 | 744.4 | 637.9 | 50.2 |
| Idle RSS | 100 | 380.5 | 629.9 | 694.8 | 710.3 | 741.0 | 622.3 | 67.6 |
| Requests | 100 | 9 | 9 | 9 | 9 | 9 | 9 | 0 |
| Observed Content-Length | 100 | 53786 | 53786 | 53786 | 53786 | 53786 | 53786 | 0 |
| DOM elements | 100 | 211 | 211 | 211 | 211 | 211 | 211 | 0 |
| Text chars | 100 | 3353 | 3353 | 3353 | 3353 | 3353 | 3353 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 100 | 133394 | 133394 | 133394 | 133394 | 133394 | 133394 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### rockstar-vi / chrome / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 205.3 | 253.5 | 706.2 | 712.2 | 721.1 | 342.2 | 178.6 |
| Navigation (load) | 25 | 172.6 | 200.4 | 275.4 | 281.7 | 308.3 | 215.1 | 36.9 |
| Screenshot | 25 | 132.1 | 147.6 | 166.2 | 168.9 | 273.7 | 154.7 | 26.2 |
| Total per visit | 25 | 7725.3 | 7915.4 | 8496.5 | 8542.7 | 8619.1 | 8030.6 | 244.3 |
| CPU time | 25 | 6420.0 | 6680.0 | 8590.0 | 8754.0 | 9510.0 | 7066.4 | 890.7 |
| CPU / wall | 25 | 75.4 | 84.8 | 105.5 | 107.6 | 119.2 | 88.0 | 10.7 |
| Peak RSS | 25 | 1397.5 | 2055.0 | 2118.0 | 2132.0 | 2150.9 | 1959.4 | 226.3 |
| Idle RSS | 25 | 267.7 | 320.3 | 322.7 | 322.9 | 324.0 | 302.4 | 24.0 |
| Requests | 25 | 156 | 156 | 156 | 156 | 159 | 156 | 1 |
| Observed Content-Length | 25 | 14459919 | 14459919 | 14459919 | 14459919 | 14459919 | 14459919 | 0 |
| DOM elements | 25 | 1095 | 1095 | 1095 | 1095 | 1095 | 1095 | 0 |
| Text chars | 25 | 2404 | 2404 | 2404 | 2404 | 2404 | 2404 | 0 |
| LCP | 25 | 144.0 | 176.0 | 260.0 | 277.6 | 6528.0 | 441.0 | 1243.0 |
| PNG size | 25 | 1045593 | 1045802 | 1046222 | 1046282 | 1046481 | 1045866 | 214 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 96% · dHash distance to Chrome —/64.

### rockstar-vi / chrome / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 102.8 | 240.9 | 456.4 | 548.1 | 950.2 | 281.8 | 186.6 |
| Screenshot | 25 | 132.5 | 153.6 | 259.5 | 264.5 | 318.9 | 177.2 | 49.0 |
| Total per visit | 25 | 7426.6 | 7648.8 | 8070.3 | 8373.1 | 9735.1 | 7750.4 | 470.8 |
| CPU time | 25 | 5430.0 | 7210.0 | 10578.0 | 11058.0 | 11900.0 | 7799.6 | 2106.1 |
| CPU / wall | 25 | 71.6 | 96.0 | 132.5 | 135.3 | 147.0 | 100.1 | 24.3 |
| Peak RSS | 25 | 1274.4 | 1951.2 | 2042.6 | 2044.0 | 2048.3 | 1834.3 | 240.8 |
| Idle RSS | 25 | 274.5 | 465.8 | 1105.9 | 1174.3 | 2039.8 | 567.2 | 386.0 |
| Requests | 25 | 154 | 154 | 156 | 156 | 156 | 154 | 1 |
| Observed Content-Length | 25 | 3359664 | 3484325 | 14459919 | 14459919 | 14459919 | 5659498 | 4400437 |
| DOM elements | 25 | 1095 | 1095 | 1095 | 1095 | 1095 | 1095 | 0 |
| Text chars | 25 | 2404 | 2404 | 2404 | 2404 | 2404 | 2404 | 0 |
| LCP | 25 | 68.0 | 148.0 | 403.2 | 420.8 | 832.0 | 217.6 | 171.5 |
| PNG size | 25 | 1045585 | 1045845 | 1046719 | 1046944 | 1051145 | 1046233 | 1069 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 96% · dHash distance to Chrome —/64.

### rockstar-vi / firefox / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 464.4 | 596.0 | 853.3 | 994.4 | 1201.2 | 647.9 | 174.5 |
| Navigation (load) | 25 | 345.1 | 376.9 | 437.7 | 472.5 | 660.5 | 398.5 | 61.3 |
| Screenshot | 25 | 60.4 | 64.8 | 72.4 | 79.7 | 83.0 | 66.3 | 5.5 |
| Total per visit | 25 | 5904.4 | 6162.1 | 6478.8 | 6696.0 | 6868.3 | 6182.6 | 248.2 |
| CPU time | 25 | 4900.0 | 5360.0 | 5788.0 | 7192.0 | 8070.0 | 5536.0 | 705.9 |
| CPU / wall | 25 | 80.4 | 87.9 | 93.8 | 112.4 | 119.7 | 89.4 | 9.2 |
| Peak RSS | 25 | 1411.7 | 1473.5 | 1508.8 | 1510.6 | 1515.5 | 1467.7 | 39.0 |
| Idle RSS | 25 | 337.5 | 341.6 | 343.8 | 344.8 | 345.7 | 341.5 | 1.8 |
| Requests | 25 | 158 | 158 | 158 | 158 | 158 | 158 | 0 |
| Observed Content-Length | 25 | 3368445 | 3368454 | 3368478 | 3368478 | 3368478 | 3368458 | 13 |
| DOM elements | 25 | 1096 | 1096 | 1096 | 1096 | 1096 | 1096 | 0 |
| Text chars | 25 | 2208 | 2208 | 2208 | 2208 | 2208 | 2208 | 0 |
| LCP | 25 | 202.0 | 228.0 | 368.0 | 374.8 | 426.0 | 255.6 | 63.5 |
| PNG size | 25 | 1236672 | 1236797 | 1236958 | 1237270 | 1237345 | 1236852 | 161 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 72% · dHash distance to Chrome —/64.

### rockstar-vi / firefox / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 19.9 | 25.1 | 387.3 | 516.7 | 690.6 | 115.3 | 186.4 |
| Screenshot | 25 | 17.6 | 24.2 | 67.1 | 74.2 | 75.9 | 32.9 | 18.7 |
| Total per visit | 25 | 5213.9 | 10522.8 | 10549.6 | 10554.9 | 10561.6 | 9512.9 | 2032.8 |
| CPU time | 25 | 410.0 | 480.0 | 4094.0 | 4510.0 | 4840.0 | 1278.8 | 1528.7 |
| CPU / wall | 25 | 3.9 | 4.6 | 77.9 | 80.3 | 84.9 | 19.8 | 29.7 |
| Peak RSS | 25 | 826.5 | 1094.1 | 1422.1 | 1479.0 | 1509.3 | 1093.6 | 186.1 |
| Idle RSS | 25 | 573.9 | 798.0 | 1102.2 | 1426.0 | 1509.3 | 822.0 | 257.2 |
| Requests | 25 | 1 | 1 | 158 | 158 | 158 | 32 | 63 |
| Observed Content-Length | 25 | 382 | 382 | 3368463 | 3368476 | 3368478 | 673999 | 1347233 |
| DOM elements | 25 | 7 | 7 | 1096 | 1096 | 1096 | 225 | 436 |
| Text chars | 25 | 206 | 206 | 2208 | 2208 | 2208 | 606 | 801 |
| LCP | 25 | 20.0 | 32.0 | 265.0 | 331.0 | 560.0 | 92.4 | 130.7 |
| PNG size | 25 | 27615 | 27982 | 1236837 | 1237006 | 1237048 | 269741 | 483580 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 80% · dHash distance to Chrome —/64.

### rockstar-vi / webkit / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 194.6 | 228.1 | 291.7 | 335.4 | 943.7 | 261.8 | 142.8 |
| Navigation (load) | 25 | 386.9 | 444.1 | 627.8 | 674.8 | 715.4 | 478.3 | 87.8 |
| Screenshot | 25 | 67.3 | 85.8 | 113.5 | 120.3 | 130.0 | 90.8 | 16.3 |
| Total per visit | 25 | 7813.9 | 11253.1 | 11572.0 | 11771.7 | 12841.7 | 9799.2 | 1823.1 |
| CPU time | 25 | 520.0 | 700.0 | 828.0 | 848.0 | 1010.0 | 678.8 | 125.7 |
| CPU / wall | 25 | 6.2 | 6.9 | 7.4 | 7.6 | 7.9 | 7.0 | 0.4 |
| Peak RSS | 25 | 122.0 | 131.8 | 136.0 | 138.1 | 143.3 | 131.8 | 4.2 |
| Idle RSS | 25 | 89.3 | 91.1 | 91.1 | 91.1 | 91.3 | 90.9 | 0.5 |
| Requests | 25 | 155 | 159 | 160 | 160 | 160 | 159 | 2 |
| Observed Content-Length | 25 | 3303090 | 3368922 | 10060073 | 10060073 | 10060073 | 6572569 | 3350714 |
| DOM elements | 25 | 1098 | 1101 | 1101 | 1101 | 1101 | 1100 | 2 |
| Text chars | 25 | 2404 | 2404 | 2404 | 2404 | 2404 | 2404 | 0 |
| LCP | 25 | 384.0 | 440.0 | 538.4 | 594.4 | 616.0 | 458.2 | 62.9 |
| PNG size | 25 | 666192 | 666580 | 1393641 | 1393677 | 1393944 | 1015393 | 363140 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 52% · dHash distance to Chrome —/64.

### rockstar-vi / webkit / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 16.2 | 20.2 | 558.7 | 567.4 | 649.6 | 132.6 | 220.0 |
| Screenshot | 25 | 12.5 | 16.8 | 97.1 | 103.0 | 104.3 | 35.0 | 33.0 |
| Total per visit | 25 | 7710.2 | 10534.5 | 11080.2 | 11417.7 | 11460.9 | 10429.5 | 826.1 |
| CPU time | 25 | 30.0 | 60.0 | 520.0 | 640.0 | 660.0 | 152.8 | 201.5 |
| CPU / wall | 25 | 0.3 | 0.6 | 5.2 | 5.6 | 5.8 | 1.5 | 1.9 |
| Peak RSS | 25 | 79.2 | 133.1 | 143.8 | 144.3 | 144.7 | 130.6 | 16.4 |
| Idle RSS | 25 | 73.5 | 127.4 | 143.0 | 143.8 | 144.2 | 120.5 | 22.5 |
| Requests | 25 | 1 | 1 | 159 | 160 | 160 | 33 | 63 |
| Observed Content-Length | 25 | 382 | 382 | 3368929 | 8721827 | 10060073 | 1209381 | 2827674 |
| DOM elements | 25 | 7 | 7 | 1100 | 1101 | 1101 | 226 | 437 |
| Text chars | 25 | 206 | 206 | 2404 | 2404 | 2404 | 646 | 879 |
| LCP | 25 | 15.0 | 20.0 | 513.6 | 537.6 | 636.0 | 123.2 | 205.0 |
| PNG size | 25 | 42645 | 43168 | 666497 | 1248548 | 1394260 | 225990 | 399014 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 80% · dHash distance to Chrome —/64.

### rockstar-vi / moli / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 110.7 | 116.2 | 124.7 | 132.0 | 141.2 | 118.1 | 6.7 |
| Navigation (load) | 25 | 998.1 | 1070.9 | 1284.2 | 1329.1 | 1435.0 | 1122.0 | 114.4 |
| Screenshot | 25 | 66.9 | 71.7 | 82.9 | 99.0 | 116.2 | 75.3 | 11.1 |
| Total per visit | 25 | 11520.5 | 11717.8 | 11945.6 | 11983.1 | 12027.6 | 11749.6 | 131.1 |
| CPU time | 25 | 2280.0 | 2390.0 | 2756.0 | 2860.0 | 2890.0 | 2474.8 | 178.3 |
| CPU / wall | 25 | 19.5 | 20.4 | 23.2 | 23.9 | 24.8 | 21.1 | 1.4 |
| Peak RSS | 25 | 263.1 | 291.5 | 297.2 | 298.3 | 299.7 | 290.8 | 7.3 |
| Idle RSS | 25 | 11.9 | 44.4 | 44.5 | 44.5 | 44.6 | 34.2 | 14.9 |
| Requests | 25 | 182 | 183 | 183 | 183 | 183 | 183 | 0 |
| Observed Content-Length | 25 | 31715066 | 31724171 | 31724182 | 31724182 | 31724182 | 31723805 | 1784 |
| DOM elements | 25 | 1101 | 1101 | 1101 | 1101 | 1101 | 1101 | 0 |
| Text chars | 25 | 2404 | 2404 | 2404 | 2404 | 2404 | 2404 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 28015 | 28015 | 28015 | 28015 | 28015 | 28015 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### rockstar-vi / moli / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 919.8 | 1049.7 | 2067.1 | 2468.3 | 3311.3 | 1325.8 | 589.0 |
| Screenshot | 25 | 59.9 | 62.4 | 69.6 | 72.9 | 73.7 | 63.9 | 3.9 |
| Total per visit | 25 | 11329.2 | 11549.7 | 12594.4 | 12971.2 | 13760.3 | 11819.3 | 593.1 |
| CPU time | 25 | 2110.0 | 2290.0 | 2632.0 | 2692.0 | 2700.0 | 2344.8 | 172.1 |
| CPU / wall | 25 | 18.4 | 19.6 | 21.3 | 21.4 | 21.5 | 19.8 | 1.0 |
| Peak RSS | 25 | 281.0 | 315.6 | 328.5 | 331.2 | 335.3 | 313.9 | 14.3 |
| Idle RSS | 25 | 44.3 | 284.9 | 302.3 | 303.5 | 307.5 | 237.4 | 97.9 |
| Requests | 25 | 180 | 180 | 183 | 183 | 183 | 181 | 1 |
| Observed Content-Length | 25 | 31706252 | 31830913 | 31840029 | 31840029 | 31840029 | 31786820 | 58067 |
| DOM elements | 25 | 1098 | 1098 | 1101 | 1101 | 1101 | 1099 | 1 |
| Text chars | 25 | 2404 | 2404 | 2404 | 2404 | 2404 | 2404 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 28015 | 28015 | 28015 | 28015 | 28015 | 28015 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.

### rockstar-vi / obscura / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 106.7 | 109.5 | 115.1 | 115.6 | 122.9 | 111.0 | 3.3 |
| Navigation (load) | 25 | 1292.1 | 1401.6 | 1751.9 | 1862.4 | 2160.7 | 1467.9 | 201.5 |
| Screenshot | 25 | 174.7 | 371.9 | 391.7 | 394.6 | 398.3 | 307.5 | 95.4 |
| Total per visit | 25 | 5334.7 | 5893.5 | 12130.8 | 12136.7 | 12143.4 | 7965.2 | 3100.9 |
| CPU time | 25 | 2020.0 | 2190.0 | 6652.0 | 6676.0 | 6680.0 | 3742.8 | 2180.3 |
| CPU / wall | 25 | 35.5 | 38.0 | 55.2 | 55.2 | 55.3 | 43.7 | 8.5 |
| Peak RSS | 25 | 214.6 | 259.9 | 264.2 | 266.1 | 274.7 | 248.8 | 17.0 |
| Idle RSS | 25 | 20.6 | 20.7 | 21.7 | 21.7 | 21.7 | 20.9 | 0.4 |
| Requests | 25 | 187 | 187 | 190 | 196 | 199 | 188 | 3 |
| Observed Content-Length | 25 | 32362194 | 32362194 | 32581251 | 33003995 | 33501326 | 32454493 | 262866 |
| DOM elements | 25 | 1096 | 1096 | 1103 | 1103 | 1103 | 1098 | 3 |
| Text chars | 25 | 2185 | 2208 | 2208 | 2208 | 2208 | 2200 | 11 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 30202 | 1070044 | 1070056 | 1070058 | 1070072 | 695718 | 499107 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 64% · dHash distance to Chrome —/64.

### rockstar-vi / obscura / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 13.8 | 16.3 | 1402.6 | 1417.5 | 1422.2 | 293.6 | 554.8 |
| Screenshot | 25 | 13.4 | 18.8 | 375.8 | 383.5 | 386.4 | 89.6 | 143.4 |
| Total per visit | 25 | 5381.2 | 10375.2 | 10400.8 | 10420.2 | 12265.3 | 9660.4 | 1893.9 |
| CPU time | 25 | 20.0 | 40.0 | 2076.0 | 2096.0 | 10960.0 | 799.6 | 2203.5 |
| CPU / wall | 25 | 0.2 | 0.4 | 38.4 | 38.7 | 89.4 | 10.0 | 21.3 |
| Peak RSS | 25 | 126.8 | 227.3 | 265.3 | 266.5 | 267.3 | 219.1 | 39.4 |
| Idle RSS | 25 | 21.7 | 198.5 | 255.7 | 257.1 | 266.6 | 171.3 | 82.1 |
| Requests | 25 | 1 | 1 | 187 | 187 | 187 | 38 | 74 |
| Observed Content-Length | 25 | 382 | 382 | 32362194 | 32362194 | 32362194 | 6472744 | 12944725 |
| DOM elements | 25 | 7 | 7 | 1096 | 1096 | 1097 | 225 | 436 |
| Text chars | 25 | 206 | 206 | 2208 | 2208 | 2208 | 605 | 799 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 25694 | 26159 | 1070045 | 1070047 | 1070049 | 193294 | 382647 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 36% · dHash distance to Chrome —/64.

### rockstar-vi / oxi / cold — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 13.0 | 14.5 | 73.3 | 81.3 | 91.3 | 26.9 | 25.6 |
| Navigation (load) | 25 | 2253.4 | 2358.2 | 2560.6 | 2644.7 | 8349.4 | 2628.1 | 1172.0 |
| Screenshot | 25 | 123.1 | 138.9 | 152.5 | 156.8 | 171.0 | 139.1 | 11.6 |
| Total per visit | 25 | 12971.4 | 13119.8 | 13310.9 | 13467.8 | 19193.1 | 13383.3 | 1193.5 |
| CPU time | 25 | 1230.0 | 1310.0 | 1366.0 | 1386.0 | 1440.0 | 1310.4 | 53.0 |
| CPU / wall | 25 | 7.5 | 9.9 | 10.3 | 10.4 | 10.4 | 9.8 | 0.6 |
| Peak RSS | 25 | 214.9 | 243.3 | 289.0 | 289.4 | 290.4 | 257.6 | 27.0 |
| Idle RSS | 25 | 22.7 | 22.9 | 23.0 | 23.0 | 23.0 | 22.9 | 0.1 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 1027 | 1027 | 1027 | 1027 | 1027 | 1027 | 0 |
| Text chars | 25 | 1092633 | 1092633 | 1092633 | 1092633 | 1092633 | 1092633 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 615429 | 615429 | 615429 | 615429 | 615429 | 615429 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x11846 · frame consistency 100% · dHash distance to Chrome —/64.

### rockstar-vi / oxi / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 2165.4 | 2457.9 | 7743.3 | 7982.9 | 10798.1 | 3673.5 | 2433.4 |
| Screenshot | 25 | 112.4 | 127.3 | 151.5 | 153.0 | 214.1 | 134.3 | 20.5 |
| Total per visit | 25 | 12760.2 | 13165.5 | 18421.8 | 18737.4 | 21494.2 | 14357.6 | 2442.3 |
| CPU time | 25 | 1210.0 | 1340.0 | 1538.0 | 1598.0 | 2010.0 | 1378.0 | 165.1 |
| CPU / wall | 25 | 6.8 | 9.8 | 10.9 | 11.8 | 14.6 | 9.8 | 1.6 |
| Peak RSS | 25 | 220.3 | 284.9 | 298.2 | 299.8 | 301.0 | 283.4 | 16.5 |
| Idle RSS | 25 | 22.9 | 277.8 | 296.6 | 298.8 | 299.9 | 223.8 | 102.7 |
| Requests | 0 | — | — | — | — | — | — | — |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 1012 | 1012 | 1027 | 1027 | 1027 | 1019 | 7 |
| Text chars | 25 | 1092633 | 1092633 | 1092633 | 1092633 | 1092633 | 1092633 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 615429 | 615429 | 615429 | 615429 | 615429 | 615429 | 0 |
Render: non-blank 100% · complete DOM+text 100% · 1280x11846 · frame consistency 100% · dHash distance to Chrome —/64.

### rockstar-vi / browserr / cold — 24/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 24 | 152.0 | 168.6 | 193.6 | 199.3 | 205.3 | 172.9 | 15.1 |
| Navigation (load) | 24 | 1295.0 | 1502.5 | 3504.6 | 4027.3 | 6528.4 | 2229.6 | 1246.2 |
| Screenshot | 24 | 32.3 | 39.5 | 43.5 | 47.7 | 65.5 | 40.2 | 6.2 |
| Total per visit | 24 | 12148.0 | 12449.1 | 14438.1 | 14945.5 | 17542.7 | 13117.1 | 1279.4 |
| CPU time | 25 | 100.0 | 6610.0 | 10796.0 | 10964.0 | 12120.0 | 7110.0 | 2291.6 |
| CPU / wall | 24 | 38.6 | 52.0 | 82.3 | 85.4 | 89.2 | 56.6 | 13.6 |
| Peak RSS | 24 | 762.1 | 845.0 | 889.0 | 896.0 | 960.9 | 843.5 | 43.7 |
| Idle RSS | 24 | 55.1 | 58.3 | 58.6 | 58.6 | 58.8 | 57.6 | 1.3 |
| Requests | 24 | 2 | 2 | 2 | 2 | 2 | 2 | 0 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 24 | 1098 | 1098 | 1098 | 1098 | 1098 | 1098 | 0 |
| Text chars | 24 | 2431 | 2431 | 2431 | 2431 | 2431 | 2431 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 24 | 128679 | 129174 | 130059 | 130119 | 130168 | 129379 | 472 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 63% · dHash distance to Chrome —/64.

Top errors:
- 1× `browserr daemon did not become ready`

### rockstar-vi / browserr / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 205.9 | 633.3 | 1586.5 | 1878.8 | 2066.8 | 724.1 | 584.0 |
| Screenshot | 25 | 17.8 | 40.0 | 51.5 | 55.9 | 70.1 | 39.7 | 9.9 |
| Total per visit | 25 | 10735.3 | 11189.8 | 12130.6 | 12503.8 | 12721.3 | 11331.9 | 572.5 |
| CPU time | 25 | 130.0 | 3340.0 | 7572.0 | 9696.0 | 10080.0 | 2997.2 | 3252.3 |
| CPU / wall | 25 | 1.2 | 28.8 | 65.3 | 77.7 | 80.1 | 25.2 | 26.6 |
| Peak RSS | 25 | 97.7 | 759.3 | 1378.9 | 1454.5 | 1593.8 | 772.0 | 439.3 |
| Idle RSS | 25 | 74.5 | 685.6 | 1101.5 | 1209.1 | 1336.7 | 533.0 | 417.1 |
| Requests | 25 | 0 | 0 | 2 | 2 | 2 | 0 | 1 |
| Observed Content-Length | 0 | — | — | — | — | — | — | — |
| DOM elements | 25 | 7 | 1095 | 1098 | 1098 | 1098 | 573 | 544 |
| Text chars | 25 | 206 | 2431 | 2431 | 2431 | 2431 | 1363 | 1112 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 21752 | 129098 | 129967 | 130086 | 130188 | 78015 | 53910 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 48% · dHash distance to Chrome —/64.

### rockstar-vi / kitesurf / warm — 25/25 ok

| Metric | n | min | p50 | p90 | p95 | max | mean | σ |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| Startup | 25 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Navigation (load) | 25 | 1427.5 | 1588.6 | 2004.2 | 2078.9 | 2304.2 | 1688.7 | 239.7 |
| Screenshot | 25 | 84.3 | 96.8 | 108.8 | 113.7 | 143.2 | 99.2 | 11.3 |
| Total per visit | 25 | 11825.2 | 12022.9 | 12471.4 | 12528.5 | 12697.0 | 12108.3 | 244.7 |
| CPU time | 25 | 3810.0 | 4020.0 | 4584.0 | 4676.0 | 4700.0 | 4134.4 | 267.6 |
| CPU / wall | 25 | 30.7 | 33.5 | 36.9 | 37.4 | 37.5 | 34.1 | 1.8 |
| Peak RSS | 25 | 769.2 | 868.4 | 907.0 | 910.2 | 939.2 | 862.9 | 37.1 |
| Idle RSS | 25 | 398.8 | 832.2 | 873.8 | 894.0 | 907.6 | 748.9 | 172.5 |
| Requests | 25 | 154 | 154 | 154 | 154 | 155 | 154 | 0 |
| Observed Content-Length | 25 | 4071239 | 4193793 | 4193793 | 4193793 | 4193793 | 4169282 | 49022 |
| DOM elements | 25 | 1100 | 1100 | 1100 | 1100 | 1100 | 1100 | 0 |
| Text chars | 25 | 2185 | 2185 | 2185 | 2185 | 2185 | 2185 | 0 |
| LCP | 0 | — | — | — | — | — | — | — |
| PNG size | 25 | 64476 | 64720 | 67577 | 67780 | 67893 | 65359 | 1224 |
Render: non-blank 100% · complete DOM+text 100% · 1280x800 · frame consistency 100% · dHash distance to Chrome —/64.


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
