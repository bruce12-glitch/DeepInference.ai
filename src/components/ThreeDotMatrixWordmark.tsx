import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// =========================================================================
// CONFIGURATION (Match isoquant micro-dot density & inference wave timing)
// =========================================================================
const CONFIG = {
  text: "deepinference", // High-density micro-dot wordmark
  gridStepPx: 6, // Sampling pitch in offscreen canvas pixels (gives 4-5 dots per stem)
  fontSizePx: 230, // Base rasterization font size
  dotSpacingWorld: 0.22, // 3D world spacing between micro-dot centers
  dotRadiusFill: 0.74, // Ratio of dot diameter to grid spacing (leaves crisp dark gap)
  waveCycleSeconds: 3.4, // Duration of one left-to-right inference sweep
  waveLeadSigma: 0.028, // Sharpness of the leading wavefront edge
  waveTailDecay: 0.15, // Length of the trailing exponential decay tail
};

// =========================================================================
// 1. RASTERIZE & SUPER-SAMPLE TYPOGRAPHY INTO HIGH-DENSITY MICRO-DOT GRID
// =========================================================================
function buildMicroDotGeometry(word: string) {
  const offCanvas = document.createElement("canvas");
  const ctx = offCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return {
      geometry: new THREE.BufferGeometry(),
      worldWidth: 24,
      worldHeight: 4.2,
    };
  }

  const fontSpec = `600 ${CONFIG.fontSizePx}px "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif`;
  ctx.font = fontSpec;

  // Measure text bounds with generous vertical room for ascenders ('d', 'f') & descenders ('p')
  const metrics = ctx.measureText(word);
  const padPx = CONFIG.gridStepPx * 6;
  const widthPx = Math.ceil(metrics.width + padPx * 2);
  const heightPx = Math.ceil(CONFIG.fontSizePx * 1.48);

  offCanvas.width = widthPx;
  offCanvas.height = heightPx;

  // Draw crisp white glyph mask on black offscreen buffer
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, widthPx, heightPx);

  ctx.font = fontSpec;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  if ("letterSpacing" in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      "-4px";
  }
  ctx.fillText(word, padPx, Math.round(heightPx * 0.48));

  const imgData = ctx.getImageData(0, 0, widthPx, heightPx).data;
  const step = CONFIG.gridStepPx;
  const cols = Math.floor(widthPx / step);
  const rows = Math.floor(heightPx / step);

  // First pass: collect active micro-dots and find tight glyph bounding box
  const rawDots: { c: number; r: number; coverage: number }[] = [];
  let minCol = Infinity;
  let maxCol = -Infinity;
  let minRow = Infinity;
  let maxRow = -Infinity;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Super-sample the step x step pixel block for smooth edge coverage
      let sum = 0;
      const startX = c * step;
      const startY = r * step;

      for (let sy = 0; sy < step; sy++) {
        const py = startY + sy;
        const rowOffset = py * widthPx;
        for (let sx = 0; sx < step; sx++) {
          const px = startX + sx;
          sum += imgData[(rowOffset + px) * 4];
        }
      }

      const coverage = sum / (step * step * 255);

      // Discard empty background cells — zero background noise
      if (coverage > 0.16) {
        if (c < minCol) minCol = c;
        if (c > maxCol) maxCol = c;
        if (r < minRow) minRow = r;
        if (r > maxRow) maxRow = r;

        rawDots.push({
          c,
          r,
          coverage: THREE.MathUtils.smoothstep(coverage, 0.14, 0.62),
        });
      }
    }
  }

  if (rawDots.length === 0) {
    return {
      geometry: new THREE.BufferGeometry(),
      worldWidth: 24,
      worldHeight: 4.2,
    };
  }

  const spanCols = Math.max(1, maxCol - minCol);
  const spanRows = Math.max(1, maxRow - minRow);
  const centerCol = (minCol + maxCol) * 0.5;
  const centerRow = (minRow + maxRow) * 0.5;

  const count = rawDots.length;
  const positions = new Float32Array(count * 3);
  const aNormX = new Float32Array(count);
  const aCoverage = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const d = rawDots[i];
    positions[i * 3] = (d.c - centerCol) * CONFIG.dotSpacingWorld;
    positions[i * 3 + 1] = -(d.r - centerRow) * CONFIG.dotSpacingWorld;
    positions[i * 3 + 2] = 0.0;

    aNormX[i] = (d.c - minCol) / spanCols;
    aCoverage[i] = d.coverage;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aNormX", new THREE.BufferAttribute(aNormX, 1));
  geometry.setAttribute("aCoverage", new THREE.BufferAttribute(aCoverage, 1));

  // Tight horizontal bounds (+1.5 cols so outermost dot radii sit flush with .shell edges)
  return {
    geometry,
    worldWidth: (spanCols + 1.5) * CONFIG.dotSpacingWorld,
    worldHeight: (spanRows + 2.5) * CONFIG.dotSpacingWorld,
  };
}

