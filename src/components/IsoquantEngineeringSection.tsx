import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

interface StackLayerCard {
  index: string;
  code: string;
  statTarget: number;
  statPrefix?: string;
  statSuffix: string;
  statDecimals: number;
  statLabel: string;
  title: string;
  subtitle: string;
  tags: [
    { label: string; focus: "arch" | "prec" },
    { label: string; focus: "arch" | "prec" },
  ];
  detailMetrics: {
    gain: string;
    mechanism: string;
  };
}

const STACK_CARDS: StackLayerCard[] = [
  {
    index: "01",
    code: "01 / Model",
    statTarget: 1.9,
    statSuffix: "×",
    statDecimals: 1,
    statLabel: "Prefill & attention density",
    title: "Architecture-aware optimization",
    subtitle: "Execution tuned to the architecture of each model.",
    tags: [
      { label: "Model architecture", focus: "arch" },
      { label: "Mixed precision", focus: "prec" },
    ],
    detailMetrics: {
      gain: "FP16 / FP8 / INT4 Mixed Precision",
      mechanism:
        "Layer-wise sensitivity profiling preserves attention sink and diagonal query-key fidelity in FP16/FP8 while quantizing feed-forward projections and KV blocks to INT4.",
    },
  },
  {
    index: "02",
    code: "02 / Compute",
    statTarget: 89,
    statSuffix: "%",
    statDecimals: 0,
    statLabel: "HBM3e bandwidth utilization",
    title: "GPU performance engineering",
    subtitle: "More useful work through kernel and memory engineering.",
    tags: [
      { label: "Kernel optimization", focus: "arch" },
      { label: "Memory optimization", focus: "prec" },
    ],
    detailMetrics: {
      gain: "Fused Triton & CUTLASS Kernels",
      mechanism:
        "Warp-specialized persistent kernels eliminate intermediate DRAM round-trips across RMSNorm, QKV projection, RoPE, and FlashAttention.",
    },
  },
  {
    index: "03",
    code: "03 / Decoding",
    statTarget: 3.1,
    statSuffix: "×",
    statDecimals: 1,
    statLabel: "Inter-token speedup",
    title: "Accelerated decoding",
    subtitle: "A faster path from computation to generated tokens.",
    tags: [
      { label: "Speculative decoding", focus: "arch" },
      { label: "Decode optimization", focus: "prec" },
    ],
    detailMetrics: {
      gain: "Multi-Branch Draft Verification",
      mechanism:
        "Tree-structured speculative draft verification validates up to 6 candidate tokens in a single target-model forward pass without output degradation.",
    },
  },
  {
    index: "04",
    code: "04 / Serving",
    statTarget: 64,
    statPrefix: "-",
    statSuffix: "%",
    statDecimals: 0,
    statLabel: "P99 tail latency under load",
    title: "Workload-aware orchestration",
    subtitle: "Serving engineered for long context and concurrent traffic.",
    tags: [
      { label: "KV cache", focus: "arch" },
      { label: "Load balancing", focus: "prec" },
    ],
    detailMetrics: {
      gain: "Disaggregated Prefill & Page-EntroKV",
      mechanism:
        "Prefix-aware routing and entropy-weighted KV page eviction prevent head-of-line blocking across 128k+ token contexts and bursty concurrent traffic.",
    },
  },
];

const SCORECARD_METRICS = [
  {
    value: "452",
    unit: "ms",
    caption: "TIME TO FIRST TOKEN · P50",
  },
  {
    value: "2.3",
    unit: "sec",
    caption: "END-TO-END LATENCY · 512 TOKENS",
  },
  {
    value: "158.9",
    unit: "tok/s",
    caption: "OUTPUT THROUGHPUT · PER STREAM",
  },
];

const BENCHMARK_TTFT = [
  { name: "DeepInference", tag: "OUR ENGINE", value: "452 ms", pct: 34, isOurs: true },
  { name: "Baseline vLLM (BF16)", tag: "", value: "890 ms", pct: 68, isOurs: false },
  { name: "Standard TensorRT-LLM", tag: "", value: "1,120 ms", pct: 85, isOurs: false },
  { name: "Unoptimized PyTorch Serve", tag: "", value: "1,310 ms", pct: 100, isOurs: false },
];

const BENCHMARK_THROUGHPUT = [
  { name: "DeepInference", tag: "OUR ENGINE", value: "158.9 tok/s", pct: 100, isOurs: true },
  { name: "Standard TensorRT-LLM", tag: "", value: "104.2 tok/s", pct: 66, isOurs: false },
  { name: "Baseline vLLM (BF16)", tag: "", value: "82.5 tok/s", pct: 52, isOurs: false },
  { name: "Unoptimized PyTorch Serve", tag: "", value: "49.0 tok/s", pct: 31, isOurs: false },
];

interface OptimizationPass {
  label: string;
  ttft: number;
  toks: number;
  match: number;
  tagIndex: number;
  evalPattern: number[];
  specPattern: number[];
  winnerDensity: number[];
}

