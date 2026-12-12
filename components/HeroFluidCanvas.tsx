"use client";

import { useEffect, useRef } from "react";
import { Renderer, RenderTarget, Program, Mesh, Triangle, Vec2 } from "ogl";

export type FluidPulseHandler = (nx: number, ny: number) => void;

/**
 * Dedicated NULLSEC Kinetic Flip-Dot GPU Matrix (OGL WebGL2 / WebGL1).
 *
 * Inspired by Dieter Rams / Braun electromechanical flip-dot displays and
 * strictly locked to NULLSEC's 4-colour palette (#0F0F12 Void, #F2EFE8 Bone,
 * #FF6B1A Blood, #8A8A8A Ash):
 *
 * - Long decaying comet wake: GPU ping-pong FBO stores smooth density wake (r),
 *   click pulse ring (g), and directional pointer velocity (b, a) with subtle
 *   advection so swiping leaves a fluid ~1.4 s ribbon of cascading square tiles.
 * - Physical magnetic drag: each square cell physically leans & shifts along
 *   the cursor's movement vector, then elastically snaps back to its lattice.
 * - Scroll-linked cascade wave: scrolling down out of the Hero (or back up)
 *   drives a live horizontal flip-dot wavefront synced to scroll progress &
 *   velocity.
 */

const VERTEX = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

// Ping-pong GPU kinetic wake buffer:
//   r = wake intensity (long smooth comet trail)
//   g = radial click / target-lock pulse wave
//   b = encoded local horizontal drag velocity (0.5 = 0)
//   a = encoded local vertical drag velocity   (0.5 = 0)
const WAKE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPrev;
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform vec2 uMouse;
  uniform vec2 uPrevMouse;
  uniform vec2 uVel;
  uniform float uActive;
  uniform vec2 uPulseOrigin;
  uniform float uPulseRadius;
  uniform float uPulseAlpha;

  float distToSegment(vec2 p, vec2 a, vec2 b, float aspect) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    pa.x *= aspect;
    ba.x *= aspect;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    vec4 prevC = texture2D(uPrev, vUv);
    vec2 prevVel = (prevC.ba - 0.5) * 2.0;

    // Slight semi-Lagrangian advection so the flip-dot trail physically drifts
    // forward along the swipe direction before settling!
    vec2 advUv = clamp(vUv - prevVel * 0.0028, vec2(0.001), vec2(0.999));

    vec4 c = texture2D(uPrev, advUv);
    vec4 l = texture2D(uPrev, advUv - vec2(uTexel.x, 0.0));
    vec4 r = texture2D(uPrev, advUv + vec2(uTexel.x, 0.0));
    vec4 t = texture2D(uPrev, advUv + vec2(0.0, uTexel.y));
    vec4 b = texture2D(uPrev, advUv - vec2(0.0, uTexel.y));

    vec4 diffused = c * 0.90 + (l + r + t + b) * 0.025;

    // Long expressive comet trail (~2.2 s) so the full swipe gesture stays visible
    float wake = diffused.r * 0.986;
    float pulse = diffused.g * 0.945;
    vec2 vel = (diffused.ba - 0.5) * 2.0 * 0.92;

    if (uActive > 0.5) {
      float d = distToSegment(vUv, uPrevMouse, uMouse, uAspect);
      // Clean ribbon width: orange spine in the center, crisp white cubes flanking both sides
      float speed = length(uVel);
      float brushR = mix(0.0022, 0.0044, clamp(speed * 1.4, 0.0, 1.0));
      float brush = exp(-(d * d) / brushR);
      float strength = clamp(0.84 + speed * 0.35, 0.84, 1.0);
      wake = max(wake, brush * strength);

      // Inject directional drag vector into cells touched by the cursor
      vec2 clampedVel = clamp(uVel * 2.4, vec2(-1.0), vec2(1.0));
      vel = mix(vel, clampedVel, clamp(brush * 0.88, 0.0, 1.0));
    }

    // Crisp click / target-lock radial pulse ring
    if (uPulseAlpha > 0.01) {
      vec2 dp = vUv - uPulseOrigin;
      dp.x *= uAspect;
      float dist = length(dp);
      float ringDist = abs(dist - uPulseRadius);
      float ring = exp(-(ringDist * ringDist) / 0.00085) * uPulseAlpha;
      pulse = max(pulse, ring);
      if (dist > 0.001) {
        vel = mix(vel, normalize(dp) * 0.85, clamp(ring * 0.75, 0.0, 1.0));
      }
    }

    gl_FragColor = vec4(
      clamp(wake, 0.0, 1.0),
      clamp(pulse, 0.0, 1.0),
      clamp(vel.x * 0.5 + 0.5, 0.0, 1.0),
      clamp(vel.y * 0.5 + 0.5, 0.0, 1.0)
    );
  }
