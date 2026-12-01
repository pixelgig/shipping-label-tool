# Performance & Optimization Ledger (`shipping-label-tool`)

Tracks performance experiments, bottlenecks, budgets, and verification verdicts for `pixelgig/shipping-label-tool` (GitHub Pages client-side app).

## Target Budgets (Client-Side Web App)
* **INP (Interaction to Next Paint):** ≤ 200ms (avoid blocking the main thread during 12–36 image variant generation or batch A4 label layout)
* **CLS (Cumulative Layout Shift):** ≤ 0.1 (keep intrinsic sizing on off-screen label/variant grids; avoid layout shifts when switching photos or quotes)
* **LCP (Largest Contentful Paint):** ≤ 2.5s on typical connections

## Optimization Ledger

| Attempt / Area | Baseline → Result | Verdict | Rationale & Guardrail |
| :--- | :--- | :--- | :--- |
| CSS `.deferred-label-grid` & `.deferred-variant-grid` with `content-visibility: auto` + `contain-intrinsic-size: auto 24rem` | Static audit → `eb47c4a8` pushed to `main` (pending real-browser trace) | **kept** | Defers off-screen layout/paint work on multi-label/variant grids and resets to `visible` in `@media print` so print output is never clipped. |
| Service Worker `sw.js` network-first for HTML/JS/CSS/manifest + stale cache deletion on `activate` | Static audit → `7af391f4` pushed to `main` (pending real-browser trace) | **kept** | Eliminates stale cached bundles after `publish-pages.yml` deploys while retaining offline fallback for `CORE_ASSETS`. |
| Main-thread task yielding (`scheduler.yield` with `setTimeout` fallback) before runtime trace | Not yet measured in browser trace | **deferred** | Per `performance-optimization`, measure main-thread long tasks (>50ms) in Chrome DevTools / trace first before adding runtime loop wrappers. |

## Verification Notes
* Repository code and CI checks (`tests/image-lab.test.cjs`) were inspected/updated on `main`, while live Chrome DevTools / Lighthouse traces have not yet been captured in this environment. Re-measure before and after any future runtime loop optimization and discard neutral changes.
