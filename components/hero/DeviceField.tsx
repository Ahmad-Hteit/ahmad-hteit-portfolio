"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ShaderMaterial } from "three";

/**
 * Hero backdrop: a device-farm grid of points with a gentle wave, tilted by scroll, fogging into ink.
 * Loaded lazily (ssr: false) after idle. Renders only while visible; falls back (unmounts) below 45 fps.
 */

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute float aAccent;
  attribute float aSeed;
  varying float vAccent;
  varying float vFog;
  void main() {
    vec3 p = position;
    p.y += sin(p.x * 0.35 + uTime * 0.6) * 0.35 + cos(p.z * 0.4 + uTime * 0.45) * 0.3;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = -mv.z;
    vFog = smoothstep(26.0, 6.0, depth);
    vAccent = aAccent;
    gl_PointSize = uPixel * (1.2 + aSeed * 0.8) * (14.0 / depth);
  }
`;

const fragment = /* glsl */ `
  varying float vAccent;
  varying float vFog;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    vec3 chalk = vec3(0.925, 0.937, 0.957);
    vec3 run = vec3(1.0, 0.698, 0.141);
    vec3 col = mix(chalk, run, vAccent);
    float alpha = mix(0.18, 0.55, vAccent) * vFog;
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

function Field({ count, onSlow }: { count: number; onSlow: () => void }) {
  const mat = useRef<ShaderMaterial>(null);
  const group = useRef<import("three").Group>(null);
  const frames = useRef({ n: 0, start: 0, done: false });

  const { positions, accents, seeds } = useMemo(() => {
    const cols = Math.round(Math.sqrt(count * 2));
    const rows = Math.ceil(count / cols);
    const positions = new Float32Array(cols * rows * 3);
    const accents = new Float32Array(cols * rows);
    const seeds = new Float32Array(cols * rows);
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        positions[i * 3] = (c - cols / 2) * 0.62;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = -r * 0.62;
        // Deterministic sparse amber "devices under test".
        const h = Math.sin(i * 12.9898) * 43758.5453;
        const f = h - Math.floor(h);
        accents[i] = f > 0.985 ? 1 : 0;
        seeds[i] = f;
        i++;
      }
    }
    return { positions, accents, seeds };
  }, [count]);

  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 } }), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (mat.current) {
      mat.current.uniforms.uTime.value = t;
      mat.current.uniforms.uPixel.value = state.gl.getPixelRatio();
    }
    if (group.current) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(1, window.scrollY / Math.max(1, Math.min(max, window.innerHeight)));
      group.current.rotation.x = -0.32 - progress * 0.25;
    }
    // FPS probe over the first 2 seconds.
    const f = frames.current;
    if (!f.done) {
      if (f.start === 0) f.start = performance.now();
      f.n++;
      const elapsed = performance.now() - f.start;
      if (elapsed > 2000) {
        f.done = true;
        if ((f.n * 1000) / elapsed < 45) onSlow();
      }
    }
  });

  return (
    <group ref={group} position={[0, -2.2, 4]} rotation={[-0.32, 0, 0]}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aAccent" args={[accents, 1]} />
          <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          vertexShader={vertex}
          fragmentShader={fragment}
          transparent
          depthWrite={false}
          premultipliedAlpha
        />
      </points>
    </group>
  );
}

export default function DeviceField({ onFallback }: { onFallback: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const count = useMemo(() => (typeof window !== "undefined" && window.innerWidth < 768 ? 1500 : 6000), []);

  // Render only while the hero is on screen and the tab is visible.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let inView = true;
    const sync = () => setActive(inView && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0 opacity-0 transition-opacity duration-1000 data-[ready=true]:opacity-100" data-ready="false">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
        camera={{ position: [0, 1.4, 9], fov: 50, near: 0.1, far: 60 }}
        onCreated={() => {
          if (wrap.current) wrap.current.dataset.ready = "true";
        }}
      >
        <Field count={count} onSlow={onFallback} />
      </Canvas>
    </div>
  );
}
