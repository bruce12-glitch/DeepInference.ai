import { useEffect, useRef } from "react";
import * as THREE from "three";

// =========================================================================
// CONFIGURATION (Match isoquant micro-dot density & inference wave timing)
// =========================================================================
const CONFIG = {
  text: "deepinference",
  gridStepPx: 7, // Sampling pitch in offscreen canvas pixels (crisp 4-5 dots per stem)
  fontSizePx: 210, // Base rasterization font size
  dotSpacingWorld: 0.24, // 3D world spacing between micro-dot centers
  dotRadiusFill: 0.76, // Ratio of dot diameter to grid spacing (leaves crisp dark gap)
  waveCycleSeconds: 3.4, // Duration of one left-to-right inference sweep
  waveLeadSigma: 0.032, // Sharpness of the leading wavefront edge
  waveTailDecay: 0.16, // Length of the trailing exponential decay tail
};

interface DotSample {
  c: number;
  r: number;
  normX: number;
  coverage: number;
}

interface BuiltDotMatrix {
  geometry: THREE.BufferGeometry;
  dots: DotSample[];
  spanCols: number;
  spanRows: number;
  centerCol: number;
  centerRow: number;
  worldWidth: number;
  worldHeight: number;
}

// =========================================================================
// 1. RASTERIZE & SUPER-SAMPLE TYPOGRAPHY INTO HIGH-DENSITY MICRO-DOT GRID
// =========================================================================
function buildMicroDotGeometry(word: string): BuiltDotMatrix {
  const offCanvas = document.createElement("canvas");
  const ctx = offCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return {
      geometry: new THREE.BufferGeometry(),
      dots: [],
      spanCols: 100,
      spanRows: 20,
      centerCol: 50,
      centerRow: 10,
      worldWidth: 24,
      worldHeight: 4.8,
    };
  }

  const fontSpec = `600 ${CONFIG.fontSizePx}px "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif`;
  ctx.font = fontSpec;

  // Measure text bounds with generous padding so ascenders ('d', 'f') & descenders ('p') never clip
  const metrics = ctx.measureText(word);
  const padX = CONFIG.gridStepPx * 8;
  const widthPx = Math.max(640, Math.ceil(metrics.width + padX * 2));
  const heightPx = Math.ceil(CONFIG.fontSizePx * 1.65);
  const baselineY = Math.round(heightPx * 0.64);

  offCanvas.width = widthPx;
  offCanvas.height = heightPx;

  // Draw crisp white glyph mask on black offscreen buffer
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, widthPx, heightPx);

  ctx.font = fontSpec;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(word, padX, baselineY);

  const imgData = ctx.getImageData(0, 0, widthPx, heightPx).data;
  const step = CONFIG.gridStepPx;
  const cols = Math.floor(widthPx / step);
  const rows = Math.floor(heightPx / step);

  const rawDots: { c: number; r: number; coverage: number }[] = [];
  let minCol = Infinity;
  let maxCol = -Infinity;
  let minRow = Infinity;
  let maxRow = -Infinity;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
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
      dots: [],
      spanCols: 100,
      spanRows: 20,
      centerCol: 50,
      centerRow: 10,
      worldWidth: 24,
      worldHeight: 4.8,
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
  const dots: DotSample[] = new Array(count);

  for (let i = 0; i < count; i++) {
    const d = rawDots[i];
    const normX = (d.c - minCol) / spanCols;
    positions[i * 3] = (d.c - centerCol) * CONFIG.dotSpacingWorld;
    positions[i * 3 + 1] = -(d.r - centerRow) * CONFIG.dotSpacingWorld;
    positions[i * 3 + 2] = 0.0;

    aNormX[i] = normX;
    aCoverage[i] = d.coverage;
    dots[i] = {
      c: d.c,
      r: d.r,
      normX,
      coverage: d.coverage,
    };
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aNormX", new THREE.BufferAttribute(aNormX, 1));
  geometry.setAttribute("aCoverage", new THREE.BufferAttribute(aCoverage, 1));
  geometry.computeBoundingBox();
  geometry.center();

  return {
    geometry,
    dots,
    spanCols,
    spanRows,
    centerCol,
    centerRow,
    worldWidth: (spanCols + 1.5) * CONFIG.dotSpacingWorld,
    worldHeight: (spanRows + 2.0) * CONFIG.dotSpacingWorld,
  };
}

