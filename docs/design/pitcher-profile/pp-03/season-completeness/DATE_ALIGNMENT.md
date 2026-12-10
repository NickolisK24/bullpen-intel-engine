# Native workload date alignment

The selected date sat seven pixels higher than the adjacent filter text in WebKit. The workload date input now centers its native value vertically with flex alignment and removes the WebKit value box's default margin. It retains its native date type, left alignment, accessible label, 40 px control height and existing padding. Filter logic, date constraints, URL updates and browser history use the existing handlers.

| Rendered control | Before, occupied pixel rows | After, occupied pixel rows |
|---|---:|---:|
| Mobile WebKit date | 7–18 | 14–25 |
| Adjacent mobile WebKit select | 14–26 | 14–26 |
| Desktop WebKit date | 7–18 | 14–25 |
| Desktop Chromium date | 14–25 | 14–25 |

The mobile WebKit run used the iPhone 13 device profile on macOS. The date glyphs started at x=12 before and after. A native picker wheel on physical iOS remains untested. The added browser test measures rendered glyphs inside the actual input. The focused WebKit regression passed, the 19 Chromium pitcher-profile tests passed, and the before/after production builds succeeded.

[Mobile WebKit before](before-webkit-mobile0.png) · [Mobile WebKit after](after-webkit-mobile0.png) · [Neighboring select](after-webkit-mobile1.png)
