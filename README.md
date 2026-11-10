<p align="left">
  <a href="https://bruce12-glitch.github.io/DeepInference/">
    <img src="./public/brand/wordmark.svg" alt="deepinference" height="48" />
  </a>
</p>

# DeepInference

**Ultra-fast inference optimized for your workload.**

DeepInference helps AI companies, model builders, and infrastructure teams improve latency, GPU memory utilization, and serving capacity across production LLM workloads.

---

## Live Deployment Links

- **GitHub Pages (Direct Live Site):** [https://bruce12-glitch.github.io/DeepInference/](https://bruce12-glitch.github.io/DeepInference/)
- **Cloud Run Preview:** [https://ais-pre-ukvwc3ikx3vd34asiultbl-862876828402.asia-east1.run.app](https://ais-pre-ukvwc3ikx3vd34asiultbl-862876828402.asia-east1.run.app)
- **GitHub Repository:** [https://github.com/bruce12-glitch/DeepInference](https://github.com/bruce12-glitch/DeepInference)

---

## Key Features & Interactive Engineering Visuals

1. **Full-Bleed Interactive WebGL Alpine Lake Hero (`src/components/ThreeRiverLandscape.tsx`)**
   - Real-time 2D wave-equation ping-pong framebuffer (FBO) water simulation with perspective-correct ambient swell, dynamic normal-map refraction, mist drift, and raindrop ripples.
   - **Ripple-Coupled Button Edge Illumination (`src/utils/waterRippleMath.ts`):** Touching or moving across the lake water excites a monochrome optical highlight along the edges of primary/secondary CTA buttons (`--ripple-energy`, `--ripple-glow-intensity`, `--ripple-angle`) that smoothly decays as the water settles.

2. **Four Animated Architectural Inference Cards (`src/components/IsoquantEngineeringSection.tsx`)**
   - **01 / Model — Architecture-aware optimization (`1.9× Prefill & attention density`):** 3D isometric Transformer attention block with a 4×4 causal attention mask, mixed-precision `FP16` / `FP8` / `INT4` pulsing cells, animated token rails, scanning ruler ticks, and interactive tag focus (`Model architecture` / `Mixed precision`).
   - **02 / Compute — GPU performance engineering (`89% HBM3e bandwidth utilization`):** `HBM3e` → `SRAM` data bus feeding a 16×5 GPU Streaming Multiprocessor tensor core matrix with fused-wavefront kernel execution (`TENSOR CORE` / `FUSED WAVE` / `COALESCED`).
   - **03 / Decoding — Accelerated decoding (`3.1× Inter-token speedup`):** Speculative decoding draft tree branching from a root prompt token through verification junction nodes into a verified high-speed output token stream (`ACCEPTED` / `DRAFT STEP` / `PRUNED`).
   - **04 / Serving — Workload-aware orchestration (`-64% P99 tail latency under load`):** Concurrent request streams with variable context lengths routing through a PagedAttention KV-cache and load balancer into evenly paced output streams (`PREFIX HIT` / `PAGED KV` / `SCHEDULED`).

3. **Animated 3-Stage Self-Optimizing Inference Pipeline (`#self-optimizing`)**
   - **01 / CONNECT (`Your workload`):** 3-layer stacked workload cards with staggered horizontal scanning sweep animations.
   - **02 / EVALUATE & IMPROVE (`deepinference`):** Dual 5×5 evaluation and stacked specialist matrices with a continuous vertical laser scanline, animated bus packets, cycling capability tags (`evals · configs · optimizations · trained specialists · and more`), live count-up telemetry (`TTFT`, `TOK/S`, `% MATCH`), and a 360° pass-cycle control.
   - **03 / DEPLOY WINNERS (`Your best-fit model`):** Multi-density winner matrix with pulsing verification status.

4. **Animated Serving Stack Path & Interactive KV Cache Calculator (`src/components/OptimizationFocus.tsx`, `src/components/CacheLab.tsx`)**
   - Animated **`INSIDE THE SERVING STACK`** request path (`01 Prefill` parallel token bars, `02 KV cache` 12-block PagedAttention matrix, and `03 Decode` streaming token bars) with travelling inter-stage data packets.
   - Interactive **KV Cache Memory Calculator** for estimating per-request and concurrent GPU memory footprints across GQA/MHA attention geometries, context lengths (`4K`–`128K`), and KV precisions (`16-bit` / `8-bit`).

5. **Closing Atmospheric Banner & Three.js High-Density Micro-Dot Inference Wave Wordmark (`src/components/ThreeDotMatrixWordmark.tsx`)**
   - **`Faster inference. Better economics.`** full-bleed closing section with atmospheric alpine river imagery, diagonal rain streaks, water shimmer, and the split-monolith reflection motif.
   - **Three.js Micro-Dot Wordmark:** Super-samples offscreen typography (`deepinference`) into a high-density 3D `THREE.Points` grid driven by a custom GLSL shader that sweeps a sharp leading inference wavefront with exponential tail decay from left to right.

---

## Project Structure

```text
├── public/
│   └── assets/aistudio/
│       ├── animated-lake.jpg        # Full-bleed hero WebGL alpine lake texture
│       └── economics-river-bg.png   # Closing banner atmospheric river texture
├── src/
│   ├── components/
│   │   ├── Brand.tsx                      # Monochrome split-square geometric mark & wordmark
│   │   ├── CacheLab.tsx                   # Interactive KV cache GPU memory calculator
│   │   ├── ContactDialog.tsx              # Accessible workload inquiry & email draft modal
│   │   ├── IsoquantEngineeringSection.tsx # Benchmark scorecard, 4 animated SVG cards, 3-stage pipeline
│   │   ├── OptimizationFocus.tsx          # Animated "Inside the serving stack" request path
│   │   ├── SiteHeader.tsx                 # Fixed monochrome header & mobile navigation
│   │   ├── ThreeDotMatrixWordmark.tsx     # Three.js high-density micro-dot inference wave wordmark
│   │   └── ThreeRiverLandscape.tsx        # WebGL 2D wave-equation lake simulation & button glow sync
│   ├── utils/
│   │   ├── waterRippleMath.ts             # Decoupled 2D ripple physics & button edge glow math
│   │   └── waterRippleMath.test.ts        # Node test suite for ripple physics & glow variables
│   ├── App.tsx                            # Main application layout & sections
│   ├── index.css                          # Monochrome dark theme tokens, layout, & keyframe animations
│   └── main.tsx                           # React DOM entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Local Development & Verification

### 1. Install dependencies & run the dev server
```bash
npm install
npm run dev
```
The development server starts on `http://localhost:3000`.

### 2. Run typecheck, unit tests, and production build
```bash
npm run lint
npx tsx --test src/utils/*.test.ts
npm run build
```

### 3. Deploy to GitHub Pages
The Vite configuration uses `base: './'` so the static bundle in `dist/` works seamlessly on both root domains and GitHub Pages project subpaths (`/DeepInference/`):
```bash
npm run build
```
Live GitHub Pages URL: **[https://bruce12-glitch.github.io/DeepInference/](https://bruce12-glitch.github.io/DeepInference/)**
