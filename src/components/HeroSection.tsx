import { useEffect, useRef, useState } from "react";
import { fbm } from "../perlin";

// ── Timing constants (ms) ────────────────────────────────────────
const LOGO_REVEAL_AT  = 600;
const LOGO_REVEAL_DUR = 2000;
const LOGO_SETTLE_AT  = LOGO_REVEAL_AT + LOGO_REVEAL_DUR + 500;
const PILL_APPEAR     = LOGO_SETTLE_AT + 400;

const EASE_NATURAL = "cubic-bezier(0.16, 1, 0.3, 1)";

// ═══════════════════════════════════════════════════════════════════
//  MESH GRADIENT  —  WebGL fragment shader
//
//  Industry approach (Stripe's gradient, Linear, etc.): render a single
//  full-screen quad and compute the colour per pixel on the GPU. Smooth
//  simplex-noise fbm + domain warping gives the soft, living blobs; the
//  palette ramp maps the noise field through the app's auto-mode colours.
//  Full-resolution + GPU = buttery smooth where a CSS/Canvas upscale was
//  blocky.
// ═══════════════════════════════════════════════════════════════════

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2  u_res;

// ── Ashima simplex noise 3D (webgl-noise, MIT) ──────────────────
vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2  C = vec2(1.0/6.0, 1.0/3.0);
  const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + 1.0 * C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3  ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

