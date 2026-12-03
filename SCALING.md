# Parallel-session capacity estimates

These estimates model isolated warm browser processes taking back-to-back visits at their measured serial pace. The budget reserves 4 GiB and 20% of host CPU for headroom, leaving **12 GiB and 8 CPU cores** on this host.

Measured results on karl.fail: [isolated processes](results/CONCURRENCY.md) · [Kitesurf shared server](results/CONCURRENCY-KITESURF.md)

## karl-fail

| Browser | Visual evidence | Estimated sessions | RAM limit | CPU limit | p95 RSS (MiB) | Mean CPU (ms/visit) | Modeled visits/s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| webkit | Heuristic only | 96 | 96 | 130 | 128.0 | 34.0 | 173.2 |
| obscura | Heuristic only | 55 | 157 | 55 | 77.9 | 54.3 | 145.9 |
| browserr | Heuristic only | 43 | 43 | 76 | 279.6 | 73.2 | 61.6 |
| chrome | Heuristic only | 9 | 17 | 9 | 693.1 | 378.3 | 20.2 |
| firefox | Heuristic only | 8 | 9 | 8 | 1244.4 | 505.6 | 14.6 |

## google-de

| Browser | Visual evidence | Estimated sessions | RAM limit | CPU limit | p95 RSS (MiB) | Mean CPU (ms/visit) | Modeled visits/s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| webkit | Heuristic only | 92 | 92 | 109 | 133.1 | 62.4 | 108.0 |
| browserr | Heuristic only | 19 | 26 | 19 | 469.7 | 439.2 | 17.9 |
| obscura | Heuristic only | 11 | 88 | 11 | 138.4 | 620.8 | 12.6 |
| chrome | Heuristic only | 8 | 16 | 8 | 745.4 | 662.0 | 11.6 |
| firefox | Heuristic only | 6 | 9 | 6 | 1259.9 | 1032.0 | 6.9 |

## deutsche-rentenversicherung

| Browser | Visual evidence | Estimated sessions | RAM limit | CPU limit | p95 RSS (MiB) | Mean CPU (ms/visit) | Modeled visits/s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| webkit | Heuristic only | 90 | 90 | 120 | 135.4 | 58.8 | 101.4 |
| chrome | Heuristic only | 8 | 16 | 8 | 764.8 | 671.2 | 10.8 |
| firefox | Heuristic only | 6 | 9 | 6 | 1251.3 | 868.4 | 8.9 |

## rockstar-vi

| Browser | Visual evidence | Estimated sessions | RAM limit | CPU limit | p95 RSS (MiB) | Mean CPU (ms/visit) | Modeled visits/s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| chrome | Heuristic only | 6 | 6 | 7 | 2044.0 | 7799.6 | 0.8 |

## Calculation and limits

- **RAM limit** = available MiB ÷ p95 peak RSS per visit. **CPU limit** = available cores × mean visit time ÷ mean CPU time per visit. Estimated sessions use the lower limit, rounded down.
- **Visits/s** divides estimated sessions by mean seconds per visit. It assumes independent jobs and sustained single-session timing. The measured benchmark was serial.
- Warm comparisons use 1280×800 captures and complete resource samples. Kitesurf uses a shared server. OxiBrowser cohorts with different capture dimensions have different screenshot workloads.
- Measurements come from groups that passed the render heuristic and had no documented visual failure. “Samples passed” means a manual review of saved frames. “Heuristic only” can include incomplete visual renders.
- Sampled RSS can miss spikes and counts shared resident pages per process. CPU sampling can miss brief helpers. Network bottlenecks, memory pressure under load, and shared-browser concurrency require separate measurement.