export function ThreeDotMatrixWordmark() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-10, 10, 5, -5, 0.1, 100);
    camera.position.set(0, 0, 10);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x101211, 0);
    renderer.setSize(
      Math.max(1, container.clientWidth),
      Math.max(1, container.clientHeight),
    );
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const canvasEl = renderer.domElement;
    container.appendChild(canvasEl);

    // =========================================================================
    // 2. PURE GPU INFERENCE WAVE SHADER
    // =========================================================================
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uWaveHead: { value: 0.18 },
        uPointSizePx: { value: 6.0 },
        uLeadSigma: { value: CONFIG.waveLeadSigma },
        uTailDecay: { value: CONFIG.waveTailDecay },
      },
      vertexShader: /* glsl */ `
        attribute float aNormX;
        attribute float aCoverage;

        uniform float uWaveHead;
        uniform float uPointSizePx;
        uniform float uLeadSigma;
        uniform float uTailDecay;

        varying float vLum;
        varying float vCoverage;
        varying float vWave;

        void main() {
          vCoverage = aCoverage;

          // Asymmetric Inference Wave: sharp forward activation + smooth exponential decay
          float delta = aNormX - uWaveHead;
          float lead = exp(-(delta * delta) / (2.0 * uLeadSigma * uLeadSigma));
          float tail = exp(delta / uTailDecay);
          float wave = (delta >= 0.0) ? lead : tail;
          vWave = wave;

          // Exact isoquant left-to-right resting luminance falloff (0.88 left -> 0.22 right)
          float baseGradient = mix(0.88, 0.22, pow(aNormX, 0.86));

          // Surge cleanly to 1.0 peak white as the inference wave traverses the column
          vLum = mix(baseGradient, 1.0, wave * 0.94);

          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);

          // Crisp circular micro-dot sizing with subtle 10% pulse on wavefront
          float edgeScale = mix(0.8, 1.0, aCoverage);
          float waveScale = 1.0 + wave * 0.10;
          gl_PointSize = uPointSizePx * edgeScale * waveScale;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vLum;
        varying float vCoverage;
        varying float vWave;

        void main() {
          vec2 uv = (gl_PointCoord - vec2(0.5)) * 2.0;
          float r = length(uv);
          if (r > 1.0) discard;

          // Anti-aliased circular micro-dot disc
          float circleMask = 1.0 - smoothstep(0.76, 1.0, r);

          // Subtle cool-neutral tint matching isoquant reference (#e0e2e0 -> #383b39)
          vec3 restTint = vec3(0.97, 1.0, 0.98);
          vec3 peakTint = vec3(1.0, 1.0, 1.0);
          vec3 tint = mix(restTint, peakTint, vWave);

          vec3 finalColor = tint * vLum;
          float finalAlpha = circleMask * vCoverage;

          gl_FragColor = vec4(finalColor, finalAlpha);
        }
      `,
    });

    let pointsMesh: THREE.Points | null = null;
    let builtGeometry: THREE.BufferGeometry | null = null;
    let logoMetrics = { worldWidth: 24, worldHeight: 4.2 };

    // =========================================================================
    // 3. RESPONSIVE ORTHOGRAPHIC FRAMING & PIXEL-EXACT DOT SCALING
    // =========================================================================
    const handleResize = () => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;

      renderer.setSize(w, h);
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr);

      // Fit wordmark width edge-to-edge aligned flush with the .shell container
      let frustumWidth = logoMetrics.worldWidth;
      let frustumHeight = frustumWidth / aspect;

      if (frustumHeight < logoMetrics.worldHeight * 1.08) {
        frustumHeight = logoMetrics.worldHeight * 1.08;
        frustumWidth = frustumHeight * aspect;
      }

      camera.left = -frustumWidth / 2;
      camera.right = frustumWidth / 2;
      camera.top = frustumHeight / 2;
      camera.bottom = -frustumHeight / 2;
      camera.updateProjectionMatrix();

      // Compute exact screen-space pixel diameter for each micro-dot
      const pixelsPerWorldUnit = (w * pr) / frustumWidth;
      material.uniforms.uPointSizePx.value = Math.max(
        1.5,
        CONFIG.dotSpacingWorld * pixelsPerWorldUnit * CONFIG.dotRadiusFill,
      );

      if (pointsMesh) {
        renderer.render(scene, camera);
      }
    };

    const initMesh = () => {
      if (disposed) return;
      if (pointsMesh) {
        scene.remove(pointsMesh);
        builtGeometry?.dispose();
      }
      const built = buildMicroDotGeometry(CONFIG.text);
      builtGeometry = built.geometry;
      logoMetrics = built;
      pointsMesh = new THREE.Points(built.geometry, material);
      scene.add(pointsMesh);
      handleResize();
      renderer.render(scene, camera);
      setWebglReady(true);
    };

    // Initialize immediately so Frame 0 is never blank, and re-build if web fonts finish loading later
    initMesh();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (!disposed) initMesh();
        })
        .catch(() => {});
    }

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Pause animation loop when off-screen
    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    // =========================================================================
    // 4. CONTINUOUS LEFT-TO-RIGHT INFERENCE WAVE LOOP
    // =========================================================================
    const startTime = performance.now();

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (!visible || document.hidden || !pointsMesh) return;

      const elapsed = (now - startTime) * 0.001;
      const phase = (elapsed % CONFIG.waveCycleSeconds) / CONFIG.waveCycleSeconds;

      // Sweep wave head smoothly from -0.25 (left of 'd') to 1.35 (right of 'e')
      material.uniforms.uWaveHead.value = THREE.MathUtils.lerp(-0.25, 1.35, phase);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      if (pointsMesh) {
        scene.remove(pointsMesh);
      }
      builtGeometry?.dispose();
      material.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div
      ref={stageRef}
      id="logo-stage"
      className="deep-inference-logo-stage"
      data-testid="three-dot-matrix-wordmark"
      role="img"
      aria-label="deepinference high-density micro-dot inference wave wordmark"
    >
      {!webglReady && (
        <svg
          className="deep-inference-logo-fallback"
          viewBox="0 0 1200 200"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="di-wordmark-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f0f3ef" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#aeb8b0" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#5d6660" stopOpacity="0.26" />
            </linearGradient>
          </defs>
          <text
            x="0"
            y="148"
            fill="url(#di-wordmark-grad)"
            fontFamily="Inter, -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"
            fontSize="178"
            fontWeight="600"
            letterSpacing="-4"
          >
            deepinference
          </text>
        </svg>
      )}
    </div>
  );
}