const OPTIMIZATION_PASSES: OptimizationPass[] = [
  {
    label: "PASS 01 · BASELINE & EVAL HARNESS",
    ttft: 452,
    toks: 158.9,
    match: 99.4,
    tagIndex: 0,
    evalPattern: [1, 7, 13, 16, 22],
    specPattern: [2, 6, 12, 18, 23],
    winnerDensity: [
      2, 1, 2, 1, 2,
      1, 2, 1, 2, 1,
      2, 1, 2, 1, 2,
      1, 2, 2, 1, 1,
      1, 2, 1, 2, 1,
    ],
  },
  {
    label: "PASS 02 · KV-CACHE & ATTN CONFIGS",
    ttft: 214,
    toks: 328.4,
    match: 99.6,
    tagIndex: 1,
    evalPattern: [0, 6, 12, 18, 24],
    specPattern: [1, 7, 11, 17, 22, 24],
    winnerDensity: [
      2, 2, 1, 2, 2,
      1, 2, 2, 2, 1,
      2, 1, 2, 2, 2,
      1, 2, 2, 1, 2,
      2, 2, 1, 2, 2,
    ],
  },
  {
    label: "PASS 03 · KERNEL & QUANTIZATION TUNING",
    ttft: 112,
    toks: 546.2,
    match: 99.8,
    tagIndex: 2,
    evalPattern: [2, 5, 13, 15, 21, 23],
    specPattern: [0, 3, 7, 12, 16, 19, 22],
    winnerDensity: [
      2, 2, 2, 1, 2,
      2, 2, 1, 2, 2,
      2, 1, 2, 2, 2,
      1, 2, 2, 2, 2,
      2, 2, 2, 2, 1,
    ],
  },
  {
    label: "PASS 04 · TRAINED SPECIALIST ROUTING",
    ttft: 64,
    toks: 792.5,
    match: 99.9,
    tagIndex: 3,
    evalPattern: [1, 4, 8, 12, 17, 20, 23],
    specPattern: [2, 6, 8, 12, 14, 18, 22, 24],
    winnerDensity: [
      2, 2, 2, 2, 2,
      2, 3, 2, 3, 2,
      2, 2, 3, 2, 2,
      2, 3, 2, 3, 2,
      2, 2, 2, 2, 2,
    ],
  },
];

// Shared outer blueprint frame (corner brackets + 25 ruler ticks + scanning markers)
function DiagramFrame() {
  return (
    <g className="iso-diag-frame">
      <path
        className="wire"
        d="M10 28V14H24M536 14H550V28M550 272V286H536M24 286H10V272"
        opacity="0.8"
      />
      {Array.from({ length: 25 }).map((_, i) => {
        const x = 40 + i * 20;
        const L = i % 5 ? 4 : 8;
        return (
          <g key={x}>
            <line className="tick" x1={x} x2={x} y1={20} y2={20 + L} />
            <line className="tick" x1={x} x2={x} y1={280} y2={280 - L} />
          </g>
        );
      })}
      <rect className="scan" x="39" y="19" width="2" height="9" />
      <rect className="scan b" x="39" y="272" width="2" height="9" />
    </g>
  );
}

