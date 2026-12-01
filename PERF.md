# Performance Budgets & Experiment Ledger (`shipping-label-tool`)

## Target Budgets (Client-Side GitHub Pages Web App)
- **Initial JS Payload:** Well under 200 KB gzipped across active entry scripts (`workbench.js`, `meesho-optimizer.js`, `meesho-image-lab.js`).
- **Stylesheet Payload:** Compact CSS (`premium.css` + page styles) with `content-visibility: auto` and `contain-intrinsic-size: auto 24rem` on dense off-screen label/variant grids (restored to `visible` in `@media print`).
- **Interaction Responsiveness (INP):** Avoid long synchronous main-thread loops during multi-variant generation or batch label sheets; re-measure under identical conditions before keeping changes.

## Measurement Protocol
1. **Baseline:** Measure on local HTTP serve (`npx --yes serve . -l 4173`) before changing code—record load/render timing and main-thread task durations.
2. **Isolate:** Change one optimization at a time so effects are attributable.
3. **Verify (Keep vs. Revert):** Keep only changes that beat run-to-run noise without breaking tests; revert neutral or regressive changes.

## Experiment Ledger

| Idea | Baseline -> Result | Verdict | Why |
| :--- | :--- | :--- | :--- |
| `content-visibility: auto` + `contain-intrinsic-size` on off-screen grids (`premium.css`) | Unmeasured static audit -> CSS rule added with `@media print` reset | kept (pending browser trace) | Defers off-screen grid layout/paint while preserving full print output; verify with DevTools trace |
| Network-first app asset caching + old-cache cleanup (`sw.js`) | Unmeasured static audit -> `shipping-label-studio-v2026.12.01` with offline fallback | kept (pending browser trace) | Prevents stale HTML/JS/CSS after `publish-pages.yml` while keeping offline fallback |
