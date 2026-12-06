"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, InstancedBufferAttribute, PlaneGeometry } from "three";
import type { Group, InstancedMesh, LineBasicMaterial, ShaderMaterial } from "three";

/**
 * The site-wide lab floor (one WebGL context): a dot field with a slow wave that the pointer ripples and a click
 * shocks, signal pulses travelling along the grid lines (instanced), and a few wireframe devices drifting at depth.
 * The camera drifts with page scroll. Mobile gets the dots only. Quality steps down if FPS stays under 45 for 2 s:
 * first pulses + wireframes go, then the whole field (the CSS dots and aurora underneath remain).
 */

const SPACING = 0.62;

const WAVE = /* glsl */ `
  float wave(vec2 xz, float t) {
    return sin(xz.x * 0.21 + t * 0.32) * 0.6 + cos(xz.y * 0.26 + t * 0.24) * 0.45 + sin((xz.x + xz.y) * 0.11 + t * 0.17) * 0.35;
  }
`;

const dotVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  uniform float uAspect;
  uniform vec2 uPointer;
  uniform float uPointerOn;
  uniform vec3 uShock;
  attribute float aAccent;
  attribute float aSeed;
  varying float vAccent;
  varying float vFog;
  varying float vLight;
  ${WAVE}
  void main() {
    vec3 p = position;
    p.y += wave(p.xz, uTime);
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    vec2 ndc = clip.xy / clip.w;
    vec2 d = (ndc - uPointer) * vec2(uAspect, 1.0);
    float dist = length(d);
    float ripple = uPointerOn * exp(-dist * dist * 14.0) * sin(dist * 26.0 - uTime * 4.5);
    float light = uPointerOn * exp(-dist * dist * 9.0);
    float shock = 0.0;
    if (uShock.z >= 0.0) {
      vec2 ds = (ndc - uShock.xy) * vec2(uAspect, 1.0);
      float w = length(ds) - uShock.z * 1.5;
      shock = exp(-w * w * 90.0) * (1.0 - smoothstep(0.0, 1.4, uShock.z));
    }
    p.y += ripple * 0.32 + shock * 0.8;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    vFog = smoothstep(32.0, 6.0, depth);
    vAccent = aAccent;
    vLight = light + shock;
    gl_PointSize = uPixel * (1.25 + aSeed * 0.8 + vLight * 1.1) * (14.0 / depth);
  }
`;

const dotFragment = /* glsl */ `
  varying float vAccent;
  varying float vFog;
  varying float vLight;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    vec3 chalk = vec3(0.925, 0.937, 0.957);
    vec3 run = vec3(1.0, 0.698, 0.141);
    vec3 ion = vec3(0.361, 0.784, 1.0);
    vec3 col = mix(chalk, run, vAccent);
    col = mix(col, ion, clamp(vLight, 0.0, 1.0) * 0.55 * (1.0 - vAccent));
    float alpha = (mix(0.35, 0.7, vAccent) + clamp(vLight, 0.0, 1.0) * 0.45) * vFog;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

const pulseVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  attribute float aLane;
  attribute float aAxis;
  attribute float aOffset;
  attribute float aSpeed;
  attribute float aAmber;
  varying vec2 vUv;
  varying float vAmber;
  varying float vFog;
  varying float vEdge;
  ${WAVE}
  void main() {
    float L = 34.0;
    float s = mod(aOffset + uPhase * aSpeed, L);
    vec2 dir = aAxis < 0.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec2 start = aAxis < 0.5 ? vec2(-L * 0.5, -aLane) : vec2(aLane, -L);
    vec2 xz = start + dir * (s + position.x * 1.8);
    xz += vec2(dir.y, dir.x) * position.y * 0.07;
    vec3 p = vec3(xz.x, wave(xz, uTime) + 0.02, xz.y);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vFog = smoothstep(32.0, 6.0, -mv.z);
    vEdge = smoothstep(0.0, 3.0, s) * (1.0 - smoothstep(L - 3.0, L, s));
    vUv = uv;
    vAmber = aAmber;
  }
