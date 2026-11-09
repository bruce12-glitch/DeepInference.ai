import { useEffect, useRef, useState } from "react";
import { computeButtonGlowVariables } from "../utils/waterRippleMath";

const IMAGE_SRC = "./assets/aistudio/animated-lake.jpg";
const FALLBACK_IMAGE_SRC = "./assets/aistudio/animated-lake.jpg";
const MAX_W = 3840; // max canvas width = 4K

// Water outline in image coordinates (0-1, y down) from animated-lake.html
const MASK_POINTS: [number, number][] = [
  [0.33, 0.455],
  [0.5, 0.452],
  [0.67, 0.458],
  [0.72, 0.5],
  [0.8, 0.54],
  [1, 0.6],
  [1, 0.66],
  [0.88, 0.68],
  [0.78, 0.72],
  [0.62, 0.8],
  [0.5, 0.86],
  [0.4, 0.88],
  [0.28, 0.83],
  [0.18, 0.8],
  [0.05, 0.76],
  [0, 0.72],
  [0, 0.64],
  [0.1, 0.62],
  [0.22, 0.6],
  [0.31, 0.58],
  [0.34, 0.52],
  [0.32, 0.48],
];

const RAIN_DROPS_PER_SEC = 0.7;
const SIM_W = 640; // wave-simulation resolution (height auto-matches image)

const VS = `attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
const PREC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

/* ---- Wave simulation: real 2D wave equation, so ripples travel, interfere and fade like water ---- */
const FS_SIM =
  PREC +
  `
uniform sampler2D uState,uMask;
uniform vec2 uTex;
uniform float uAsp;
uniform vec4 uBrush[8];      // x, y, radius, push-down strength
void main(){
  vec2 uv=gl_FragCoord.xy*uTex;
  vec4 c=texture2D(uState,uv);
  float h=c.r, hp=c.g;
  float hl=texture2D(uState,uv-vec2(uTex.x,0.)).r, hr=texture2D(uState,uv+vec2(uTex.x,0.)).r;
  float hu=texture2D(uState,uv-vec2(0.,uTex.y)).r, hd=texture2D(uState,uv+vec2(0.,uTex.y)).r;
  float s=mix(.55,1.,smoothstep(.45,.88,uv.y)); s*=s;               // waves travel slower far away (perspective)
  float nh=2.*h-hp+s*(.8*(hl+hr-2.*h)+.14*(hu+hd-2.*h));            // y is foreshortened
  nh=mix(nh,(hl+hr+hu+hd)*.25,.035);                                // viscosity: fine ripples die first
  float mk=texture2D(uMask,uv).r;
  nh*=mix(.8,.9962,smoothstep(.15,.7,mk));                          // shore soaks up waves
  for(int i=0;i<8;i++){
    vec4 b=uBrush[i];
    if(b.w!=0.){
      vec2 d=(uv-b.xy)*vec2(uAsp,2.4);
      float q=dot(d,d)/(b.z*b.z);
      nh-=b.w*(1.-.6*q)*exp(-q);                                    // dip with a rim: water is displaced, not deleted
    }
  }
  gl_FragColor=vec4(clamp(nh,-.05,.05),h,0.,1.);
}`;

const FS =
  PREC +
  `
uniform sampler2D uImg,uMask,uSim;
uniform vec2 uRes,uView,uCtr,uSimSize;
uniform float uT,uAsp,uSimOn;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}

// calm ambient swell, perspective-correct
float H(vec2 uv){
  float zz=max(uv.y-.44,0.)+.09;
  vec2 w=vec2((uv.x-.5)*uAsp/zz,1./zz);
  float amb=.55*noise(w*5.+vec2(uT*.35,uT*.6))+.3*noise(w*11.-vec2(uT*.5,uT*.9))+.15*noise(w*23.+vec2(-uT*.4,uT*1.2));
  return amb*1.5*zz*zz;
}
// smooth bilinear read of the simulated water height
float Hs(vec2 uv){
  vec2 p=uv*uSimSize-.5, i=floor(p), f=fract(p), t=1./uSimSize;
  f=f*f*(3.-2.*f);
  float a=texture2D(uSim,(i+vec2(.5,.5))*t).r, b=texture2D(uSim,(i+vec2(1.5,.5))*t).r;
  float c=texture2D(uSim,(i+vec2(.5,1.5))*t).r, d=texture2D(uSim,(i+vec2(1.5,1.5))*t).r;
  return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}

