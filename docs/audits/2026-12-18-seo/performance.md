# Final laboratory comparisons

Protected incumbent and candidate, three navigations per cell in fresh Chromium contexts. TTFB and LCP are milliseconds. CLS is unitless. Each arrow shows incumbent to candidate. The original production-domain run is retained separately.

| Entry | Width | Median TTFB | Median LCP | Median CLS |
| --- | ---: | ---: | ---: | ---: |
| Shared team → board | 390 | 36.1 → 61.3 | 956 → 732 | 0.2855 → 0.0000 |
| Dated pitcher workload | 390 | 95.6 → 124.8 | 472 → 1544 | 0.2217 → 0.0000 |
| Team archive | 390 | 36.6 → 59.9 | 496 → 432 | 0.3812 → 0.0000 |
| Methodology | 390 | 144.9 → 117.2 | 540 → 388 | 0.0000 → 0.0000 |
| Shared team → board | 1440 | 39.4 → 62.7 | 392 → 688 | 0.5557 → 0.0086 |
| Dated pitcher workload | 1440 | 112.0 → 125.7 | 472 → 500 | 0.1268 → 0.0000 |
| Team archive | 1440 | 35.6 → 53.9 | 1000 → 924 | 0.4941 → 0.0000 |
| Methodology | 1440 | 93.5 → 110.6 | 484 → 448 | 0.0000 → 0.0000 |

No run recorded horizontal overflow, an uncaught page exception, or an unsuccessful workload-to-Game Log interaction. The highest final median CLS was 0.0086. The largest DOM shifts on the incumbent came from the footer, the archive coverage controls and the roster and collective relief sections. The candidate reserves space where those elements load.

Median LCP increased for dated pitcher workload at 390 pixels (472 → 1544 ms), shared team → board at 1440 pixels (392 → 688 ms), dated pitcher workload at 1440 pixels (472 → 500 ms). The incumbent desktop board and mobile pitcher reported transient footer copy as their LCP element. The candidate LCP element was roster or selected-period research. These are real changes in the reported metric. A blanket no-regression claim would exceed the evidence.

| Visible research milestone (ms) | Width | Incumbent | Candidate |
| --- | ---: | ---: | ---: |
| First frame observing the visible pitcher name | 390 | 1407 | 296 |
| First frame observing selected profile tab | 390 | 1407 | 1532 |
| First frame observing dated roster text | 390 | 730 | 571 |
| First frame observing the visible pitcher name | 1440 | 1498 | 273 |
| First frame observing selected profile tab | 1440 | 1498 | 1621 |
| First frame observing dated roster text | 1440 | 670 | 711 |

These smaller milestone series use DOM observation on the next animation frame. They do not measure field INP. The board milestone compares the protected incumbent with the final staged deployment dpl_CqX4mPaLek1zAGa8t6XC2bsDNgAH. The mobile browser uses a 390-pixel viewport without network or CPU throttling. Each visit observes 4.5 seconds before the follow-up interaction.

[Original live production observations](performance-before.json) · [Incumbent with LCP attribution](performance-incumbent-attributed.json) · [Final staged observations](performance-final.json) · [Board incumbent](board-ready-incumbent.json) · [Board candidate](board-ready-candidate.json) · [Field availability](field-availability.json)