`;

// Dedicated Kinetic Flip-Dot Display Shader
const FLIPDOT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uWake;
  uniform float uAspect;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uActive;
  uniform float uScrollProg;   // 0 at top of Hero -> 1 as Hero exits viewport
  uniform float uScrollEnergy; // 0..1 spike driven by live scroll speed
  uniform float uScrollDir;    // +1 scrolling down, -1 scrolling up

  void main() {
    vec3 voidCol  = vec3(0.0588, 0.0588, 0.0706); // #0F0F12
    vec3 ashCol   = vec3(0.5412, 0.5412, 0.5412); // #8A8A8A
    vec3 boneCol  = vec3(0.9490, 0.9373, 0.9098); // #F2EFE8
    vec3 bloodCol = vec3(1.0000, 0.4196, 0.1020); // #FF6B1A

    // Fine architectural micro-cube lattice
    float rows = 46.0;
    vec2 gridCount = vec2(floor(rows * uAspect), rows);
    vec2 cellId = floor(vUv * gridCount);
    vec2 cellUv = (cellId + 0.5) / gridCount;
    vec2 local = fract(vUv * gridCount) - 0.5; // [-0.5, 0.5]

    vec4 w = texture2D(uWake, cellUv);
    float wake = w.r;
    float pulse = w.g;
    vec2 cellVel = (w.ba - 0.5) * 2.0;

    // ── Scroll-linked cascading wavefront across the matrix ──
    // As you scroll down, a razor-clean diagonal/horizontal wave sweeps upward
    // across the cells, flipping them in Bone & Blood and pulling them vertically.
    float waveFrontY = mix(0.08, 0.96, clamp(uScrollProg * 1.45, 0.0, 1.0));
    float diagBias = (cellUv.x - 0.5) * 0.14;
    float distWave = abs(cellUv.y - (waveFrontY + diagBias));
    float scrollBand = exp(-(distWave * distWave) / 0.016) * clamp(uScrollEnergy * 1.35 + smoothstep(0.02, 0.35, uScrollProg) * 0.55, 0.0, 1.0);

    // Subtle magnetic pull toward live cursor for cells right beside pointer
    vec2 magShift = vec2(0.0);
    if (uActive > 0.5) {
      vec2 toMouse = vec2((uMouse.x - cellUv.x) * uAspect, uMouse.y - cellUv.y);
      float dm = length(toMouse);
      if (dm > 0.001 && dm < 0.22) {
        float pull = (1.0 - dm / 0.22);
        magShift = normalize(toMouse) * pull * pull * 0.14;
      }
    }

    // Physical kinetic cell displacement: squares LEAN & FOLLOW your cursor
    // movement vector + shift vertically with scroll inertia!
    vec2 scrollShift = vec2(0.0, uScrollDir * scrollBand * 0.16);
    vec2 disp = clamp(cellVel * 0.22 + magShift + scrollShift, vec2(-0.24), vec2(0.24));
    vec2 shiftedLocal = local - disp;

    // Subtle breathing shimmer at rest
    float idle = 0.025 * sin(uTime * 1.35 + cellId.x * 0.32 + cellId.y * 0.24);
    float signal = clamp(wake * 1.05 + pulse * 1.0 + scrollBand * 0.92 + max(0.0, idle), 0.0, 1.0);

    // Quantized mechanical cube steps (crisp uniform small cubes along the trail)
    float stepped = floor(signal * 7.0 + 0.5) / 7.0;
    float baseHalf = mix(0.038, 0.31, stepped);

    // Subtle directional stretch along swipe or scroll momentum
    float velMag = length(cellVel);
    vec2 boxHalf = vec2(
      baseHalf * (1.0 + abs(cellVel.x) * 0.16),
      baseHalf * (1.0 + abs(cellVel.y) * 0.16 + scrollBand * 0.22)
    );

    // Crisp 0px square SDF
    vec2 d = abs(shiftedLocal) - boxHalf;
    float sdf = max(d.x, d.y);
    float squareMask = 1.0 - smoothstep(-0.025, 0.025, sdf);

    // Outer edge of the trail = crisp hollow white cubes; mid flanks = solid white cubes;
    // center spine = solid vivid orange (#FF6B1A) cubes (zero muddy peach blending!)
    vec2 innerD = abs(shiftedLocal) - max(boxHalf - vec2(0.085), vec2(0.0));
    float hollow = smoothstep(-0.02, 0.02, max(innerD.x, innerD.y));
    float fillStyle = mix(hollow, 1.0, smoothstep(0.32, 0.48, signal));

    float isOrangeCore = smoothstep(0.60, 0.68, wake * 0.96 + pulse * 0.92 + scrollBand * 0.85);
    vec3 whiteFlank = mix(ashCol * 0.45, boneCol, smoothstep(0.05, 0.24, signal));
    vec3 cellCol = mix(whiteFlank, bloodCol, isOrangeCore);

    float alpha = mix(0.24, 0.98, smoothstep(0.04, 0.26, signal)) * squareMask * fillStyle;

    float edgeFade = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    gl_FragColor = vec4(mix(voidCol, cellCol, alpha * edgeFade), 1.0);
  }
`;