// ============================================================================
// CARD 01 / MODEL — Architecture-aware optimization (from inference-card.html)
// ============================================================================
function SchematicModel() {
  const queueLines: [number, number, number][] = [
    [100, 44, 98],
    [112, 60, 98],
    [198, 60, 98],
    [210, 44, 98],
    [100, 462, 516],
    [112, 462, 498],
    [198, 462, 498],
    [210, 462, 516],
  ];

  const causalCells: { r: number; c: number; cx: number; cy: number; isMask: boolean; lv: number; delay: string }[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const cx = 230 + 30 * c;
      const cy = 110 + 30 * r;
      const isMask = c > r;
      const lv = c === r ? 0 : c === 0 ? 1 : 2;
      causalCells.push({
        r,
        c,
        cx,
        cy,
        isMask,
        lv,
        delay: ((r + c) * 0.12).toFixed(2),
      });
    }
  }

  return (
    <svg
      viewBox="0 0 560 300"
      className="iso-schematic"
      role="img"
      aria-label="Prompt tokens stream into a transformer block drawn as a cube. Its front face shows a causal attention grid with mixed-precision cells; results stream out to the right."
    >
      <DiagramFrame />

      {/* Decorative request queue lines */}
      <g>
        {queueLines.map(([y, a, b], i) => (
          <line
            key={i}
            className="shimmer"
            x1={a}
            x2={b}
            y1={y}
            y2={y}
            style={{ animationDelay: `${(-i * 0.37).toFixed(2)}s` }}
          />
        ))}
      </g>

      {/* Input / Output rails */}
      <g>
        <path className="dim" d="M40 155H110L140 125H215" />
        <path className="dim" d="M40 155H215" />
        <path className="dim" d="M40 155H110L140 185H215" />
        <path className="flow" d="M40 155H110L140 125H215" />
        <path className="flow" d="M40 155H215" />
        <path className="flow" d="M40 155H110L140 185H215" />

        <path className="dim" d="M335 125H395L425 155H520" />
        <path className="dim" d="M335 155H520" />
        <path className="dim" d="M335 185H395L425 155H520" />
        <path className="flow out" d="M335 125H395L425 155H520" />
        <path className="flow out" d="M335 155H520" />
        <path className="flow out" d="M335 185H395L425 155H520" />

        {/* Junction nodes where rails meet the cube */}
        {[125, 155, 185].map((y, i) =>
          [213, 333].map((x) => (
            <rect
              key={`${x}-${y}`}
              className="node"
              x={x}
              y={y - 2}
              width="4"
              height="4"
              style={{ animationDelay: `${(-i * 0.3).toFixed(2)}s` }}
            />
          )),
        )}
      </g>

      <text className="lbl" x="40" y="143">
        Prompt
      </text>
      <text className="lbl" x="520" y="143" textAnchor="end">
        Output
      </text>

      {/* Cube: Transformer block. Depth = layers, grid = tokens x tokens */}
      <g>
        <polygon className="face" points="175,60 295,60 335,95 215,95" />
        <polygon className="face" points="175,60 215,95 215,215 175,180" />
        <g className="faint">
          <path d="M295 60V180M175 180H295M295 180L335 215" />
        </g>

        {/* Depth edges */}
        <g className="dim">
          {[1, 2, 3].map((i) => (
            <g key={i}>
              <line x1={215} y1={95 + 30 * i} x2={175} y2={60 + 30 * i} />
              <line x1={215 + 30 * i} y1={95} x2={175 + 30 * i} y2={60} />
            </g>
          ))}
        </g>

        <path
          className="wire"
          d="M175 180V60H295L335 95M175 60L215 95M175 180L215 215"
        />
        <rect className="slice" x="215" y="95" width="120" height="120" />

        {/* Front grid */}
        <g className="dim">
          {[1, 2, 3].map((i) => (
            <g key={i}>
              <line x1={215 + 30 * i} y1={95} x2={215 + 30 * i} y2={215} />
              <line x1={215} y1={95 + 30 * i} x2={335} y2={95 + 30 * i} />
            </g>
          ))}
        </g>

        <rect className="wire" x="215" y="95" width="120" height="120" />

        {/* Causal attention grid cells */}
        <g>
          {causalCells.map((cell) =>
            cell.isMask ? (
              <rect
                key={`${cell.r}-${cell.c}`}
                className="mask"
                x={cell.cx - 1}
                y={cell.cy - 1}
                width="2"
                height="2"
              />
            ) : (
              <rect
                key={`${cell.r}-${cell.c}`}
                className={`cell l${cell.lv}`}
                x={cell.cx - 7}
                y={cell.cy - 7}
                width="14"
                height="14"
                style={{ ["--d" as string]: cell.delay }}
              />
            ),
          )}
        </g>
      </g>

      {/* Focus brackets */}
      <path
        className="wire lock"
        d="M160 57V45H172M338 45H350V57M350 218V230H338M172 230H160V218"
      />

      <g className="legend" transform="translate(196 252)">
        <rect className="l0" x="0" y="-7" width="7" height="7" />
        <text className="lbl" x="13" y="0">
          FP16
        </text>
        <rect className="l1" x="62" y="-7" width="7" height="7" />
        <text className="lbl" x="75" y="0">
          FP8
        </text>
        <rect className="l2" x="118" y="-7" width="7" height="7" />
        <text className="lbl" x="131" y="0">
          INT4
        </text>
      </g>
    </svg>
  );
}

// ============================================================================
// CARD 02 / COMPUTE — GPU performance engineering (Animated SM Warp & HBM3e)
// ============================================================================
function SchematicCompute() {
  const rows = 5;
  const cols = 16;

  return (
    <svg
      viewBox="0 0 560 300"
      className="iso-schematic"
      role="img"
      aria-label="HBM3e memory streams into a 16 by 5 GPU Streaming Multiprocessor tensor core array with fused kernel wavefront execution."
    >
      <DiagramFrame />

      {/* Stepped HBM3e -> SM Tensor Core -> SRAM bus rails */}
      <g>
        <path className="dim" d="M36 150H84V66H456" />
        <path className="dim" d="M104 234H476V150H524" />
        <path className="dim" d="M36 150H104" />
        <path className="dim" d="M456 150H524" />

        <path className="flow" d="M36 150H84V66H456" />
        <path className="flow" d="M36 150H104" />
        <path className="flow out" d="M104 234H476V150H524" />
        <path className="flow out" d="M456 150H524" />

        {/* Junction nodes */}
        <rect className="node" x="82" y="148" width="4" height="4" />
        <rect className="node" x="102" y="148" width="4" height="4" style={{ animationDelay: "-0.4s" }} />
        <rect className="node" x="454" y="148" width="4" height="4" style={{ animationDelay: "-0.8s" }} />
        <rect className="node" x="474" y="148" width="4" height="4" style={{ animationDelay: "-1.1s" }} />
      </g>

      <text className="lbl" x="36" y="138">
        HBM3e
      </text>
      <text className="lbl" x="524" y="138" textAnchor="end">
        SRAM
      </text>

      {/* Outer SM die enclosure */}
      <rect className="face" x="104" y="80" width="352" height="140" />
      <rect className="wire" x="104" y="80" width="352" height="140" />

      {/* Top/Bottom SM partition ticks */}
      {[174, 244, 280, 316, 386].map((x) => (
        <g key={x} className="dim">
          <line x1={x} y1="72" x2={x} y2="80" />
          <line x1={x} y1="220" x2={x} y2="228" />
        </g>
      ))}

      {/* 16x5 Streaming Multiprocessor Tile Matrix */}
      <g>
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((__, c) => {
            const x = 116 + c * 20.6;
            const y = 92 + r * 24;
            const isPeak = (c === 8 || c === 9 || c === 10) && r >= 1 && r <= 3;
            const isFusedWave = c >= 6 && c <= 12;
            const lv = isPeak ? 0 : isFusedWave ? 1 : 2;
            const delay = (c * 0.08 + r * 0.05).toFixed(2);
            return (
              <rect
                key={`${r}-${c}`}
                className={`cell l${lv}`}
                x={x}
                y={y}
                width="15.5"
                height="18"
                style={{ ["--d" as string]: delay }}
              />
            );
          }),
        )}
      </g>

      {/* Focus brackets around active fused kernel wave */}
      <path
        className="wire lock"
        d="M234 90V76H248M390 76H404V90M404 210V224H390M248 224H234V210"
      />

      <g className="legend" transform="translate(168 256)">
        <rect className="l0" x="0" y="-7" width="7" height="7" />
        <text className="lbl" x="13" y="0">
          TENSOR CORE
        </text>
        <rect className="l1" x="98" y="-7" width="7" height="7" />
        <text className="lbl" x="111" y="0">
          FUSED WAVE
        </text>
        <rect className="l2" x="190" y="-7" width="7" height="7" />
        <text className="lbl" x="203" y="0">
          COALESCED
        </text>
      </g>
    </svg>
  );
}