// Low octave count → smooth, soft blur rather than turbulent "liquid"
float fbm(vec3 p){
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 2; i++) {
    v += a * snoise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

// 7-stop palette ramp — mostly blue/violet, a single soft pink, warm white.
// Pink occupies only the very top of the ramp so it stays a small accent.
vec3 palette(float t){
  vec3 c0 = vec3( 29.0,  61.0, 224.0) / 255.0; // deep indigo
  vec3 c1 = vec3( 94.0, 127.0, 255.0) / 255.0; // electric blue
  vec3 c2 = vec3(120.0, 160.0, 255.0) / 255.0; // periwinkle
  vec3 c3 = vec3(168.0, 228.0, 255.0) / 255.0; // ice / sky
  vec3 c4 = vec3(150.0, 125.0, 235.0) / 255.0; // soft violet
  vec3 c5 = vec3(224.0, 168.0, 205.0) / 255.0; // soft pink (single accent)
  vec3 c6 = vec3(243.0, 236.0, 238.0) / 255.0; // warm white  #F3ECEE
  float s = clamp(t, 0.0, 1.0) * 6.0;
  vec3 col = c0;
  col = mix(col, c1, clamp(s - 0.0, 0.0, 1.0));
  col = mix(col, c2, clamp(s - 1.0, 0.0, 1.0));
  col = mix(col, c3, clamp(s - 2.0, 0.0, 1.0));
  col = mix(col, c4, clamp(s - 3.0, 0.0, 1.0));
  col = mix(col, c5, clamp(s - 4.0, 0.0, 1.0));
  col = mix(col, c6, clamp(s - 5.0, 0.0, 1.0));
  return col;
}

void main(){
  // aspect-correct coords so blobs stay round on wide screens
  vec2 p = v_uv;
  p.x *= u_res.x / u_res.y;
  p *= 0.85;                       // gentle zoom — big, soft, few blobs

  float t = u_time;

  // light domain warp — just enough to soften the bands, not churn them
  vec3 q = vec3(p, t * 0.07);
  float wx = fbm(q + vec3(1.7, 9.2, 0.0));
  float wy = fbm(q + vec3(8.3, 2.8, 0.0));

  vec3 r = vec3(p + vec2(wx, wy) * 0.28, t * 0.08);
  float n = fbm(r);
  n = n * 0.5 + 0.5;
  n = smoothstep(0.12, 0.88, n);   // soft, broad colour transitions
  n = pow(n, 1.45);                // bias toward the blue end — less pink overall

  vec3 col = palette(n);

  gl_FragColor = vec4(col, 1.0);
}`;

const MESH_SPEED = 0.10; // seconds → shader time; higher = livelier

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("shader compile error:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function MeshGradient() {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef       = useRef(0);

  useEffect(() => {
    const canvas    = canvasRef.current!;
    const container = containerRef.current!;
    const gl = canvas.getContext("webgl", { antialias: true, premultipliedAlpha: false })
            || canvas.getContext("experimental-webgl") as WebGLRenderingContext | null;
    if (!gl) return; // graceful no-op if WebGL unavailable

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("program link error:", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    // full-screen quad (two triangles)
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1,  -1, 1,
      -1,  1,  1, -1,   1, 1,
    ]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uRes  = gl.getUniformLocation(prog, "u_res");

    const RENDER_SCALE = 0.55; // gradient is smooth → sub-native is invisible & cheap
    function resize() {
      const w = Math.max(1, Math.round(container.clientWidth  * RENDER_SCALE));
      const h = Math.max(1, Math.round(container.clientHeight * RENDER_SCALE));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        gl!.viewport(0, 0, w, h);
        gl!.uniform2f(uRes, w, h);
      }
    }

    let running = true;
    const start = performance.now();
    function frame() {
      if (!running) return;
      resize();
      const t = (performance.now() - start) / 1000;
      gl!.uniform1f(uTime, t * MESH_SPEED * 10.0);
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);
      rafRef.current = requestAnimationFrame(frame);
    }
    rafRef.current = requestAnimationFrame(frame);

    return () => { running = false; cancelAnimationFrame(rafRef.current); };
  }, []);

  return (
    <div ref={containerRef} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          // overfill so the blur radius never reveals transparent edges
          top: "-10%", left: "-10%", width: "120%", height: "120%",
          display: "block",
          filter: "blur(55px)",
          WebkitFilter: "blur(55px)",
        }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
//  TEXT WALL  —  continuous justified wall of prose
//
//  No paragraphs, no gaps: greedy word-wrap fills every line edge-to-edge
//  and justifies it, so the whole hero reads as one dense block (like the
//  reference). White, low-opacity; a noise field shimmers per-word.
// ═══════════════════════════════════════════════════════════════════

const WALL_WORDS = `She woke on a floor she did not know. The ceiling was old plaster, water-stained in the shape of a coastline. The room smelled of damp stone and something mineral and sweet that she had no category for. Light through the high window was grey and morning. She had been lying on her side with her arm beneath her head, and when she lifted it her arm was numb. She stood. The numbness resolved. She walked to the door. The spare room had been empty since the spring. Ifian asked to use the table in the third week of autumn — not to sleep in, he had the room above the flour-shed, the corner room where you could hear the wood settling through the floor on cold nights, but a place to write that could be left between sessions without needing to be cleared. The writing box was cherrywood, small, the wood gone soft at the corners from handling. The ink he prepared fresh each morning before the household woke: oak gall, iron sulfate, gum arabic, in the proportions of the northern monasteries he had learned in his novitiate and had continued to use because they were correct. Her hand was warm. The wall remembered. Nothing else did. She hated this. She was magnificent at it. Filed under unknown, kept. He did not ask the next question. Her hands moved before the calculation finished. Two women separated by centuries touch the same buried thing. Neither knows what the other is. The connection between them will not be named.`.split(/\s+/);

const WALL_BASE_A   = 0.1;  // dim word alpha
const WALL_BRIGHT_A = 0.5;  // bright word alpha
const WALL_SPEED    = 0.08;   // shimmer speed (seconds-based) — clearly animating

interface WallWord { text: string; x: number; y: number; cx: number; cy: number; }
interface WallLayout { w: number; h: number; words: WallWord[]; }

function TextWall({ focusY }: { focusY: number }) {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef       = useRef(0);
  const layoutRef    = useRef<WallLayout | null>(null);
  const focusYRef    = useRef(focusY);

  // focal point of the logo/wordmark — text stays quiet here so the mark reads
  useEffect(() => { focusYRef.current = focusY; }, [focusY]);

  useEffect(() => {
    const canvas    = canvasRef.current!;
    const container = containerRef.current!;
    const ctx       = canvas.getContext("2d")!;
    let running     = true;
    const start     = performance.now();

    // Wait for the embedded Nasalization face so measureText is accurate,
    // then force a re-layout with the correct glyph metrics.
    if (document.fonts && document.fonts.load) {
      document.fonts.load('400 16px Nasalization').then(() => { layoutRef.current = null; });
    }

    function buildLayout(w: number, h: number, fontSize: number, lineH: number): WallLayout {
      const pad     = Math.max(8, fontSize * 0.6);
      const maxW    = w - pad * 2;
      const spaceW  = ctx.measureText(" ").width;
      const nLines  = Math.ceil(h / lineH) + 1;
      const words: WallWord[] = [];
      let wi = 0; // cyclic index into source words

      for (let li = 0; li < nLines; li++) {
        // greedily collect words that fit this line
        const lineWords: string[] = [];
        const widths: number[] = [];
        let sumW = 0;
        while (true) {
          const word = WALL_WORDS[wi % WALL_WORDS.length];
          const ww   = ctx.measureText(word).width;
          const next = lineWords.length === 0 ? ww : sumW + spaceW + ww;
          if (lineWords.length > 0 && next > maxW) break;
          lineWords.push(word);
          widths.push(ww);
          sumW = next;
          wi++;
          if (lineWords.length > 60) break; // safety
        }
        // justify: spread leftover space across the gaps
        const gaps = Math.max(1, lineWords.length - 1);
        const wordsW = widths.reduce((a, b) => a + b, 0);
        const gap = lineWords.length > 1 ? (maxW - wordsW) / gaps : spaceW;
        const y = li * lineH;
        let x = pad;
        for (let k = 0; k < lineWords.length; k++) {
          words.push({ text: lineWords[k], x, y, cx: x + widths[k] / 2, cy: y + fontSize / 2 });
          x += widths[k] + gap;
        }
      }
      return { w, h, words };
    }

    function frame() {
      if (!running) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w   = container.clientWidth;
      const h   = container.clientHeight;
      if (w === 0 || h === 0) { rafRef.current = requestAnimationFrame(frame); return; }

      const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw; canvas.height = ch;
        layoutRef.current = null; // force re-layout on resize
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const fontSize = Math.max(12, Math.min(18, w * 0.011));
      const lineH    = fontSize * 1.85;
      ctx.font         = `400 ${fontSize}px Nasalization, system-ui, sans-serif`;
      ctx.textBaseline = "top";

      if (!layoutRef.current || layoutRef.current.w !== w || layoutRef.current.h !== h) {
        layoutRef.current = buildLayout(w, h, fontSize, lineH);
      }
      const layout = layoutRef.current;

      const time    = (performance.now() - start) / 1000 * WALL_SPEED;
      const centerX = w / 2, centerY = h / 2;
      const maxR    = Math.hypot(w, h) * 0.62;

      // clear zone around the logo/wordmark — text dims to near-nothing here
      const fx = centerX;
      const fy = h * focusYRef.current;
      const rx = Math.min(w * 0.45, 460);
      const ry = h * 0.2;

      for (const word of layout.words) {
        // a moving noise field sweeps brightness across the wall — monotone
        // white, animated purely by opacity. Quantizing the value gives the
        // wall a discrete, stepped feel (vs. the smooth colour backdrop).
        const n = (fbm(
          word.cx / (w * 0.32) + time * 2.1,
          word.cy / (h * 0.32) + time * 1.3,
          3, 2.2, 0.5,
        ) + 1) * 0.5;

        // hard discrete tiers — words snap between brightness levels
        const LEVELS = 2;
        const nq = Math.round(Math.pow(n, 1.3) * (LEVELS - 1)) / (LEVELS - 1);

        const dist     = Math.hypot(word.cx - centerX, word.cy - centerY);
        const vignette = Math.max(0.55, 1 - (dist / maxR) * (dist / maxR) * 0.55);

        // elliptical clear zone: 0 at the focal point → 1 outside it
        const dxn  = (word.cx - fx) / rx;
        const dyn  = (word.cy - fy) / ry;
        const e    = Math.min(1, dxn * dxn + dyn * dyn);
        const clear = e * e * (3 - 2 * e);          // smoothstep
        const dim   = 0.08 + 0.92 * clear;          // ~0.08 under the logo

        const alpha = vignette * dim * (WALL_BASE_A + nq * (WALL_BRIGHT_A - WALL_BASE_A));

        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        ctx.fillText(word.text, word.x, word.y);
      }

      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => { running = false; cancelAnimationFrame(rafRef.current); };
  }, []);

  return (
    <div ref={containerRef} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      />
    </div>
  );
}

export function HeroSection() {
  const [logoReveal,  setLogoReveal]  = useState(0);
  const [settled,     setSettled]     = useState(false);
  const [pillVisible, setPillVisible] = useState(false);
  const logoRafRef = useRef(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const t = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms));

    t(LOGO_REVEAL_AT, () => {
      const start = performance.now();
      const dur   = LOGO_REVEAL_DUR;
      function tick() {
        const elapsed = performance.now() - start;
        const p       = Math.min(1, elapsed / dur);
        const eased   = 1 - Math.pow(1 - p, 5);
        setLogoReveal(eased);
        if (p < 1) logoRafRef.current = requestAnimationFrame(tick);
      }
      logoRafRef.current = requestAnimationFrame(tick);
    });

    t(LOGO_SETTLE_AT, () => setSettled(true));
    t(PILL_APPEAR,    () => setPillVisible(true));

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(logoRafRef.current);
    };
  }, []);

  // Proper linear-gradient mask on the whole background layer — the fade
  // starts high so the mesh + text wall dissolve into the page well above
  // the screenshots.
  const bottomFadeMask =
    "linear-gradient(to bottom, black 0%, black 12%, rgba(0,0,0,0.5) 42%, transparent 72%)";

  return (
    <section
      style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        background: "var(--bg)",
        overflow: "hidden",
      }}
    >
      {/* Background layer: WebGL mesh + text wall, clipped by bottom gradient mask */}
      <div
        style={{
          position: "absolute", inset: 0,
          zIndex: 0,
          pointerEvents: "none",
          WebkitMaskImage: bottomFadeMask,
          maskImage:       bottomFadeMask,
        }}
      >
        <MeshGradient />
        <TextWall focusY={settled ? 0.22 : 0.5} />
      </div>

      {/* Icon + wordmark + pill — true center, shifts to near-top on settle */}
      <div
        style={{
          position: "absolute",
          top:  settled ? "11%" : "50%",
          left: "50%",
          transform: settled
            ? "translate(-50%, 0) scale(0.62)"
            : "translate(-50%, -50%) scale(1)",
          zIndex: 2,
          display: "flex", flexDirection: "column", alignItems: "center",
          gap: "1.4rem",
          transition: settled
            ? `top 1.6s ${EASE_NATURAL}, transform 1.6s ${EASE_NATURAL}`
            : "none",
        }}
      >
        <div
          style={{
            opacity:    logoReveal,
            transform:  `scale(${0.82 + logoReveal * 0.18})`,
            willChange: "opacity, transform",
          }}
        >
          <picture style={{ display: "block", lineHeight: 0 }}>
            <source srcSet="/app-icon-dark.png" media="(prefers-color-scheme: dark)" />
            <img
              src="/app-icon-light.png"
              alt="Latent Write"
              style={{
                width: "min(180px, 28vw)",
                height: "auto",
                display: "block",
                borderRadius: "22.4%",
              }}
            />
          </picture>
        </div>

        {/* LATENT WRITE wordmark — supplied SVG, no drop shadow */}
        <img
          src="/assets/latent-write-textlogo.svg"
          alt="Latent Write"
          style={{
            opacity:   logoReveal,
            transform: `translateY(${(1 - logoReveal) * 8}px)`,
            width: "min(420px, 62vw)",
            height: "auto",
            display: "block",
            willChange: "opacity, transform",
          }}
        />

        <div className={`hero-pill-wrap ${pillVisible ? "hero-pill-wrap--visible" : ""}`}>
          <div className="glass-pill" style={{ padding: "0.6rem 1.6rem", backgroundColor: "#ffffff40", backdropFilter:"blur(3px) saturate(1.2)" }}>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "clamp(0.95rem, 2vw, 1.15rem)",
                color: "white",
                letterSpacing: "0.02em",
                textAlign: "center",
                margin: 0,
                position: "relative",
                zIndex: 1,
              }}
            >
              The writing surface that understands your novel.
            </p>
          </div>
        </div>
      </div>

      {/* Screenshots — slide up from off-screen */}
      <div
        className="showcase-grid"
        style={{
          position: "absolute",
          bottom: settled ? "0" : "-40%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: settled ? 1 : 0,
          zIndex: 2,
          transition: settled
            ? `bottom 1.6s ${EASE_NATURAL}, opacity 1.2s ${EASE_NATURAL}`
            : "none",
        }}
      >
        <Screen num={3} label="Story Graph"  className="showcase-screen--left"   />
        <Screen num={1} label="Writing"      className="showcase-screen--center" />
        <Screen num={2} label="Analysis"     className="showcase-screen--right"  />
      </div>

      <style>{`
        /* Wrapper only handles the entrance — the inner .glass-pill supplies
           the proper specular border (::before) shared by all glass boxes,
           plus a little extra space so it sits lower than the wordmark. */
        .hero-pill-wrap {
          margin-top: 0.9rem;
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.8s ${EASE_NATURAL},
                      transform 0.8s ${EASE_NATURAL};
        }
        .hero-pill-wrap--visible {
          opacity: 1;
          transform: translateY(0);
        }

        .showcase-grid {
          display: flex;
          align-items: flex-start;
          justify-content: center;
          max-width: 1300px;
          width: 100%;
          padding: 0 clamp(1rem, 3vw, 2rem);
          gap: 0;
        }
        .showcase-screen {
          flex-shrink: 0;
          border-radius: 10px;
          overflow: visible;
        }
        .showcase-screen picture {
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 8px 40px rgba(0,0,0,0.10), 0 2px 10px rgba(0,0,0,0.04);
          border: 1px solid var(--border);
          display: block;
        }
        .showcase-screen--left {
          width: 48%;
          transform: rotate(-1.5deg) translateY(28px);
          z-index: 1;
          margin-right: -10%;
        }
        .showcase-screen--center {
          width: 52%;
          transform: translateY(0);
          z-index: 3;
          position: relative;
        }
        .showcase-screen--right {
          width: 48%;
          transform: rotate(1.5deg) translateY(36px);
          z-index: 2;
          margin-left: -10%;
        }
      `}</style>
    </section>
  );
}

function Screen({
  num, label, className,
}: { num: 1 | 2 | 3; label: string; className: string }) {
  return (
    <div className={`showcase-screen ${className}`}>
      <picture style={{ display: "block", lineHeight: 0, width: "100%" }}>
        <source
          srcSet={`/app-screenshot-${num}-dark.png`}
          media="(prefers-color-scheme: dark)"
        />
        <img
          src={`/app-screenshot-${num}.png`}
          alt={label}
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </picture>
    </div>
  );
}
