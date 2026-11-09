import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// =========================================================================
// 1. EXACT 5x7 DOT-MATRIX FONT DEFINITION ("deep inference")
// =========================================================================
const GLYPHS: Record<string, string[]> = {
  d: ["....#", "....#", ".####", "#...#", "#...#", "#...#", ".####"],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".####"],
  p: [".....", ".....", "####.", "#...#", "####.", "#....", "#...."],
  i: ["..#..", ".....", ".##..", "..#..", "..#..", "..#..", ".###."],
  n: [".....", ".....", "####.", "#...#", "#...#", "#...#", "#...#"],
  f: ["..##.", ".#...", "####.", ".#...", ".#...", ".#...", ".#..."],
  r: [".....", ".....", "####.", "#...#", "#....", "#....", "#...."],
  c: [".....", ".....", ".####", "#....", "#....", "#....", ".####"],
};

const TEXT_SEQUENCE = "deep inference";

interface ParticleData {
  homeX: number;
  homeY: number;
  homeZ: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  baseLum: number;
  normalizedX: number;
  charIdx: number;
  row: number;
  col: number;
  isGhost: number;
  phase: number;
}

export function ThreeDotMatrixWordmark() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeMode, setActiveMode] = useState<number>(0);
  const modeRef = useRef<number>(0);
  modeRef.current = activeMode;

  const replayRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    // Scene, Camera & Renderer setup
    const scene = new THREE.Scene();
    const initW = Math.max(container.clientWidth, 320);
    const initH = Math.max(container.clientHeight, 220);

    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 1000);
    camera.position.set(0, 0, 46);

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

    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    // Build foreground logo & ambient ghost matrix
    const dotPitch = 0.48;
    const charCols = 5;
    const charRows = 7;
    const charGap = 1.6;
    const wordSpaceCols = 1.2;

    let totalCols = 0;
    for (let i = 0; i < TEXT_SEQUENCE.length; i++) {
      const ch = TEXT_SEQUENCE[i];
      if (ch === " ") {
        totalCols += wordSpaceCols;
      } else {
        totalCols += charCols + (i < TEXT_SEQUENCE.length - 1 ? charGap : 0);
      }
    }

    const startX = -(totalCols * dotPitch) / 2;
    const startY = ((charRows - 1) * dotPitch) / 2;

    const particles: ParticleData[] = [];

    let cursorCol = 0;
    let charIndexCounter = 0;

    for (let i = 0; i < TEXT_SEQUENCE.length; i++) {
      const ch = TEXT_SEQUENCE[i];
      if (ch === " ") {
        cursorCol += wordSpaceCols;
        continue;
      }

      const bitmap = GLYPHS[ch];
      if (!bitmap) continue;

      for (let r = 0; r < charRows; r++) {
        for (let c = 0; c < charCols; c++) {
          if (bitmap[r][c] === "#") {
            const colPos = cursorCol + c;
            const x = startX + colPos * dotPitch;
            const y = startY - r * dotPitch;
            const normalizedX = colPos / totalCols;

            // Bright off-white on left -> muted grey on right
            const baseLum = THREE.MathUtils.lerp(
              0.93,
              0.36,
              Math.pow(normalizedX, 0.92),
            );

            particles.push({
              homeX: x,
              homeY: y,
              homeZ: 0,
              x: x + (Math.random() - 0.5) * 18,
              y: y + (Math.random() - 0.5) * 12,
              z: (Math.random() - 0.5) * 28,
              vx: 0,
              vy: 0,
              vz: 0,
              baseLum,
              normalizedX,
              charIdx: charIndexCounter,
              row: r,
              col: c,
              isGhost: 0.0,
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }
      cursorCol += charCols + charGap;
      charIndexCounter++;
    }

    // Subtle background matrix lattice around the text
    const padCols = 8;
    const padRows = 5;
    const gridTotalCols = Math.ceil(totalCols) + padCols * 2;
    const gridTotalRows = charRows + padRows * 2;
    const gridStartX = -(gridTotalCols * dotPitch) / 2;
    const gridStartY = ((gridTotalRows - 1) * dotPitch) / 2;

    for (let r = 0; r < gridTotalRows; r += 2) {
      for (let c = 0; c < gridTotalCols; c += 2) {
        const gx = gridStartX + c * dotPitch;
        const gy = gridStartY - r * dotPitch;
        particles.push({
          homeX: gx,
          homeY: gy,
          homeZ: -2.2,
          x: gx,
          y: gy,
          z: -2.2,
          vx: 0,
          vy: 0,
          vz: 0,
          baseLum: 0.07,
          normalizedX: c / gridTotalCols,
          charIdx: -1,
          row: r,
          col: c,
          isGhost: 1.0,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    // BufferGeometry & Custom GLSL ShaderMaterial
    const count = particles.length;
    const geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    const aBaseLum = new Float32Array(count);
    const aNormX = new Float32Array(count);
    const aIsGhost = new Float32Array(count);
    const aEnergy = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
      aBaseLum[i] = p.baseLum;
      aNormX[i] = p.normalizedX;
      aIsGhost[i] = p.isGhost;
      aEnergy[i] = 0.0;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aBaseLum", new THREE.BufferAttribute(aBaseLum, 1));
    geometry.setAttribute("aNormX", new THREE.BufferAttribute(aNormX, 1));
    geometry.setAttribute("aIsGhost", new THREE.BufferAttribute(aIsGhost, 1));
    geometry.setAttribute("aEnergy", new THREE.BufferAttribute(aEnergy, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: renderer.getPixelRatio() },
        uBaseSize: { value: 13.5 },
      },
      vertexShader: /* glsl */ `
        attribute float aBaseLum;
        attribute float aNormX;
        attribute float aIsGhost;
        attribute float aEnergy;

        uniform float uPixelRatio;
        uniform float uBaseSize;

        varying float vLum;
        varying float vEnergy;
        varying float vIsGhost;

        void main() {
          vLum = aBaseLum;
          vEnergy = aEnergy;
          vIsGhost = aIsGhost;

          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float sizeMult = aIsGhost > 0.5 ? 0.42 : (1.0 + aEnergy * 0.48);
          gl_PointSize = uBaseSize * sizeMult * uPixelRatio * (42.0 / -mvPosition.z);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vLum;
        varying float vEnergy;
        varying float vIsGhost;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float dist = length(uv);
          if (dist > 0.5) discard;

          float core = 1.0 - smoothstep(0.28, 0.36, dist);
          float halo = (1.0 - smoothstep(0.15, 0.5, dist)) * vEnergy * 0.55;

          vec3 baseColor = vec3(vLum, vLum, vLum * 0.97);
          vec3 pulseColor = vec3(1.0, 1.0, 1.0);
          vec3 finalColor = mix(baseColor, pulseColor, clamp(vEnergy * 0.85, 0.0, 1.0));

          float alpha = (core + halo) * (vIsGhost > 0.5 ? vLum : clamp(vLum + vEnergy * 0.5, 0.0, 1.0));
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
    });

    const pointCloud = new THREE.Points(geometry, material);
    scene.add(pointCloud);

    // Interaction (Raycast cursor + Tilt parallax)
    const mouseNDC = new THREE.Vector2(9999, 9999);
    const cursorWorld = new THREE.Vector3(9999, 9999, 0);
    const targetRotation = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

    let bootTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouseNDC, camera);
      raycaster.ray.intersectPlane(interactionPlane, cursorWorld);

      targetRotation.x = -mouseNDC.y * 0.12;
      targetRotation.y = mouseNDC.x * 0.16;
    };

    const onPointerLeave = () => {
      cursorWorld.set(9999, 9999, 0);
      targetRotation.set(0, 0);
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    replayRef.current = () => {
      bootTime = performance.now();
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        if (p.isGhost < 0.5) {
          p.x = p.homeX + (Math.random() - 0.5) * 16;
          p.y = p.homeY + (Math.random() - 0.5) * 10;
          p.z = (Math.random() - 0.5) * 30;
        }
      }
    };

    const handleResize = () => {
      if (!container) return;
      const width = Math.max(container.clientWidth, 320);
      const height = Math.max(container.clientHeight, 220);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);

      const logoWorldWidth = totalCols * dotPitch + 6.0;
      const vFOV = THREE.MathUtils.degToRad(camera.fov);
      const requiredZ = logoWorldWidth / camera.aspect / (2 * Math.tan(vFOV / 2));
      camera.position.z = Math.max(28, requiredZ);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    handleResize();

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(container);

    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;

      const elapsed = clock.getElapsedTime();
      const sinceBoot = (performance.now() - bootTime) * 0.001;
      const currentMode = modeRef.current;

      const posAttr = geometry.attributes.position as THREE.BufferAttribute;
      const energyAttr = geometry.attributes.aEnergy as THREE.BufferAttribute;

      // Left-to-right scanning wave position (-0.25 to 1.35)
      const waveHead = ((elapsed * 0.38) % 1.6) - 0.25;

      for (let i = 0; i < count; i++) {
        const p = particles[i];

        let targetX = p.homeX;
        let targetY = p.homeY;
        let targetZ = p.homeZ;
        let energy = 0.0;

        if (p.isGhost < 0.5) {
          // Mode 0: Left-to-Right Inference Activation Wave
          if (currentMode === 0) {
            const distFromWave = Math.abs(p.normalizedX - waveHead);
            const wavePulse = Math.max(0.0, 1.0 - distFromWave * 5.5);
            const smoothWave = wavePulse * wavePulse * (3.0 - 2.0 * wavePulse);
            targetZ +=
              smoothWave * 1.35 + Math.sin(elapsed * 2.2 + p.homeX * 0.5) * 0.15;
            energy = smoothWave * 0.95;
          }
          // Mode 1: 3D Radial Synaptic Ripple
          else if (currentMode === 1) {
            const radialDist = Math.hypot(p.homeX * 0.6, p.homeY);
            const ripple = Math.sin(radialDist * 1.4 - elapsed * 3.6);
            targetZ += ripple * 0.85;
            energy = Math.max(0.0, ripple) * 0.75;
          }
          // Mode 2: Stepped Character-by-Character Token Decode
          else if (currentMode === 2) {
            const activeChar = Math.floor((elapsed * 4.5) % 16);
            const charDiff = Math.abs(p.charIdx - activeChar);
            const tokenGlow =
              charDiff === 0 ? 1.0 : charDiff === 1 ? 0.35 : 0.0;
            targetZ += tokenGlow * 1.4;
            energy = tokenGlow;
          }
        } else {
          // Subtle ambient wave on background lattice
          const distFromWave = Math.abs(p.normalizedX - waveHead);
          energy = Math.max(0.0, 1.0 - distFromWave * 6.0) * 0.25;
        }

        // Cursor 3D magnetic repulsion & spotlight
        const dx = p.x - cursorWorld.x;
        const dy = p.y - cursorWorld.y;
        const distSq = dx * dx + dy * dy;
        const influenceRadius = p.isGhost > 0.5 ? 3.5 : 4.2;

        if (distSq < influenceRadius * influenceRadius) {
          const dist = Math.sqrt(distSq) + 0.001;
          const force = Math.pow(1.0 - dist / influenceRadius, 2.0);
          targetX += (dx / dist) * force * 0.85;
          targetY += (dy / dist) * force * 0.85;
          targetZ += force * 2.4;
          energy = Math.min(1.0, energy + force * 0.9);
        }

        // Staggered boot convergence stiffness
        const charDelay = Math.max(0, p.charIdx) * 0.045;
        const stiffness = sinceBoot > charDelay ? 0.11 : 0.015;
        const damping = 0.8;

        // Hooke's law spring integration
        p.vx = (p.vx + (targetX - p.x) * stiffness) * damping;
        p.vy = (p.vy + (targetY - p.y) * stiffness) * damping;
        p.vz = (p.vz + (targetZ - p.z) * stiffness) * damping;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        posAttr.setXYZ(i, p.x, p.y, p.z);
        energyAttr.setX(i, energy);
      }

      posAttr.needsUpdate = true;
      energyAttr.needsUpdate = true;

      // Smooth 3D tilt parallax following pointer
      pointCloud.rotation.x += (targetRotation.x - pointCloud.rotation.x) * 0.06;
      pointCloud.rotation.y += (targetRotation.y - pointCloud.rotation.y) * 0.06;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      id="deep-inference-stage"
      ref={containerRef}
      className="deep-inference-stage"
      role="img"
      aria-label="deep inference interactive Three.js dot-matrix wordmark"
      data-testid="dot-matrix-wordmark"
    >
      <div className="deep-inference-controls mono" role="toolbar" aria-label="Wordmark animation modes">
        <button
          type="button"
          className={`deep-inference-mode-btn ${activeMode === 0 ? "active" : ""}`}
          onClick={() => setActiveMode(0)}
        >
          INFERENCE WAVE
        </button>
        <button
          type="button"
          className={`deep-inference-mode-btn ${activeMode === 1 ? "active" : ""}`}
          onClick={() => setActiveMode(1)}
        >
          3D SYNAPTIC RIPPLE
        </button>
        <button
          type="button"
          className={`deep-inference-mode-btn ${activeMode === 2 ? "active" : ""}`}
          onClick={() => setActiveMode(2)}
        >
          TOKEN DECODE
        </button>
        <button
          type="button"
          className="deep-inference-mode-btn"
          onClick={() => replayRef.current?.()}
        >
          RE-ASSEMBLE
        </button>
      </div>
    </div>
  );
}