// ============================================================================
// CARD 03 / DECODING — Accelerated decoding (Speculative Tree -> Verified Stream)
// ============================================================================
function SchematicDecoding() {
  const tokenX = [292, 330, 368, 406, 444, 482];

  return (
    <svg
      viewBox="0 0 560 300"
      className="iso-schematic"
      role="img"
      aria-label="A speculative decoding tree branches from a root token into candidate draft paths and converges into a verified high-speed output token stream."
    >
      <DiagramFrame />

      {/* Vertical dashed timing planes */}
      {[114, 194, 344, 424].map((x) => (
        <line
          key={x}
          className="faint"
          x1={x}
          y1="34"
          x2={x}
          y2="242"
        />
      ))}

      {/* Speculative candidate tree branches */}
      <g>
        <path className="dim" d="M64 72H144L192 114H244L276 150" />
        <path className="dim" d="M64 108H134L172 134H250L276 150" />
        <path className="dim" d="M40 150H276" />
        <path className="dim" d="M64 192H148L188 166H250L276 150" />
        <path className="dim" d="M64 228H134L182 182H250L276 150" />

        {/* Animated winning speculative draft paths */}
        <path className="flow" d="M64 72H144L192 114H244L276 150" />
        <path className="flow" d="M64 108H134L172 134H250L276 150" />
        <path className="flow" d="M40 150H276" />

        {/* Verified high-speed output rail */}
        <path className="wire" d="M276 150H524" />
        <path className="flow out" d="M276 150H524" />

        {/* Tree branch verification junction nodes */}
        <rect className="node" x="142" y="70" width="4" height="4" />
        <rect className="node" x="190" y="112" width="4" height="4" style={{ animationDelay: "-0.3s" }} />
        <rect className="node" x="248" y="132" width="4" height="4" style={{ animationDelay: "-0.6s" }} />
        <rect className="node" x="274" y="148" width="4" height="4" style={{ animationDelay: "-0.9s" }} />
      </g>

      <text className="lbl" x="40" y="136">
        Draft Tree
      </text>
      <text className="lbl" x="524" y="112" textAnchor="end">
        Verified Stream
      </text>

      {/* Root prompt token on left */}
      <rect
        className="cell l0"
        x="52"
        y="142"
        width="16"
        height="16"
        style={{ ["--d" as string]: "0.0" }}
      />

      {/* Focus brackets around verified token stream */}
      <path
        className="wire lock"
        d="M276 126V114H288M510 114H522V126M522 174V186H510M288 186H276V174"
      />

      {/* Verified output token blocks */}
      <g>
        {tokenX.map((x, idx) => {
          const lv = idx === 1 || idx === 2 ? 0 : idx === 0 || idx === 3 ? 1 : 2;
          return (
            <g key={x}>
              <rect
                className="wire"
                x={x - 2}
                y="137"
                width="26"
                height="26"
                opacity="0.45"
              />
              <rect
                className={`cell l${lv}`}
                x={x + 2}
                y="141"
                width="18"
                height="18"
                style={{ ["--d" as string]: (idx * 0.16).toFixed(2) }}
              />
            </g>
          );
        })}
      </g>

      <g className="legend" transform="translate(178 256)">
        <rect className="l0" x="0" y="-7" width="7" height="7" />
        <text className="lbl" x="13" y="0">
          ACCEPTED
        </text>
        <rect className="l1" x="86" y="-7" width="7" height="7" />
        <text className="lbl" x="99" y="0">
          DRAFT STEP
        </text>
        <rect className="l2" x="178" y="-7" width="7" height="7" />
        <text className="lbl" x="191" y="0">
          PRUNED
        </text>
      </g>
    </svg>
  );
}