export function ThreeDotMatrixWordmark() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = stageRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let disposed = false;
    let rafId = 0;
    let builtMatrix = buildMicroDotGeometry(CONFIG.text);

    // Try WebGL first; fall back to 2D Canvas micro-dot renderer if WebGL is unavailable
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      renderer = null;
    }

    if (!renderer) {
      // 2D Canvas fallback centered via container-relative coordinates
      const ctx2d = canvas.getContext("2d");
      if (!ctx2d) return;

      const draw2d = (waveHead: number) => {
        if (disposed || !container) return;
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        const pr = Math.min(window.devicePixelRatio || 1, 2);
        if (
          canvas.width !== Math.round(w * pr) ||
          canvas.height !== Math.round(h * pr)
        ) {
          canvas.width = Math.round(w * pr);
          canvas.height = Math.round(h * pr);
        }
        ctx2d.save();
        ctx2d.setTransform(pr, 0, 0, pr, 0, 0);
        ctx2d.clearRect(0, 0, w, h);

        const scaleX = w / (builtMatrix.spanCols + 1.5);
        const scaleY = h / (builtMatrix.spanRows + 2);
        const pitch = Math.min(scaleX, scaleY);
        const baseRadius = pitch * 0.5 * CONFIG.dotRadiusFill;
        const cx = w * 0.5;
        const cy = h * 0.5;

        for (let i = 0; i < builtMatrix.dots.length; i++) {
          const d = builtMatrix.dots[i];
          const delta = d.normX - waveHead;
          const wave =
            delta >= 0
              ? Math.exp(
                  -(delta * delta) /
                    (2 * CONFIG.waveLeadSigma * CONFIG.waveLeadSigma),
                )
              : Math.exp(delta / CONFIG.waveTailDecay);
          const baseGrad = 0.92 + (0.34 - 0.92) * Math.pow(d.normX, 0.85);
          const lum = baseGrad + (1.0 - baseGrad) * (wave * 0.94);
          const x = cx + (d.c - builtMatrix.centerCol) * pitch;
          const y = cy + (d.r - builtMatrix.centerRow) * pitch;
          const r = baseRadius * (0.82 + 0.18 * d.coverage) * (1 + wave * 0.1);
          const cVal = Math.round(lum * 255);
          ctx2d.fillStyle = `rgba(${cVal}, ${cVal}, ${cVal}, ${d.coverage.toFixed(3)})`;
          ctx2d.beginPath();
          ctx2d.arc(x, y, r, 0, Math.PI * 2);
          ctx2d.fill();
        }
        ctx2d.restore();
      };

      draw2d(0.2);
      const startTime = performance.now();
      const loop2d = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(loop2d);
        const elapsed = (now - startTime) * 0.001;
        const phase =
          (elapsed % CONFIG.waveCycleSeconds) / CONFIG.waveCycleSeconds;
        draw2d(THREE.MathUtils.lerp(-0.25, 1.35, phase));
      };
      rafId = requestAnimationFrame(loop2d);

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        builtMatrix.geometry.dispose();
      };
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-10, 10, 5, -5, 0.1, 100);
    camera.position.set(0, 0, 10);
    camera.lookAt(0, 0, 0);

    renderer.setClearColor(0x101211, 0);

    // =========================================================================
    // 2. PURE GPU INFERENCE WAVE SHADER
    // =========================================================================
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uWaveHead: { value: 0.22 },
        uPointSizePx: { value: 7.0 },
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
        varying float vPointSize;

        void main() {
          vCoverage = aCoverage;

          // Asymmetric Inference Wave: sharp forward activation + smooth exponential decay
          float delta = aNormX - uWaveHead;
          float lead = exp(-(delta * delta) / (2.0 * uLeadSigma * uLeadSigma));
          float tail = exp(delta / uTailDecay);
          float wave = (delta >= 0.0) ? lead : tail;
          vWave = wave;

          // Balanced left-to-right resting luminance falloff (0.92 left -> 0.34 right)
          float baseGradient = mix(0.92, 0.34, pow(aNormX, 0.85));

          // Surge cleanly to 1.0 peak white as the inference wave traverses the column
          vLum = mix(baseGradient, 1.0, wave * 0.94);

          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);

          // Crisp circular micro-dot sizing with subtle 10% pulse on wavefront
          float edgeScale = mix(0.82, 1.0, aCoverage);
          float waveScale = 1.0 + wave * 0.10;
          float ptSize = uPointSizePx * edgeScale * waveScale;
          vPointSize = ptSize;
          gl_PointSize = ptSize;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vLum;
        varying float vCoverage;
        varying float vWave;
        varying float vPointSize;

        void main() {
          vec2 uv = (gl_PointCoord - vec2(0.5)) * 2.0;
          float r = length(uv);
          if (r > 1.0) discard;

          // Resolution-adaptive anti-aliased circular micro-dot disc
          float aa = clamp(2.2 / max(vPointSize, 3.0), 0.10, 0.32);
          float circleMask = 1.0 - smoothstep(1.0 - aa, 1.0, r);

          // Cool-neutral monochrome tint (#f8faf8 -> #ffffff)
          vec3 restTint = vec3(0.97, 0.99, 0.98);
          vec3 peakTint = vec3(1.0, 1.0, 1.0);
          vec3 tint = mix(restTint, peakTint, vWave);

          vec3 finalColor = tint * vLum;
          float finalAlpha = circleMask * vCoverage;

          gl_FragColor = vec4(finalColor, finalAlpha);
        }
      `,
    });

    let pointsMesh: THREE.Points | null = new THREE.Points(
      builtMatrix.geometry,
      material,
    );
    pointsMesh.position.set(0, 0, 0);
    scene.add(pointsMesh);

    // =========================================================================
    // 3. RESPONSIVE ORTHOGRAPHIC FRAMING & PIXEL-EXACT DOT SCALING
    // =========================================================================
    const handleResize = () => {
      if (disposed || !container || !renderer) return;
      const rect = container.getBoundingClientRect();
      const w = Math.max(
        320,
        Math.round(rect.width || container.clientWidth || 1200),
      );
      const h = Math.max(
        120,
        Math.round(rect.height || container.clientHeight || 220),
      );
      const aspect = w / h;

      const pr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);

      // Fit wordmark centered at (0, 0) inside the container frustum
      let frustumWidth = builtMatrix.worldWidth;
      let frustumHeight = frustumWidth / aspect;

      if (frustumHeight < builtMatrix.worldHeight * 1.06) {
        frustumHeight = builtMatrix.worldHeight * 1.06;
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
        2.5,
        CONFIG.dotSpacingWorld * pixelsPerWorldUnit * CONFIG.dotRadiusFill,
      );

      renderer.render(scene, camera);
    };

    const rebuildWithLoadedFont = () => {
      if (disposed || !renderer) return;
      const nextMatrix = buildMicroDotGeometry(CONFIG.text);
      if (pointsMesh) {
        scene.remove(pointsMesh);
      }
      builtMatrix.geometry.dispose();
      builtMatrix = nextMatrix;
      pointsMesh = new THREE.Points(builtMatrix.geometry, material);
      pointsMesh.position.set(0, 0, 0);
      scene.add(pointsMesh);
      handleResize();
    };

    handleResize();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(rebuildWithLoadedFont).catch(() => {});
    }

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && renderer) {
        renderer.render(scene, camera);
      }
    });
    io.observe(container);

    // =========================================================================
    // 4. CONTINUOUS LEFT-TO-RIGHT INFERENCE WAVE LOOP
    // =========================================================================
    const startTime = performance.now();

    const animate = (now: number) => {
      if (disposed || !renderer) return;
      rafId = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;

      const elapsed = (now - startTime) * 0.001;
      const phase =
        (elapsed % CONFIG.waveCycleSeconds) / CONFIG.waveCycleSeconds;

      material.uniforms.uWaveHead.value = THREE.MathUtils.lerp(
        -0.25,
        1.35,
        phase,
      );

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
      builtMatrix.geometry.dispose();
      material.dispose();
      renderer?.dispose();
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
      <canvas ref={canvasRef} className="deep-inference-logo-canvas" />
    </div>
  );
}