void main(){
  vec2 s=vec2(gl_FragCoord.x/uRes.x,1.-gl_FragCoord.y/uRes.y);
  vec2 uv=(s-.5)*uView+uCtr;
  float t=uT;
  float m=texture2D(uMask,uv).r;

  float tree=max(smoothstep(.22,0.,min(uv.x,1.-uv.x)),smoothstep(.74,.96,uv.y))*smoothstep(.12,.3,uv.y)*(1.-m);
  vec2 base=uv+vec2(sin(t*1.1+uv.y*9.+uv.x*5.),.4*sin(t*.8+uv.x*7.))*.0016*tree;

  vec3 col=texture2D(uImg,base).rgb;
  float br=.85+.15*sin(t*.35)+.08*sin(t*.93+1.3);

  if(m>.01){
    float e=.0012;
    float h0=H(uv);
    vec2 sl=vec2(H(uv+vec2(e,0.))-h0,H(uv+vec2(0.,e))-h0)/e*.0045;
    if(uSimOn>.5){
      vec2 st=.9/uSimSize;
      vec2 g=vec2(Hs(uv+vec2(st.x,0.))-Hs(uv-vec2(st.x,0.)),Hs(uv+vec2(0.,st.y))-Hs(uv-vec2(0.,st.y)))/(2.*st);
      sl+=vec2(g.x/uAsp,g.y)*.65;
    }
    vec2 off=vec2(sl.x*.5,sl.y)*.016;
    vec3 c=vec3(texture2D(uImg,base+off*.8).r,texture2D(uImg,base+off).g,texture2D(uImg,base+off*1.25).b);

    vec3 N=normalize(vec3(-sl,1.));
    vec3 L=normalize(vec3(.25*sin(t*.23)-.15,-.7,.65));
    vec3 Hv=normalize(L+vec3(0.,0.,1.));
    float spec=pow(max(dot(N,Hv),0.),70.);
    float diff=dot(N,L)-L.z;
    float glint=smoothstep(.78,1.,noise(vec2(uv.x*uAsp*220.,uv.y*520.)+t*vec2(.7,1.3)))*smoothstep(.02,.2,length(sl));
    c*=1.+diff*1.6;
    c+=vec3(.78,.88,1.)*(spec*1.1+glint*.5)*br;
    float sheen=smoothstep(.35,1.,fbm(vec2(uv.x*uAsp*3.+t*.05,uv.y*9.-t*.04)));
    c+=vec3(.55,.68,.78)*sheen*.10*br;
    col=mix(col,c,m);
  }

  float skyW=1.-smoothstep(.12,.46,uv.y);
  float cl=fbm(vec2(uv.x*uAsp*2.2-t*.02,uv.y*2.5+t*.01));
  col+=vec3(.85,.92,1.)*smoothstep(.35,.85,cl)*skyW*(.07+.07*(.5+.5*sin(t*.3)));
  float shaft=pow(max(0.,sin((uv.x*uAsp+uv.y*.6)*7.-t*.12+fbm(uv*3.+t*.03)*3.)),6.);
  col+=vec3(.9,.95,1.)*shaft*(1.-smoothstep(0.,.8,uv.y))*(.05+.04*sin(t*.2))*(1.-m*.5);

  float mist=fbm(vec2(uv.x*uAsp*2.5-t*.015,uv.y*5.)+fbm(uv*2.+t*.02));
  float band=smoothstep(.22,.42,uv.y)*(1.-smoothstep(.42,.56,uv.y));
  col=mix(col,vec3(.62,.69,.71),smoothstep(.3,.8,mist)*(.28*band+.06));

  float rn=0.;
  for(int i=0;i<3;i++){
    float fi=float(i);
    float x=(uv.x*uAsp-uv.y*.22)*(55.+fi*55.);
    float rnd=hash(vec2(floor(x),fi*7.1));
    float line=1.-smoothstep(0.,.07,abs(fract(x)-.5));
    float y=fract(uv.y*(2.2+fi*.8)-t*(1.1+fi*.45+rnd*.3)+rnd*9.);
    float st=pow(y,7.)*(1.-smoothstep(.95,1.,y));
    rn+=line*st*step(.4,rnd)*(.32-.07*fi);
  }
  col+=vec3(.8,.87,.93)*rn*.55;

  vec2 vq=s-.5;
  col*=1.-dot(vq,vq)*.55;
  col+=(hash(gl_FragCoord.xy+fract(t)*100.)-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;

interface ThreeRiverLandscapeProps {
  onRippleEnergyChange?: (energy: number, active: boolean) => void;
}

export function ThreeRiverLandscape({ onRippleEnergyChange }: ThreeRiverLandscapeProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onRippleEnergyChange);
  callbackRef.current = onRippleEnergyChange;

  const [energyReadout, setEnergyReadout] = useState(0);
  const [waterActive, setWaterActive] = useState(false);

  useEffect(() => {
    const hero = heroRef.current;
    const cv = canvasRef.current;
    const hint = hintRef.current;
    if (!hero || !cv) return;

    let disposed = false;
    let rafId = 0;

    const gl = cv.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });

    const fallback = () => {
      if (!hero) return;
      hero.style.background = `#0b0f10 url(${IMAGE_SRC}) center/cover`;
    };

    if (!gl) {
      fallback();
      return;
    }

    const syncDomGlowVariables = (energy: number, ptrUv: { x: number; y: number }) => {
      const vars = computeButtonGlowVariables(energy, ptrUv);
      const root = document.documentElement;
      root.style.setProperty("--ripple-energy", energy.toFixed(3));
      root.style.setProperty("--ripple-glow-intensity", vars.glowIntensity);
      root.style.setProperty("--ripple-spread", vars.glowSpreadPx);
      root.style.setProperty("--ripple-angle", vars.glowAngleDeg);
      root.style.setProperty("--ripple-border-alpha", vars.borderAlpha);
    };

    syncDomGlowVariables(0, { x: 0.5, y: 0.65 });

    const img = new Image();
    img.crossOrigin = "anonymous";

    let cleanupListeners: (() => void) | null = null;

    img.onload = () => {
      if (disposed) return;

      const sh = (type: number, src: string) => {
        const o = gl.createShader(type);
        if (!o) return null;
        gl.shaderSource(o, src);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) {
          console.error(gl.getShaderInfoLog(o));
        }
        return o;
      };

      const mk = (fs: string) => {
        const pr = gl.createProgram();
        const vsShader = sh(gl.VERTEX_SHADER, VS);
        const fsShader = sh(gl.FRAGMENT_SHADER, fs);
        if (!pr || !vsShader || !fsShader) return null;
        gl.attachShader(pr, vsShader);
        gl.attachShader(pr, fsShader);
        gl.bindAttribLocation(pr, 0, "p");
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
          console.error(gl.getProgramInfoLog(pr));
          return null;
        }
        return pr;
      };

      const draw = mk(FS);
      const simP = mk(FS_SIM);
      if (!draw) {
        fallback();
        return;
      }

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      const setTex = (filter: number) => {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      };

      const tex = (unit: number, src: TexImageSource) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        setTex(gl.LINEAR);
        return t;
      };

      tex(0, img);

      // Soft water mask (1024x1024 canvas with blur)
      const MS = 1024;
      const mc = document.createElement("canvas");
      mc.width = mc.height = MS;
      const mx = mc.getContext("2d")!;
      mx.fillStyle = "#000";
      mx.fillRect(0, 0, MS, MS);
      mx.fillStyle = "#fff";
      const path = () => {
        mx.beginPath();
        MASK_POINTS.forEach(([x, y], i) => {
          if (i) mx.lineTo(x * MS, y * MS);
          else mx.moveTo(x * MS, y * MS);
        });
        mx.closePath();
      };
      if (typeof mx.filter === "string") {
        mx.filter = "blur(9px)";
        path();
        mx.fill();
        mx.filter = "none";
      } else {
        mx.shadowColor = "#fff";
        mx.shadowBlur = 18;
        path();
        mx.fill();
      }
      const maskData = mx.getImageData(0, 0, MS, MS).data;
      tex(1, mc);
      const maskAt = (u: number, v: number) =>
        u < 0 || v < 0 || u >= 1 || v >= 1
          ? 0
          : maskData[(((v * MS) | 0) * MS + ((u * MS) | 0)) * 4] / 255;

      // Ping-pong float (or half-float) targets for the 2D wave simulation
      const ASP = img.naturalWidth / img.naturalHeight;
      const SW = SIM_W;
      const SH = Math.round(SIM_W / ASP);
      gl.getExtension("OES_texture_float");
      gl.getExtension("WEBGL_color_buffer_float");
      const eh = gl.getExtension("OES_texture_half_float");
      gl.getExtension("EXT_color_buffer_half_float");
      const types: number[] = [gl.FLOAT as number].concat(
        eh ? [eh.HALF_FLOAT_OES as number] : [],
      );

      interface FboTarget {
        tex: WebGLTexture | null;
        fbo: WebGLFramebuffer | null;
      }

      let A: FboTarget | null = null;
      let B: FboTarget | null = null;

      const target = (type: number): FboTarget | null => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SW, SH, 0, gl.RGBA, type, null);
        setTex(gl.NEAREST);
        const f = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        return ok ? { tex: t, fbo: f } : null;
      };

      if (simP) {
        for (const ty of types) {
          A = target(ty);
          B = A && target(ty);
          if (A && B) break;
          A = B = null;
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const simOn = !!(A && B && simP);

      const U = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
      gl.useProgram(draw);
      gl.uniform1i(U(draw, "uImg"), 0);
      gl.uniform1i(U(draw, "uMask"), 1);
      gl.uniform1i(U(draw, "uSim"), 2);
      gl.uniform1f(U(draw, "uAsp"), ASP);
      gl.uniform1f(U(draw, "uSimOn"), simOn ? 1 : 0);
      gl.uniform2f(U(draw, "uSimSize"), SW, SH);
      const uRes = U(draw, "uRes");
      const uView = U(draw, "uView");
      const uCtr = U(draw, "uCtr");
      const uT = U(draw, "uT");

      let sBrush: WebGLUniformLocation | null = null;
      if (simOn && simP) {
        gl.useProgram(simP);
        gl.uniform1i(U(simP, "uState"), 2);
        gl.uniform1i(U(simP, "uMask"), 1);
        gl.uniform2f(U(simP, "uTex"), 1 / SW, 1 / SH);
        gl.uniform1f(U(simP, "uAsp"), ASP);
        sBrush = U(simP, "uBrush[0]");
      }

      let quality = 1;
      let view: [number, number] = [1, 1];
      let ctr: [number, number] = [0.5, 0.5];

      const resize = () => {
        if (!hero || !cv) return;
        const r = hero.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5) * quality;
        let w = Math.max(320, r.width) * dpr;
        let h = Math.max(360, r.height) * dpr;
        if (w > MAX_W) {
          h *= MAX_W / w;
          w = MAX_W;
        }
        cv.width = Math.max(2, Math.round(w));
        cv.height = Math.max(2, Math.round(h));
        const Ar = Math.max(1, r.width) / Math.max(1, r.height);
        view = Ar > ASP ? [1, ASP / Ar] : [Ar / ASP, 1];
        ctr = [0.5, Math.min(Math.max(0.56, view[1] / 2), 1 - view[1] / 2)];
        gl.useProgram(draw);
        gl.uniform2f(uRes, cv.width, cv.height);
        gl.uniform2f(uView, view[0], view[1]);
        gl.uniform2f(uCtr, ctr[0], ctr[1]);
      };

      const ro = new ResizeObserver(resize);
      ro.observe(hero);
      resize();

      /* ---- Input: finger / mouse pushes the water; the simulation does the rest ---- */
      const queue: [number, number, number, number][] = [];
      const push = (u: number, v: number, r: number, w: number) => {
        if (queue.length < 24) {
          queue.push([u, v, r * (0.52 + Math.max(0, v - 0.45) * 0.95), w]);
        }
      };

      const toUV = (clientX: number, clientY: number): [number, number] => {
        const r = hero.getBoundingClientRect();
        return [
          ((clientX - r.left) / Math.max(1, r.width) - 0.5) * view[0] + ctr[0],
          ((clientY - r.top) / Math.max(1, r.height) - 0.5) * view[1] + ctr[1],
        ];
      };

      let lp: { u: number; v: number; t: number } | null = null;
      let userEnergy = 0;
      let lastPtrUv = { x: 0.5, y: 0.65 };

      const hideHint = () => {
        if (hint) hint.style.opacity = "0";
      };

      const onPointerDown = (e: PointerEvent) => {
        const [u, v] = toUV(e.clientX, e.clientY);
        lp = { u, v, t: performance.now() };
        lastPtrUv = { x: u, y: 1 - v };
        if (maskAt(u, v) > 0.35) {
          push(u, v, 0.0085, 0.0016);
          userEnergy = Math.min(1, Math.max(userEnergy, 0.92));
          syncDomGlowVariables(userEnergy, lastPtrUv);
          hideHint();
        } else {
          // If clicked near the hero copy where water is nearby, still create a gentle ripple in the lake center
          const fallbackU = Math.max(0.32, Math.min(0.68, u));
          const fallbackV = Math.max(0.56, Math.min(0.78, v));
          if (maskAt(fallbackU, fallbackV) > 0.3) {
            push(fallbackU, fallbackV, 0.0085, 0.0015);
            userEnergy = Math.min(1, Math.max(userEnergy, 0.85));
            syncDomGlowVariables(userEnergy, { x: fallbackU, y: 1 - fallbackV });
            hideHint();
          }
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && !e.buttons) return;
        const [u, v] = toUV(e.clientX, e.clientY);
        const tm = performance.now();
        if (!lp) {
          lp = { u, v, t: tm };
          return;
        }
        const dist = Math.hypot((u - lp.u) * ASP, v - lp.v);
        if (dist < 0.0015) return;
        const speed = (dist / Math.max(tm - lp.t, 8)) * 1000; // image-widths per second
        const w = Math.min(0.0009, 0.00018 + speed * 0.00062); // subtle realistic wake
        const n = Math.min(8, Math.max(1, Math.ceil(dist / 0.009)));
        let touchedWater = false;
        for (let i = 1; i <= n; i++) {
          const a = i / n;
          const pu = lp.u + (u - lp.u) * a;
          const pv = lp.v + (v - lp.v) * a;
          if (maskAt(pu, pv) > 0.3) {
            push(pu, pv, 0.0068, n > 1 ? w * 0.48 : w);
            touchedWater = true;
          }
        }
        lp = { u, v, t: tm };
        if (touchedWater) {
          lastPtrUv = { x: u, y: 1 - v };
          userEnergy = Math.min(1, Math.max(userEnergy, Math.min(1, 0.45 + speed * 0.45)));
          syncDomGlowVariables(userEnergy, lastPtrUv);
          hideHint();
        }
      };

      const clearLp = () => {
        lp = null;
      };

      const parentHero = hero.closest(".hero") as HTMLElement | null;
      const targetElem = parentHero || hero;

      targetElem.addEventListener("pointerdown", onPointerDown);
      targetElem.addEventListener("pointermove", onPointerMove);
      targetElem.addEventListener("pointerup", clearLp);
      targetElem.addEventListener("pointercancel", clearLp);
      targetElem.addEventListener("pointerleave", clearLp);

      const hintTimer = window.setTimeout(hideHint, 8000);

      const zero = new Float32Array(32);
      const brush = new Float32Array(32);
      let src = A;
      let dst = B;

      const step = (b: Float32Array) => {
        if (!simP || !src || !dst) return;
        gl.useProgram(simP);
        gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
        gl.viewport(0, 0, SW, SH);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, src.tex);
        gl.uniform4fv(sBrush, b);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        const tmp = src;
        src = dst;
        dst = tmp;
      };

      const t0 = performance.now();
      const now = () => (performance.now() - t0) / 1000;
      let visible = true;
      const io = new IntersectionObserver((en) => {
        visible = en[0].isIntersecting;
      });
      io.observe(hero);

      let prev = performance.now();
      let acc = 0;
      let frames = 0;
      let avg = 0.016;
      let lastReactSync = 0;

      const frame = (ts: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(frame);
        const dt = Math.min((ts - prev) / 1000, 0.1);
        prev = ts;
        if (!visible || document.hidden) return;

        // Smooth decay of button edge illumination when water settles
        if (userEnergy > 0.001) {
          userEnergy = Math.max(0, userEnergy * Math.exp(-dt * 1.45));
          syncDomGlowVariables(userEnergy, lastPtrUv);
        }

        if (ts - lastReactSync > 120) {
          lastReactSync = ts;
          const rounded = Math.round(userEnergy * 100);
          const isActive = userEnergy > 0.06;
          setEnergyReadout(rounded);
          setWaterActive(isActive);
          callbackRef.current?.(userEnergy, isActive);
        }

        if (simOn) {
          acc += dt * RAIN_DROPS_PER_SEC;
          while (acc > 1) {
            acc--;
            for (let k = 0; k < 8; k++) {
              const u = Math.random();
              const v = 0.46 + Math.random() * 0.4;
              if (maskAt(u, v) > 0.8) {
                push(u, v, 0.0042, 0.0005 + Math.random() * 0.0005);
                break;
              }
            }
          }
          brush.fill(0);
          for (let i = 0; i < 8 && queue.length; i++) {
            const item = queue.shift()!;
            brush.set(item, i * 4);
          }
          const steps = Math.max(1, Math.min(4, Math.round(dt * 120)));
          for (let i = 0; i < steps; i++) {
            step(i ? zero : brush);
          }
        }

        avg = avg * 0.95 + dt * 0.05;
        if (++frames % 90 === 0 && avg > 0.026 && quality > 0.5) {
          quality *= 0.85;
          resize();
        }

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, cv.width, cv.height);
        gl.useProgram(draw);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, simOn && src ? src.tex : null);
        gl.uniform1f(uT, now());
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      rafId = requestAnimationFrame(frame);

      cleanupListeners = () => {
        window.clearTimeout(hintTimer);
        ro.disconnect();
        io.disconnect();
        targetElem.removeEventListener("pointerdown", onPointerDown);
        targetElem.removeEventListener("pointermove", onPointerMove);
        targetElem.removeEventListener("pointerup", clearLp);
        targetElem.removeEventListener("pointercancel", clearLp);
        targetElem.removeEventListener("pointerleave", clearLp);
      };
    };

    img.onerror = () => {
      if (img.src.indexOf(FALLBACK_IMAGE_SRC) === -1) {
        img.src = FALLBACK_IMAGE_SRC;
      } else {
        fallback();
      }
    };

    img.src = IMAGE_SRC;

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      cleanupListeners?.();
    };
  }, []);

  return (
    <div
      ref={heroRef}
      id="water-hero"
      className={`hero__water-stage ${waterActive ? "is-rippling" : ""}`}
      aria-label="Rainy alpine lake. Touch the water to make ripples."
      data-testid="three-river-landscape"
      data-ripple-active={waterActive ? "true" : "false"}
      data-ripple-energy={energyReadout}
    >
      <canvas ref={canvasRef} />
      <div ref={hintRef} className="hint">
        Touch the water
      </div>
    </div>
  );
}