// ============================================================================
// CARD 04 / SERVING — Workload-aware orchestration (KV Cache & Load Balancing)
// ============================================================================
function SchematicServing() {
  const outCols = [372, 408, 444, 480];

  return (
    <svg
      viewBox="0 0 560 300"
      className="iso-schematic"
      role="img"
      aria-label="Concurrent request streams with variable context lengths route through a central KV-cache and load balancer into evenly paced output streams."
    >
      <DiagramFrame />

      {/* Vertical scheduler phase guides */}
      {[214, 346].map((x) => (
        <line key={x} className="faint" x1={x} y1="34" x2={x} y2="238" />
      ))}

      {/* 3 Concurrent Traffic Routing Streams */}
      <g>
        {/* Stream 1 (Top) */}
        <path className="dim" d="M40 88H204L240 72H320L356 88H520" />
        <path className="dim" d="M40 96H204L240 104H320L356 96H520" />
        <path className="flow" d="M40 96H204L240 104H320L356 96H520" />

        {/* Stream 2 (Middle) */}
        <path className="dim" d="M40 146H204L240 136H320L356 146H520" />
        <path className="dim" d="M40 154H204L240 168H320L356 154H520" />
        <path className="flow out" d="M40 146H204L240 136H320L356 146H520" />

        {/* Stream 3 (Bottom) */}
        <path className="dim" d="M40 206H204L240 198H320L356 206H520" />
        <path className="flow" d="M40 206H204L240 198H320L356 206H520" />
      </g>

      <text className="lbl" x="40" y="70">
        Ingress Queue
      </text>
      <text className="lbl" x="280" y="46" textAnchor="middle">
        KV Router
      </text>
      <text className="lbl" x="520" y="70" textAnchor="end">
        Balanced
      </text>

      {/* Incoming variable-length prompt & context packets (left) */}
      <g>
        <rect className="cell l1" x="64" y="89" width="16" height="11" style={{ ["--d" as string]: "0.1" }} />
        <rect className="cell l0" x="98" y="82" width="22" height="12" style={{ ["--d" as string]: "0.25" }} />
        <rect className="cell l2" x="134" y="87" width="28" height="11" style={{ ["--d" as string]: "0.4" }} />

        <rect className="cell l0" x="60" y="144" width="24" height="12" style={{ ["--d" as string]: "0.2" }} />
        <rect className="cell l2" x="122" y="146" width="34" height="11" style={{ ["--d" as string]: "0.5" }} />

        <rect className="cell l2" x="64" y="200" width="16" height="10" style={{ ["--d" as string]: "0.35" }} />
        <rect className="cell l1" x="106" y="200" width="30" height="10" style={{ ["--d" as string]: "0.65" }} />
      </g>

      {/* Central KV Cache & Scheduler Routing Reticle */}
      <path
        className="wire lock"
        d="M238 66V54H250M310 54H322V66M322 214V226H310M250 226H238V214"
      />

      {/* Central KV Page & Scheduler Nodes */}
      {[66, 98, 130, 162, 192].map((y, idx) => {
        const lv = idx === 1 ? 0 : idx === 0 || idx === 2 ? 1 : 2;
        return (
          <rect
            key={y}
            className={`cell l${lv}`}
            x="273"
            y={y}
            width="14"
            height="14"
            style={{ ["--d" as string]: (idx * 0.18).toFixed(2) }}
          />
        );
      })}

      {/* Outgoing load-balanced token streams (right) */}
      <g>
        {outCols.map((x, idx) => (
          <g key={x}>
            <rect
              className={`cell l${idx === 3 ? 0 : 1}`}
              x={x}
              y="86"
              width="15"
              height="12"
              style={{ ["--d" as string]: (idx * 0.15).toFixed(2) }}
            />
            <rect
              className={`cell l${idx === 2 ? 0 : 1}`}
              x={x}
              y="144"
              width="15"
              height="12"
              style={{ ["--d" as string]: (idx * 0.15 + 0.1).toFixed(2) }}
            />
            <rect
              className={`cell l${idx === 1 ? 0 : 2}`}
              x={x}
              y="200"
              width="15"
              height="12"
              style={{ ["--d" as string]: (idx * 0.15 + 0.2).toFixed(2) }}
            />
          </g>
        ))}
      </g>

      <g className="legend" transform="translate(174 256)">
        <rect className="l0" x="0" y="-7" width="7" height="7" />
        <text className="lbl" x="13" y="0">
          PREFIX HIT
        </text>
        <rect className="l1" x="88" y="-7" width="7" height="7" />
        <text className="lbl" x="101" y="0">
          PAGED KV
        </text>
        <rect className="l2" x="172" y="-7" width="7" height="7" />
        <text className="lbl" x="185" y="0">
          SCHEDULED
        </text>
      </g>
    </svg>
  );
}

