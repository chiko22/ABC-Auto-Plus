# SEO stage 4: measured performance

Local Chrome/Playwright laboratory run, 2026-12-23 Asia/Bishkek. Same mobile viewport 390 x 844, DPR 2, fresh context, cache disabled, 1.6 Mbit/s download, 0.75 Mbit/s upload, 150 ms latency and 4x CPU slowdown. Reduced motion. Main page median of three samples; catalog and car detail one sample each. Transfer is Navigation/Resource Timing transferSize through load, interactive mount and the following 1.4 seconds (decimal kB). Baseline used identity HTTP; after includes Brotli/gzip when accepted; identity control separates the asset/layout changes from HTTP compression. No live domain, field data or Lighthouse rating claimed.

| Route | LCP before / after / identity, s | Load before / after, s | Transfer before / after / identity, kB | Requests before / after | CLS before / after |
|---|---:|---:|---:|---:|---:|
| / | 6.70 / 2.26 / 4.59 | 11.86 / 4.40 | 2344 / 654 / 1159 | 51 / 18 | 0.00000 / 0.00000 |
| /catalog/ | 9.16 / 2.94 / 5.30 | 9.36 / 2.95 | 2065 / 411 / 896 | 51 / 14 | 0.00003 / 0.00003 |
| /car/skoda-octavia/ | 4.16 / 2.88 / 4.10 | 5.41 / 3.26 | 971 / 476 / 973 | 17 / 17 | 0.68465 / 0.00008 |

- Hero artwork: lossless WebP for transparent vehicles; mobile variants only where smaller; skyline encoded WebP with quality 91/87. Original transparent pixels are not stretched. Desktop hero file set 1,964,738 -> 1,171,688 bytes (+489,616 bytes optional mobile variants). SVG brand marks remain transparent; 1,158,902 -> 714,450 bytes. Source originals retained in the working audit backup, not release assets.
- Mobile static pages use picture media selection: no brand icon requests when the design specifies a text-only brand directory, with or without JavaScript.
- The initial route chunk is resolved before replacing the static document; direct model pages stay readable on slow connections. In-app navigation retains lazy loading.
- Local static preview negotiates Brotli/gzip for text, caches fingerprinted JS/CSS/fonts, and marks mutable assets and HTML no-cache. Configure equivalent compression/cache rules at the eventual hosting provider; the local server is not a production hosting deployment.

## Reproduce

Run npm run build:seo, then npm run qa:performance and npm run measure:performance. CHROMIUM_BIN can point to an installed Chrome. Set ABC_PERF_IDENTITY=1 to disable server compression; ABC_PERF_LABEL selects the output report name. The script writes JSON and screenshots under .fig-audit-local/performance by default; ABC_PERF_DIR can override it.

The compressed homepage median LCP is 2.26 s (before 6.70 s); catalog and model remain around 2.9 s in this lab, so verify real hosting and field metrics after launch. The long-task metric is a local observation, not INP.