`;

const pulseFragment = /* glsl */ `
  varying vec2 vUv;
  varying float vAmber;
  varying float vFog;
  varying float vEdge;
  void main() {
    vec3 ion = vec3(0.361, 0.784, 1.0);
    vec3 run = vec3(1.0, 0.698, 0.141);
    float head = pow(vUv.x, 2.2);
    float across = 1.0 - abs(vUv.y - 0.5) * 2.0;
    float a = head * across * vFog * vEdge * 0.95;
    gl_FragColor = vec4(mix(ion, run, vAmber) * a, a);
  }
`;

/** Pointer + scroll state shared by every layer, written by window listeners (no React state per frame). */
type Live = {
  pointer: { x: number; y: number; on: number; target: number };
  shock: { x: number; y: number; at: number };
  scroll: { y: number; v: number; max: number };
};

type LiveRef = { readonly current: Live };

function useLive(fine: boolean): LiveRef {
  const ref = useRef<Live>({ pointer: { x: 0, y: 0, on: 0, target: 0 }, shock: { x: 0, y: 0, at: -1 }, scroll: { y: 0, v: 0, max: 1 } });
  useEffect(() => {
    const live = ref.current;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      live.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      live.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      live.pointer.target = 1;
    };
    const onLeave = () => (live.pointer.target = 0);
    const onDown = (e: PointerEvent) => {
      if (!fine && e.pointerType === "mouse") return;
      live.shock.x = (e.clientX / window.innerWidth) * 2 - 1;
      live.shock.y = -((e.clientY / window.innerHeight) * 2 - 1);
      live.shock.at = performance.now();
    };
    const measure = () => (live.scroll.max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    measure();
    if (fine) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerdown", onDown, { passive: true });
    }
    return () => {
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [fine]);
  return ref;
}

function Dots({ count, liveRef }: { count: number; liveRef: LiveRef }) {
  const mat = useRef<ShaderMaterial>(null);
  const { positions, accents, seeds } = useMemo(() => {
    const cols = Math.round(Math.sqrt(count * 2));
    const rows = Math.ceil(count / cols);
    const positions = new Float32Array(cols * rows * 3);
    const accents = new Float32Array(cols * rows);
    const seeds = new Float32Array(cols * rows);
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        positions[i * 3] = (c - cols / 2) * SPACING;
        positions[i * 3 + 2] = -r * SPACING;
        const h = Math.sin(i * 12.9898) * 43758.5453;
        const f = h - Math.floor(h);
        accents[i] = f > 0.986 ? 1 : 0;
        seeds[i] = f;
        i++;
      }
    }
    return { positions, accents, seeds };
  }, [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixel: { value: 1 },
      uAspect: { value: 1 },
      uPointer: { value: [0, 0] },
      uPointerOn: { value: 0 },
      uShock: { value: [0, 0, -1] },
    }),
    [],
  );

  useFrame((state, dt) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uPixel.value = state.gl.getPixelRatio();
    u.uAspect.value = state.size.width / Math.max(1, state.size.height);
    const p = liveRef.current.pointer;
    p.on += (p.target - p.on) * Math.min(1, dt * 4);
    u.uPointer.value = [p.x, p.y];
    u.uPointerOn.value = p.on;
    const age = liveRef.current.shock.at < 0 ? -1 : (performance.now() - liveRef.current.shock.at) / 1000;
    u.uShock.value = [liveRef.current.shock.x, liveRef.current.shock.y, age > 1.6 ? -1 : age];
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aAccent" args={[accents, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={dotVertex} fragmentShader={dotFragment} transparent depthWrite={false} premultipliedAlpha />
    </points>
  );
}

function Pulses({ count, liveRef }: { count: number; liveRef: LiveRef }) {
  const mesh = useRef<InstancedMesh>(null);
  const mat = useRef<ShaderMaterial>(null);
  const phase = useRef(0);
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(1, 1);
    const lane = new Float32Array(count);
    const axis = new Float32Array(count);
    const offset = new Float32Array(count);
    const speed = new Float32Array(count);
    const amber = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = (n: number) => {
        const h = Math.sin((i + 1) * n) * 43758.5453;
        return h - Math.floor(h);
      };
      axis[i] = i % 3 === 0 ? 1 : 0;
      // Lanes snap to the grid lines; along-z lanes stay near the centre of the view.
      lane[i] = axis[i] ? Math.round((r(3.1) * 16 - 8) / SPACING) * SPACING : Math.round((2 + r(7.7) * 16) / SPACING) * SPACING;
      offset[i] = r(11.3) * 34;
      speed[i] = 2.2 + r(5.9) * 1.6;
      amber[i] = i % 4 === 3 ? 1 : 0;
    }
    g.setAttribute("aLane", new InstancedBufferAttribute(lane, 1));
    g.setAttribute("aAxis", new InstancedBufferAttribute(axis, 1));
    g.setAttribute("aOffset", new InstancedBufferAttribute(offset, 1));
    g.setAttribute("aSpeed", new InstancedBufferAttribute(speed, 1));
    g.setAttribute("aAmber", new InstancedBufferAttribute(amber, 1));
    return g;
  }, [count]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPhase: { value: 0 } }), []);

  useFrame((state, dt) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    // Signals speed up briefly while the page scrolls.
    phase.current += dt * (1 + Math.min(4, liveRef.current.scroll.v * 0.004));
    u.uTime.value = state.clock.elapsedTime;
    u.uPhase.value = phase.current;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={pulseVertex}
        fragmentShader={pulseFragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        premultipliedAlpha
      />
    </instancedMesh>
  );
}

/** Outline devices as line segments: [x1,y1,x2,y2,…] in local units. */
function rect(w: number, h: number, ox = 0, oy = 0): number[] {
  const x0 = ox - w / 2;
  const x1 = ox + w / 2;
  const y0 = oy - h / 2;
  const y1 = oy + h / 2;
  return [x0, y0, x1, y0, x1, y0, x1, y1, x1, y1, x0, y1, x0, y1, x0, y0];
}
const shapes: Record<string, number[]> = {
  phone: [...rect(1.1, 2.2), ...rect(0.3, 0.05, 0, 0.98), -0.18, -0.95, 0.18, -0.95],
  browser: [
    ...rect(3.2, 2.0),
    -1.6, 0.72, 1.6, 0.72,
    ...rect(0.08, 0.08, -1.45, 0.86), ...rect(0.08, 0.08, -1.3, 0.86), ...rect(0.08, 0.08, -1.15, 0.86),
    ...rect(1.4, 0.5, -0.7, 0.2),
    0.3, 0.35, 1.3, 0.35, 0.3, 0.15, 1.1, 0.15, -1.4, -0.4, 1.3, -0.4, -1.4, -0.6, 0.6, -0.6,
  ],
  terminal: [
    ...rect(2.6, 1.6),
    -1.3, 0.55, 1.3, 0.55,
    -1.1, 0.3, -1.0, 0.25, -1.0, 0.25, -1.1, 0.2, -0.9, 0.2, -0.75, 0.2,
    -1.1, 0.0, 0.6, 0.0, -1.1, -0.2, 0.2, -0.2, -1.1, -0.4, 0.9, -0.4,
  ],
};

const wireframes = [
  { shape: "browser", pos: [-7.2, 2.2, -6], rot: 0.25, depth: 0.6, ion: true },
  { shape: "phone", pos: [6.8, 2.8, -4], rot: -0.3, depth: 0.9, ion: false },
  { shape: "terminal", pos: [3.5, 4.4, -13], rot: -0.15, depth: 0.35, ion: true },
  { shape: "phone", pos: [-3.8, 5, -16], rot: 0.4, depth: 0.25, ion: true },
] as const;

function Wireframes({ liveRef }: { liveRef: LiveRef }) {
  const refs = useRef<(Group | null)[]>([]);
  const mats = useRef<(LineBasicMaterial | null)[]>([]);
  const geos = useMemo(
    () =>
      wireframes.map((w) => {
        const flat = shapes[w.shape];
        const pts: number[] = [];
        for (let i = 0; i < flat.length; i += 2) pts.push(flat[i], flat[i + 1], 0);
        const g = new BufferGeometry();
        g.setAttribute("position", new Float32BufferAttribute(pts, 3));
        return g;
      }),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const vh = window.innerHeight || 1;
    wireframes.forEach((w, i) => {
      const g = refs.current[i];
      const m = mats.current[i];
      if (!g || !m) return;
      // Parallax: scroll lifts nearer devices faster; they wrap around a 9-unit band and fade at its edges.
      const lift = ((liveRef.current.scroll.y / vh) * 1.4 * w.depth) % 9;
      const band = (((w.pos[1] + lift + 3) % 9) + 9) % 9;
      const y = band - 3;
      const edge = Math.min(1, band / 1.2, (9 - band) / 1.2);
      g.position.set(
        w.pos[0] + Math.sin(t * 0.09 + i) * 0.4 + liveRef.current.pointer.x * 0.5 * w.depth,
        y + Math.sin(t * 0.13 + i * 2) * 0.25 + liveRef.current.pointer.y * 0.3 * w.depth,
        w.pos[2],
      );
      g.rotation.set(Math.sin(t * 0.07 + i) * 0.12, w.rot + Math.sin(t * 0.05 + i) * 0.2, Math.sin(t * 0.06 + i) * 0.05);
      m.opacity = 0.11 * Math.max(0, edge);
    });
  });

  return (
    <>
      {wireframes.map((w, i) => (
        <group key={i} ref={(el) => void (refs.current[i] = el)}>
          <lineSegments geometry={geos[i]}>
            <lineBasicMaterial
              ref={(el) => void (mats.current[i] = el)}
              color={w.ion ? "#5cc8ff" : "#eceff4"}
              transparent
              opacity={0.11}
              depthWrite={false}
            />
          </lineSegments>
        </group>
      ))}
    </>
  );
}

function Rig({ liveRef, mobile, level, onLevel }: { liveRef: LiveRef; mobile: boolean; level: number; onLevel: (l: number) => void }) {
  const floor = useRef<Group>(null);
  const probe = useRef({ start: 0, n: 0, skip: 30 });

  useFrame((state, dt) => {
    const camera = state.camera;
    // Scroll velocity for the pulses; decays when the page rests.
    const y = window.scrollY;
    const v = Math.abs(y - liveRef.current.scroll.y) / Math.max(dt, 1 / 120);
    liveRef.current.scroll.v += (v - liveRef.current.scroll.v) * 0.15;
    liveRef.current.scroll.y = y;

    const p = Math.min(1, y / liveRef.current.scroll.max);
    const hero = Math.min(1, y / (window.innerHeight || 1));
    if (floor.current) floor.current.rotation.x = -0.32 - hero * 0.22 + Math.sin(p * Math.PI) * 0.08;
    const t = state.clock.elapsedTime;
    camera.position.x = Math.sin(p * Math.PI * 2) * 1.4 + Math.sin(t * 0.05) * 0.3 + liveRef.current.pointer.x * 0.25 * liveRef.current.pointer.on;
    camera.position.y = 1.4 + Math.sin(p * Math.PI) * 0.8;
    camera.lookAt(Math.sin(p * Math.PI * 2) * 0.6, -0.6 - p * 0.6, -6);

    // FPS budget: if a 2-second window averages under 45 fps, step down one level.
    const pr = probe.current;
    if (level < 2 && !document.hidden) {
      if (pr.skip > 0) {
        pr.skip--;
        return;
      }
      if (pr.start === 0) pr.start = performance.now();
      pr.n++;
      const elapsed = performance.now() - pr.start;
      if (elapsed > 2000) {
        const fps = (pr.n * 1000) / elapsed;
        pr.start = 0;
        pr.n = 0;
        pr.skip = 30;
        if (fps < 45) onLevel(level + 1);
      }
    }
  });

  return (
    <>
      <group ref={floor} position={[0, -2.2, 4]} rotation={[-0.32, 0, 0]}>
        <Dots count={mobile ? 1800 : 7000} liveRef={liveRef} />
        {!mobile && level === 0 && <Pulses count={9} liveRef={liveRef} />}
      </group>
      {!mobile && level === 0 && <Wireframes liveRef={liveRef} />}
    </>
  );
}

export default function LabField({ onFallback }: { onFallback: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [level, setLevel] = useState(0);
  const mobile = useMemo(() => typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches, []);
  const liveRef = useLive(!mobile);

  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => {
    if (level >= 2 || (mobile && level >= 1)) onFallback();
  }, [level, mobile, onFallback]);

  return (
    <div ref={wrap} className="absolute inset-0 opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100" data-ready="false" data-level={level}>
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        camera={{ position: [0, 1.4, 9], fov: 50, near: 0.1, far: 60 }}
        onCreated={() => {
          if (wrap.current) wrap.current.dataset.ready = "true";
        }}
      >
        <Rig liveRef={liveRef} mobile={mobile} level={level} onLevel={setLevel} />
      </Canvas>
    </div>
  );
}