// ============================================================================
// INDIVIDUAL ANIMATED ENGINEERING CARD WITH COUNT-UP STAT & TAG HOVER FOCUS
// ============================================================================
function EngineeringCard({
  card,
  idx,
  isExpanded,
  onToggleExpand,
  onContact,
}: {
  card: StackLayerCard;
  idx: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onContact: (topic: string) => void;
}) {
  const [focusMode, setFocusMode] = useState<"arch" | "prec" | undefined>(undefined);
  const statRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = statRef.current;
    if (!el) return;

    let raf = 0;
    const io = new IntersectionObserver(
      (entries, obs) => {
        if (!entries[0]?.isIntersecting) return;
        obs.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const t0 = performance.now();
        const startVal = card.statDecimals > 0 ? 1.0 : Math.round(card.statTarget * 0.45);
        const tick = (t: number) => {
          const k = Math.min((t - t0) / 1400, 1);
          const eased = 1 - Math.pow(1 - k, 3);
          const v = startVal + (card.statTarget - startVal) * eased;
          el.textContent = `${card.statPrefix ?? ""}${v.toFixed(card.statDecimals)}${card.statSuffix}`;
          if (k < 1) {
            raf = requestAnimationFrame(tick);
          }
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [card]);

  return (
    <article
      className={`iso-card ${isExpanded ? "is-expanded" : ""}`}
      data-focus={focusMode}
      data-testid={`iso-card-${card.index}`}
    >
      <div className="iso-card__top">
        <span className="iso-card__code mono">{card.code}</span>
        <span className="iso-card__gain mono">
          <b ref={statRef}>
            {card.statPrefix ?? ""}
            {card.statTarget.toFixed(card.statDecimals)}
            {card.statSuffix}
          </b>{" "}
          {card.statLabel}
        </span>
      </div>

      <div className="iso-card__diagram" onClick={onToggleExpand}>
        {idx === 0 && <SchematicModel />}
        {idx === 1 && <SchematicCompute />}
        {idx === 2 && <SchematicDecoding />}
        {idx === 3 && <SchematicServing />}
      </div>

      <div className="iso-card__body">
        <h3>{card.title}</h3>
        <p>{card.subtitle}</p>

        {isExpanded && (
          <div className="iso-card__Inspector">
            <div className="iso-card__inspector-head mono">
              <span>{card.detailMetrics.gain}</span>
              <button
                type="button"
                className="iso-card__consult mono"
                onClick={() => onContact(`${card.title} (${card.code})`)}
              >
                CONFIGURE STACK →
              </button>
            </div>
            <p>{card.detailMetrics.mechanism}</p>
          </div>
        )}

        <div className="iso-card__tags">
          {card.tags.map((tag) => (
            <button
              key={tag.label}
              type="button"
              className="iso-tag"
              onMouseEnter={() => setFocusMode(tag.focus)}
              onFocus={() => setFocusMode(tag.focus)}
              onMouseLeave={() => setFocusMode(undefined)}
              onBlur={() => setFocusMode(undefined)}
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
            >
              {tag.label}
            </button>
          ))}
          <button
            type="button"
            className="iso-tag iso-tag--more"
            onClick={onToggleExpand}
          >
            {isExpanded ? "hide spec" : "and more"}
          </button>
        </div>
      </div>
    </article>
  );
}

// ============================================================================
// MAIN ISOQUANT ENGINEERING & SELF-OPTIMIZING PIPELINE SECTION
// ============================================================================
export function IsoquantEngineeringSection({
  onContact,
}: {
  onContact: (topic: string) => void;
}) {
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [passIndex, setPassIndex] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winnerPulsing, setWinnerPulsing] = useState(false);
  const [scanCol, setScanCol] = useState(0);

  const scanlineRef = useRef<HTMLDivElement>(null);
  const ttftRef = useRef<HTMLElement>(null);
  const toksRef = useRef<HTMLElement>(null);
  const matchRef = useRef<HTMLSpanElement>(null);
  const displayMetricsRef = useRef({ ttft: 452, toks: 158.9, match: 99.4 });

  const currentPass = OPTIMIZATION_PASSES[passIndex];

  // Animate telemetry numbers when passIndex changes
  useEffect(() => {
    const targetPass = OPTIMIZATION_PASSES[passIndex];
    const startTTFT = displayMetricsRef.current.ttft;
    const startToks = displayMetricsRef.current.toks;
    const startMatch = displayMetricsRef.current.match;
    const startTime = performance.now();
    const duration = 550;
    let raf = 0;

    setWinnerPulsing(true);
    const pulseTimer = window.setTimeout(() => setWinnerPulsing(false), 450);

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);

      const curTtft = Math.round(startTTFT + (targetPass.ttft - startTTFT) * ease);
      const curToks = Number((startToks + (targetPass.toks - startToks) * ease).toFixed(1));
      const curMatch = Number((startMatch + (targetPass.match - startMatch) * ease).toFixed(1));

      displayMetricsRef.current = { ttft: curTtft, toks: curToks, match: curMatch };

      if (ttftRef.current) ttftRef.current.textContent = String(curTtft);
      if (toksRef.current) toksRef.current.textContent = curToks.toFixed(1);
      if (matchRef.current) matchRef.current.textContent = curMatch.toFixed(1);

      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(pulseTimer);
    };
  }, [passIndex]);

  // Continuous evaluation matrix column sweep synchronized with CSS scanline
  useEffect(() => {
    const timer = window.setInterval(() => {
      setScanCol((prev) => (prev + 1) % 5);
    }, 380);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-cycle optimization passes every 4.2s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setPassIndex((prev) => (prev + 1) % OPTIMIZATION_PASSES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  const cycleOptimizationPass = () => {
    setSpinning(true);
    window.setTimeout(() => setSpinning(false), 450);
    setPassIndex((prev) => (prev + 1) % OPTIMIZATION_PASSES.length);
  };

  const CAPABILITY_TAGS = [
    "evals",
    "configs",
    "optimizations",
    "trained specialists",
    "and more",
  ];

  return (
    <>
      {/* SECTION 0: Isoquant Metric Scorecard & Monochrome Benchmark Bar Charts */}
      <section
        className="iso-scorecard-section shell"
        id="benchmarks"
        aria-labelledby="iso-benchmark-title"
      >
        <div className="iso-header">
          <p className="iso-section-label mono">00 / PERFORMANCE</p>
          <h2 id="iso-benchmark-title">
            Engineered for lower latency and higher throughput.
          </h2>
          <p>
            Matched hardware evaluations across production LLM serving workloads.
          </p>
        </div>

        {/* 3-Column Metric Tiles */}
        <div className="iso-scorecard" data-testid="iso-scorecard">
          {SCORECARD_METRICS.map((item) => (
            <div className="iso-metric-tile" key={item.caption}>
              <div className="iso-metric-tile__value">
                <span className="iso-metric-tile__num">{item.value}</span>
                <span className="iso-metric-tile__unit mono">{item.unit}</span>
              </div>
              <p className="iso-metric-tile__caption mono">{item.caption}</p>
            </div>
          ))}
        </div>

        {/* Side-by-Side Monochrome Benchmark Bar Comparison */}
        <div className="iso-benchmarks-grid">
          <article className="iso-bench-card">
            <div className="iso-bench-card__head">
              <h3>Time to first token</h3>
              <span className="mono">LOWER IS BETTER</span>
            </div>
            <div className="iso-bench-rows">
              {BENCHMARK_TTFT.map((row) => (
                <div
                  key={row.name}
                  className={`iso-bench-row ${row.isOurs ? "is-ours" : ""}`}
                >
                  <div className="iso-bench-row__meta">
                    <span className="iso-bench-row__name">
                      {row.name}
                      {row.tag && (
                        <span className="iso-bench-row__tag mono">{row.tag}</span>
                      )}
                    </span>
                    <span className="iso-bench-row__val mono">{row.value}</span>
                  </div>
                  <div className="iso-bench-track">
                    <div
                      className={`iso-bench-bar ${
                        row.isOurs ? "iso-bench-bar--ours" : "iso-bench-bar--baseline"
                      }`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="iso-bench-card__foot mono">
              <span>MILLISECONDS · P50</span>
              <span>8× H100 SXM · 8K INPUT CONTEXT</span>
            </div>
          </article>

          <article className="iso-bench-card">
            <div className="iso-bench-card__head">
              <h3>Output throughput</h3>
              <span className="mono">HIGHER IS BETTER</span>
            </div>
            <div className="iso-bench-rows">
              {BENCHMARK_THROUGHPUT.map((row) => (
                <div
                  key={row.name}
                  className={`iso-bench-row ${row.isOurs ? "is-ours" : ""}`}
                >
                  <div className="iso-bench-row__meta">
                    <span className="iso-bench-row__name">
                      {row.name}
                      {row.tag && (
                        <span className="iso-bench-row__tag mono">{row.tag}</span>
                      )}
                    </span>
                    <span className="iso-bench-row__val mono">{row.value}</span>
                  </div>
                  <div className="iso-bench-track">
                    <div
                      className={`iso-bench-bar ${
                        row.isOurs ? "iso-bench-bar--ours" : "iso-bench-bar--baseline"
                      }`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="iso-bench-card__foot mono">
              <span>TOKENS / SECOND · PER STREAM</span>
              <span>FP8 + SPECULATIVE DECODING</span>
            </div>
          </article>
        </div>
      </section>

      {/* SECTION 1: The engineering behind DeepInference (4 Animated Architectural Cards) */}
      <section
        className="iso-section shell"
        id="isoquant-engineering"
        aria-labelledby="iso-engineering-title"
      >
        <div className="iso-header">
          <h2 id="iso-engineering-title">The engineering behind DeepInference.</h2>
          <p>
            GPU engineering and performance optimization across the inference stack.
          </p>
        </div>

        <div className="iso-grid">
          {STACK_CARDS.map((card, idx) => (
            <EngineeringCard
              key={card.code}
              card={card}
              idx={idx}
              isExpanded={selectedCard === idx}
              onToggleExpand={() =>
                setSelectedCard(selectedCard === idx ? null : idx)
              }
              onContact={onContact}
            />
          ))}
        </div>
      </section>

      {/* SECTION 2: Self-optimizing inference, built for your evolving workload */}
      <section
        className="iso-loop-section shell"
        id="self-optimizing"
        aria-labelledby="iso-loop-title"
      >
        <div className="iso-header">
          <h2 id="iso-loop-title">
            Self-optimizing inference, built for your evolving workload.
          </h2>
          <p>
            We continuously train, tune, and optimize models for higher quality,
            lower cost, and faster responses.
          </p>
        </div>

        <div className="pipeline-wrapper" data-testid="self-optimizing-pipeline">
          <div className="pipeline-grid">
            {/* ==================== 01 / CONNECT ==================== */}
            <div className="stage-col">
              <div className="stage-label mono">01 / CONNECT</div>

              <div className="workload-stack" aria-hidden="true">
                <div className="workload-card back-2" />
                <div className="workload-card back-1" />
                <div className="workload-card front">
                  <div className="workload-badge" />
                  <div className="workload-line w-70" />
                  <div className="workload-line w-100" />
                  <div className="workload-line w-95" />
                  <div className="workload-line w-80" />
                </div>
              </div>

              <h3 className="stage-title">Your workload</h3>
              <p className="stage-desc">
                Tasks and context.
                <br />
                Clear success criteria.
              </p>
            </div>

            {/* BUS CONNECTOR 01 -> 02 */}
            <div className="bus-connector" aria-hidden="true">
              <div className="bus-line">
                <div className="bus-packet" />
              </div>
              <span className="bus-chevron">›</span>
            </div>

            {/* ==================== 02 / EVALUATE & IMPROVE ==================== */}
            <div className="stage-col">
              <div className="stage-label mono">02 / EVALUATE &amp; IMPROVE</div>

              <div className="engine-box">
                {/* Brand Lockup */}
                <div className="brand-lockup">
                  <div className="brand-icon" aria-hidden="true" />
                  <span className="brand-name">deepinference</span>
                </div>

                {/* Dual 5x5 Matrices */}
                <div className="matrices-row">
                  {/* Left: Evaluation Harness Matrix + Vertical Laser Scanline */}
                  <div className="matrix-frame" aria-label="Evaluation matrix">
                    <div ref={scanlineRef} className="scanline-bar" aria-hidden="true" />
                    {Array.from({ length: 25 }).map((_, idx) => {
                      const col = idx % 5;
                      const isPattern = currentPass.evalPattern.includes(idx);
                      let cellState = "";
                      if (isPattern) {
                        cellState = col === scanCol ? "active-peak" : "active-high";
                      } else if (col === scanCol) {
                        cellState = "active-mid";
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          className={`m-cell ${cellState}`}
                          onClick={cycleOptimizationPass}
                          aria-label={`Inspect evaluation cell ${idx + 1}`}
                        />
                      );
                    })}
                  </div>

                  {/* Inner Bus Connector */}
                  <div className="bus-connector inner-bus" aria-hidden="true">
                    <div className="bus-line">
                      <div className="bus-packet" />
                    </div>
                    <span className="bus-chevron">›</span>
                  </div>

                  {/* Right: Stacked Candidate Specialist Matrix */}
                  <div className="matrix-stack-wrap">
                    <div className="matrix-back-layer layer-2" aria-hidden="true" />
                    <div className="matrix-back-layer layer-1" aria-hidden="true" />
                    <div className="matrix-frame" aria-label="Trained specialists matrix">
                      {Array.from({ length: 25 }).map((_, idx) => {
                        const isSpec = currentPass.specPattern.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            className={`m-cell ${isSpec ? "active-high" : ""}`}
                            onClick={cycleOptimizationPass}
                            aria-label={`Inspect specialist cell ${idx + 1}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Pipeline Capability Tags */}
                <div className="capability-tags mono">
                  {CAPABILITY_TAGS.map((tagText, idx) => (
                    <span key={tagText}>
                      <span
                        className={`cap-tag ${
                          currentPass.tagIndex === idx ? "highlighted" : ""
                        }`}
                      >
                        {tagText}
                      </span>
                      {idx < CAPABILITY_TAGS.length - 1 && (
                        <span className="cap-dot">·</span>
                      )}
                    </span>
                  ))}
                </div>

                {/* Live Benchmark Telemetry Readout */}
                <div className="telemetry-row mono" aria-live="polite">
                  <span>{currentPass.label}</span>
                  <span className="telemetry-metric">
                    TTFT <strong ref={ttftRef}>{currentPass.ttft}</strong> MS
                  </span>
                  <span className="telemetry-metric">
                    <strong ref={toksRef}>{currentPass.toks.toFixed(1)}</strong> TOK/S
                  </span>
                </div>
                <div className="telemetry-match mono">
                  <span ref={matchRef}>{currentPass.match.toFixed(1)}</span>% MATCH
                </div>

                {/* Bottom Docked Pass Cycle Button */}
                <button
                  type="button"
                  className={`cycle-btn ${spinning ? "spinning" : ""}`}
                  onClick={cycleOptimizationPass}
                  aria-label="Run next optimization evaluation pass"
                  title="Cycle Optimization Pass"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                    <path d="M21 3v5h-5" />
                    <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                    <path d="M8 16H3v5" />
                  </svg>
                </button>
              </div>
            </div>

            {/* BUS CONNECTOR 02 -> 03 */}
            <div className="bus-connector" aria-hidden="true">
              <div className="bus-line">
                <div className="bus-packet" style={{ animationDelay: "0.7s" }} />
              </div>
              <span className="bus-chevron">›</span>
            </div>

            {/* ==================== 03 / DEPLOY WINNERS ==================== */}
            <div className="stage-col">
              <div className="stage-label mono">03 / DEPLOY WINNERS</div>

              <div className="winner-wrap">
                <div
                  className={`winner-check ${winnerPulsing ? "pulsing" : ""}`}
                  aria-hidden="true"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <div className="matrix-frame" aria-hidden="true">
                  {currentPass.winnerDensity.map((val, idx) => {
                    const cls =
                      val === 3
                        ? "active-peak"
                        : val === 2
                          ? "active-high"
                          : val === 1
                            ? "active-mid"
                            : "";
                    return <div key={idx} className={`m-cell ${cls}`} />;
                  })}
                </div>
              </div>

              <h3 className="stage-title">Your best-fit model</h3>
              <p className="stage-desc">
                Built around the
                <br />
                outcomes that matter.
              </p>
            </div>
          </div>
        </div>

        <div className="iso-loop-cta">
          <button
            type="button"
            className="button button--primary button--ripple-glow mono"
            onClick={() => onContact("Self-optimizing inference workload")}
          >
            TALK TO US <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </section>
    </>
  );
}