type DoubleFBO = {
  read: RenderTarget;
  write: RenderTarget;
  swap: () => void;
};

export function HeroFluidCanvas({
  onRegisterPulse,
}: {
  onRegisterPulse?: (fn: FluidPulseHandler | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        canvas,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: false,
        antialias: true,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0.0588, 0.0588, 0.0706, 1);

    const isWebGL2 = gl.renderer.isWebgl2;
    let halfFloatType: number = gl.UNSIGNED_BYTE;
    let rgbaInternal: number = gl.RGBA;
    let filterLinear = true;

    if (isWebGL2) {
      const extFloat = gl.getExtension("EXT_color_buffer_float");
      const extHalf = gl.getExtension("EXT_color_buffer_half_float");
      gl.getExtension("OES_texture_float_linear");
      if (extFloat || extHalf) {
        halfFloatType = (gl as WebGL2RenderingContext).HALF_FLOAT;
        rgbaInternal = (gl as WebGL2RenderingContext).RGBA16F;
      }
    } else {
      const extHalf = gl.getExtension("OES_texture_half_float");
      const extLinear = gl.getExtension("OES_texture_half_float_linear");
      if (extHalf) {
        halfFloatType = extHalf.HALF_FLOAT_OES;
        filterLinear = Boolean(extLinear);
      }
    }

    const wakeRes = 256;
    const f = filterLinear ? gl.LINEAR : gl.NEAREST;
    const makeTarget = () =>
      new RenderTarget(gl, {
        width: wakeRes,
        height: wakeRes,
        type: halfFloatType,
        format: gl.RGBA,
        internalFormat: rgbaInternal,
        minFilter: f,
        magFilter: f,
        depth: false,
        stencil: false,
      });

    const wakeFbo: DoubleFBO = {
      read: makeTarget(),
      write: makeTarget(),
      swap() {
        const tmp = wakeFbo.read;
        wakeFbo.read = wakeFbo.write;
        wakeFbo.write = tmp;
      },
    };

    // Initialize FBO to neutral velocity (0, 0, 0.5, 0.5) so zero initial drift
    const initClear = (target: RenderTarget) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.buffer);
      gl.clearColor(0, 0, 0.5, 0.5);
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
    initClear(wakeFbo.read);
    initClear(wakeFbo.write);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0.0588, 0.0588, 0.0706, 1);

    const wakeTexel = new Vec2(1 / wakeRes, 1 / wakeRes);
    const geometry = new Triangle(gl);

    const wakeProgram = new Program(gl, {
      vertex: VERTEX,
      fragment: WAKE_FRAG,
      uniforms: {
        uPrev: { value: null },
        uTexel: { value: wakeTexel },
        uAspect: { value: 1 },
        uMouse: { value: new Vec2(-2, -2) },
        uPrevMouse: { value: new Vec2(-2, -2) },
        uVel: { value: new Vec2(0, 0) },
        uActive: { value: 0 },
        uPulseOrigin: { value: new Vec2(0.5, 0.5) },
        uPulseRadius: { value: 0 },
        uPulseAlpha: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    });

    const flipdotProgram = new Program(gl, {
      vertex: VERTEX,
      fragment: FLIPDOT_FRAG,
      uniforms: {
        uWake: { value: null },
        uAspect: { value: 1 },
        uTime: { value: 0 },
        uMouse: { value: new Vec2(0.5, 0.5) },
        uActive: { value: 0 },
        uScrollProg: { value: 0 },
        uScrollEnergy: { value: 0 },
        uScrollDir: { value: 1 },
      },
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new Mesh(gl, { geometry, program: flipdotProgram });

    let aspect = 1;
    let heroH = 900;
    const resize = () => {
      const r = hero.getBoundingClientRect();
      const w = Math.max(1, r.width);
      heroH = Math.max(1, r.height);
      aspect = w / heroH;
      renderer.setSize(w, heroH);
    };
    resize();

    const mouse = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, psx: 0.5, psy: 0.5, active: false };
    const pulse = { x: 0.5, y: 0.5, r: 0, alpha: 0 };
    const scrollState = { lastY: window.scrollY, energy: 0, dir: 1 };

    const triggerPulse: FluidPulseHandler = (nx, ny) => {
      pulse.x = nx;
      pulse.y = ny;
      pulse.r = 0.01;
      pulse.alpha = 1;
    };
    onRegisterPulse?.(triggerPulse);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width);
      const ny = 1 - (e.clientY - r.top) / Math.max(1, r.height);
      if (!mouse.active) {
        mouse.sx = nx;
        mouse.sy = ny;
        mouse.psx = nx;
        mouse.psy = ny;
      }
      mouse.x = nx;
      mouse.y = ny;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - scrollState.lastY;
      scrollState.lastY = y;
      if (Math.abs(dy) > 0.5) {
        scrollState.dir = dy > 0 ? 1 : -1;
        scrollState.energy = Math.min(1, scrollState.energy + Math.abs(dy) * 0.016);
      }
    };

    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    io.observe(hero);

    const ro = new ResizeObserver(() => resize());
    ro.observe(hero);

    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    const startAt = performance.now();
    let lastAt = startAt;
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) {
        lastAt = now;
        return;
      }

      const dt = Math.min(0.04, Math.max(0.004, (now - lastAt) * 0.001));
      lastAt = now;
      const elapsed = (now - startAt) * 0.001;

      mouse.psx = mouse.sx;
      mouse.psy = mouse.sy;
      if (mouse.active) {
        mouse.sx += (mouse.x - mouse.sx) * 0.24;
        mouse.sy += (mouse.y - mouse.sy) * 0.24;
      }
      const vx = ((mouse.sx - mouse.psx) * aspect) / dt * 0.25;
      const vy = (mouse.sy - mouse.psy) / dt * 0.25;

      if (pulse.alpha > 0.005) {
        pulse.r += dt * 0.92;
        pulse.alpha = Math.max(0, 1 - pulse.r / 0.95);
      } else {
        pulse.alpha = 0;
      }

      // Smoothly decay scroll cascade energy
      scrollState.energy *= Math.pow(0.08, dt);
      const scrollProg = Math.max(0, Math.min(1, window.scrollY / Math.max(1, heroH)));

      // Pass 1: Update GPU comet trail + directional drag velocity FBO
      wakeProgram.uniforms.uPrev.value = wakeFbo.read.texture;
      wakeProgram.uniforms.uAspect.value = aspect;
      wakeProgram.uniforms.uMouse.value.set(mouse.sx, mouse.sy);
      wakeProgram.uniforms.uPrevMouse.value.set(mouse.psx, mouse.psy);
      wakeProgram.uniforms.uVel.value.set(vx, vy);
      wakeProgram.uniforms.uActive.value = mouse.active ? 1 : 0;
      wakeProgram.uniforms.uPulseOrigin.value.set(pulse.x, pulse.y);
      wakeProgram.uniforms.uPulseRadius.value = pulse.r;
      wakeProgram.uniforms.uPulseAlpha.value = pulse.alpha;

      mesh.program = wakeProgram;
      renderer.render({ scene: mesh, target: wakeFbo.write, clear: false });
      wakeFbo.swap();

      // Pass 2: Render Kinetic Flip-Dot Matrix
      flipdotProgram.uniforms.uWake.value = wakeFbo.read.texture;
      flipdotProgram.uniforms.uAspect.value = aspect;
      flipdotProgram.uniforms.uTime.value = elapsed;
      flipdotProgram.uniforms.uMouse.value.set(mouse.sx, mouse.sy);
      flipdotProgram.uniforms.uActive.value = mouse.active ? 1 : 0;
      flipdotProgram.uniforms.uScrollProg.value = scrollProg;
      flipdotProgram.uniforms.uScrollEnergy.value = scrollState.energy;
      flipdotProgram.uniforms.uScrollDir.value = scrollState.dir;

      mesh.program = flipdotProgram;
      renderer.render({ scene: mesh, clear: false });
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      onRegisterPulse?.(null);
      io.disconnect();
      ro.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [onRegisterPulse]);

  return <canvas ref={canvasRef} aria-hidden="true" className="hero-fluid-canvas" />;
}
