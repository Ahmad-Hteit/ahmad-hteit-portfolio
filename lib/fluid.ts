/*
 * Fluid trail for the cursor.
 *
 * Ported and trimmed from WebGL-Fluid-Simulation by Pavel Dobryakov
 * https://github.com/PavelDoGreat/WebGL-Fluid-Simulation
 *
 * MIT License
 *
 * Copyright (c) 2017 Pavel Dobryakov
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Changes from the original: TypeScript class, WebGL2 only, transparent output, no bloom/sunrays/GUI,
 * amber and ember dye at low intensity, splats only on pointer move, the loop sleeps when idle or hidden.
 * Update 3: steps on the shared GSAP ticker (no own requestAnimationFrame), dt clamped to 1/30 s, and pauses 2 s
 * after the pointer stops moving or as soon as the tab is hidden.
 */
import { gsap } from "@/lib/gsap";

type FBO = {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
};
type DoubleFBO = {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
};
type Format = { internalFormat: number; format: number };
type RGB = { r: number; g: number; b: number };

const config = {
  SIM_RESOLUTION: 128,
  DYE_RESOLUTION: 512,
  DENSITY_DISSIPATION: 2.8,
  VELOCITY_DISSIPATION: 1.4,
  PRESSURE: 0.8,
  /* Update 3: 8 (was 16). At this trail's low intensity the difference isn't visible, and the pressure solve is most
     of the per-frame draw calls. Drops to 4 while frames run slow (see `iterations`). */
  PRESSURE_ITERATIONS: 8,
  PRESSURE_ITERATIONS_SLOW: 4,
  CURL: 18,
  SPLAT_RADIUS: 0.3,
  SPLAT_FORCE: 4200,
  INTENSITY: 0.06,
  MAX_DPR: 1.5,
  IDLE_MS: 2000,
};

const baseVertex = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const head = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB;
out vec4 fragColor;
`;

const clearFrag = `${head}
uniform sampler2D uTexture; uniform float value;
void main () { fragColor = value * texture(uTexture, vUv); }`;

const displayFrag = `${head}
uniform sampler2D uTexture; uniform vec2 texelSize;
void main () {
  vec3 c = texture(uTexture, vUv).rgb;
  vec3 lc = texture(uTexture, vL).rgb;
  vec3 rc = texture(uTexture, vR).rgb;
  vec3 tc = texture(uTexture, vT).rgb;
  vec3 bc = texture(uTexture, vB).rgb;
  float dx = length(rc) - length(lc);
  float dy = length(tc) - length(bc);
  vec3 n = normalize(vec3(dx, dy, length(texelSize)));
  float diffuse = clamp(dot(n, vec3(0.0, 0.0, 1.0)) + 0.7, 0.7, 1.0);
  c *= diffuse;
  float a = max(c.r, max(c.g, c.b));
  fragColor = vec4(c, a);
}`;

const splatFrag = `${head}
uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`;

const advectionFrag = `${head}
uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texelSize; uniform float dt; uniform float dissipation;
void main () {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  vec4 result = texture(uSource, coord);
  float decay = 1.0 + dissipation * dt;
  fragColor = result / decay;
}`;

const divergenceFrag = `${head}
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

const curlFrag = `${head}
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`;

const vorticityFrag = `${head}
uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
void main () {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity += force * dt;
  velocity = min(max(velocity, -1000.0), 1000.0);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

const pressureFrag = `${head}
uniform sampler2D uPressure; uniform sampler2D uDivergence;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}`;

const gradientSubtractFrag = `${head}
uniform sampler2D uPressure; uniform sampler2D uVelocity;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

class Program {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null> = {};
  constructor(
    private gl: WebGL2RenderingContext,
    vertex: WebGLShader,
    fragmentSource: string,
  ) {
    const frag = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const p = gl.createProgram()!;
    gl.attachShader(p, vertex);
    gl.attachShader(p, frag);
    gl.bindAttribLocation(p, 0, "aPosition");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link failed");
    this.program = p;
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const name = gl.getActiveUniform(p, i)!.name;
      this.uniforms[name] = gl.getUniformLocation(p, name);
    }
  }
  bind() {
    this.gl.useProgram(this.program);
  }
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "compile failed");
  return s;
}

function HSVtoRGB(h: number, s: number, v: number): RGB {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: return { r: v, g: t, b: p };
    case 1: return { r: q, g: v, b: p };
    case 2: return { r: p, g: v, b: t };
    case 3: return { r: p, g: q, b: v };
    case 4: return { r: t, g: p, b: v };
    default: return { r: v, g: p, b: q };
  }
}

/** Amber (#FFB224 ≈ hue 0.11) down to ember (≈ hue 0.03), at low intensity. */
function emberColor(): RGB {
  const c = HSVtoRGB(0.03 + Math.random() * 0.08, 0.85 + Math.random() * 0.15, 1);
  return { r: c.r * config.INTENSITY, g: c.g * config.INTENSITY, b: c.b * config.INTENSITY };
}

/** Ion (#5CC8FF) at the same intensity. Fast strokes shift the dye from amber toward ion. */
const ION: RGB = { r: 0.361, g: 0.784, b: 1 };
function mixRGB(a: RGB, b: RGB, t: number, gain = 1): RGB {
  return { r: (a.r + (b.r * config.INTENSITY - a.r) * t) * gain, g: (a.g + (b.g * config.INTENSITY - a.g) * t) * gain, b: (a.b + (b.b * config.INTENSITY - a.b) * t) * gain };
}

export class FluidTrail {
  private gl: WebGL2RenderingContext;
  private canvas: HTMLCanvasElement;
  private formats: { rgba: Format; rg: Format; r: Format };
  private dye!: DoubleFBO;
  private velocity!: DoubleFBO;
  private divergence!: FBO;
  private curl!: FBO;
  private pressure!: DoubleFBO;
  private programs: Record<string, Program>;
  private lastMove = 0;
  private pointer = { x: 0, y: 0, px: 0, py: 0, dx: 0, dy: 0, moved: false, init: false, color: emberColor() };
  private colorTimer = 0;
  private pending: { x: number; y: number; dx: number; dy: number; color: RGB }[] = [];
  private running = false;
  private disposed = false;

  /** Returns null when WebGL2 or half-float render targets are missing: the trail stays off. */
  static create(canvas: HTMLCanvasElement): FluidTrail | null {
    const gl = canvas.getContext("webgl2", { alpha: true, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false, premultipliedAlpha: true });
    if (!gl) return null;
    gl.getExtension("EXT_color_buffer_float");
    if (!gl.getExtension("OES_texture_float_linear")) {
      // Half-float linear filtering is core in WebGL2; the float extension is only needed for 32-bit.
    }
    const fmt = (internal: number, format: number): Format | null => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, internal, 4, 4, 0, format, gl.HALF_FLOAT, null);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);
      return ok ? { internalFormat: internal, format } : null;
    };
    const rgba = fmt(gl.RGBA16F, gl.RGBA);
    const rg = fmt(gl.RG16F, gl.RG) ?? rgba;
    const r = fmt(gl.R16F, gl.RED) ?? rg;
    if (!rgba || !rg || !r) return null;
    try {
      return new FluidTrail(canvas, gl, { rgba, rg, r });
    } catch {
      return null;
    }
  }

  /** Pressure iterations: fewer while the frame budget is tight (moving average of frame time > 22 ms). */
  private iterations = config.PRESSURE_ITERATIONS;
  private avgFrame = 16.7;

  /** Canvas size is read only after a resize (no layout read on a normal frame). */
  private sizeDirty = true;
  private onResize = () => void (this.sizeDirty = true);

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, formats: { rgba: Format; rg: Format; r: Format }) {
    window.addEventListener("resize", this.onResize, { passive: true });
    this.canvas = canvas;
    this.gl = gl;
    this.formats = formats;
    const vertex = compile(gl, gl.VERTEX_SHADER, baseVertex);
    this.programs = {
      clear: new Program(gl, vertex, clearFrag),
      display: new Program(gl, vertex, displayFrag),
      splat: new Program(gl, vertex, splatFrag),
      advection: new Program(gl, vertex, advectionFrag),
      divergence: new Program(gl, vertex, divergenceFrag),
      curl: new Program(gl, vertex, curlFrag),
      vorticity: new Program(gl, vertex, vorticityFrag),
      pressure: new Program(gl, vertex, pressureFrag),
      gradientSubtract: new Program(gl, vertex, gradientSubtractFrag),
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
    this.resize();
    this.initFramebuffers();
  }

  private blit(target: FBO | null) {
    const gl = this.gl;
    if (target == null) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    } else {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  private createFBO(w: number, h: number, f: Format, filter: number): FBO {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, f.internalFormat, w, h, 0, f.format, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      attach: (id: number) => {
        gl.activeTexture(gl.TEXTURE0 + id);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        return id;
      },
    };
  }

  private createDoubleFBO(w: number, h: number, f: Format, filter: number): DoubleFBO {
    let a = this.createFBO(w, h, f, filter);
    let b = this.createFBO(w, h, f, filter);
    return {
      width: w,
      height: h,
      texelSizeX: a.texelSizeX,
      texelSizeY: a.texelSizeY,
      get read() { return a; },
      set read(v) { a = v; },
      get write() { return b; },
      set write(v) { b = v; },
      swap() { const t = a; a = b; b = t; },
    };
  }

  private resolution(res: number) {
    const gl = this.gl;
    let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (aspect < 1) aspect = 1 / aspect;
    const min = Math.round(res);
    const max = Math.round(res * aspect);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { width: max, height: min } : { width: min, height: max };
  }

  private initFramebuffers() {
    const gl = this.gl;
    const sim = this.resolution(config.SIM_RESOLUTION);
    const dye = this.resolution(config.DYE_RESOLUTION);
    const { rgba, rg, r } = this.formats;
    gl.disable(gl.BLEND);
    this.dye = this.createDoubleFBO(dye.width, dye.height, rgba, gl.LINEAR);
    this.velocity = this.createDoubleFBO(sim.width, sim.height, rg, gl.LINEAR);
    this.divergence = this.createFBO(sim.width, sim.height, r, gl.NEAREST);
    this.curl = this.createFBO(sim.width, sim.height, r, gl.NEAREST);
    this.pressure = this.createDoubleFBO(sim.width, sim.height, r, gl.NEAREST);
  }

  private dpr() {
    return Math.min(window.devicePixelRatio || 1, config.MAX_DPR);
  }

  /** Returns true when the canvas size changed. */
  private resize() {
    const dpr = this.dpr();
    const w = Math.floor(this.canvas.clientWidth * dpr);
    const h = Math.floor(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      return true;
    }
    return false;
  }

  move(clientX: number, clientY: number) {
    if (this.disposed) return;
    const dpr = this.dpr();
    const x = (clientX * dpr) / this.canvas.width;
    const y = 1 - (clientY * dpr) / this.canvas.height;
    const p = this.pointer;
    if (!p.init) {
      p.x = x;
      p.y = y;
      p.init = true;
      return;
    }
    p.px = p.x;
    p.py = p.y;
    p.x = x;
    p.y = y;
    const aspect = this.canvas.width / this.canvas.height;
    p.dx = (x - p.px) * (aspect < 1 ? aspect : 1);
    p.dy = (y - p.py) / (aspect > 1 ? aspect : 1);
    p.moved = Math.abs(p.dx) > 0 || Math.abs(p.dy) > 0;
    this.lastMove = performance.now();
    this.start();
  }

  /** A click releases a ring of splats: amber core, ion rim. */
  burst(clientX: number, clientY: number) {
    if (this.disposed) return;
    const dpr = this.dpr();
    const x = (clientX * dpr) / this.canvas.width;
    const y = 1 - (clientY * dpr) / this.canvas.height;
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
      const color = mixRGB(emberColor(), ION, i % 2 ? 0.85 : 0.2, 1.2);
      this.pending.push({ x: x + Math.cos(a) * 0.008, y: y + Math.sin(a) * 0.012, dx: Math.cos(a) * 900, dy: Math.sin(a) * 900, color });
    }
    this.lastMove = performance.now();
    this.start();
  }

  start() {
    if (this.running || this.disposed || document.hidden) return;
    this.running = true;
    gsap.ticker.add(this.frame);
  }

  stop() {
    this.running = false;
    gsap.ticker.remove(this.frame);
  }

  private frame = (_time: number, deltaMs: number) => {
    if (!this.running) return;
    if (document.hidden) {
      this.stop();
      return;
    }
    const now = performance.now();
    const dt = Math.min(deltaMs / 1000, 1 / 30);
    this.avgFrame += (Math.min(deltaMs, 100) - this.avgFrame) * 0.05;
    this.iterations = this.avgFrame > 22 ? config.PRESSURE_ITERATIONS_SLOW : config.PRESSURE_ITERATIONS;
    if (this.sizeDirty) {
      this.sizeDirty = false;
      if (this.resize()) this.initFramebuffers();
    }
    this.colorTimer += dt * 4;
    if (this.colorTimer >= 1) {
      this.colorTimer = 0;
      this.pointer.color = emberColor();
    }
    if (this.pointer.moved) {
      this.pointer.moved = false;
      const speed = Math.hypot(this.pointer.dx, this.pointer.dy);
      const t = Math.min(1, Math.max(0, (speed - 0.004) / 0.03));
      this.splat(this.pointer.x, this.pointer.y, this.pointer.dx * config.SPLAT_FORCE, this.pointer.dy * config.SPLAT_FORCE, mixRGB(this.pointer.color, ION, t));
    }
    if (this.pending.length) {
      for (const b of this.pending.splice(0)) this.splat(b.x, b.y, b.dx, b.dy, b.color);
    }
    this.step(dt);
    this.render();
    // Sleep once the dye has had time to fade after the last movement.
    if (now - this.lastMove > config.IDLE_MS) {
      this.stop();
    }
  };

  private splat(x: number, y: number, dx: number, dy: number, color: RGB) {
    const gl = this.gl;
    const pr = this.programs.splat;
    pr.bind();
    const aspect = this.canvas.width / this.canvas.height;
    let radius = config.SPLAT_RADIUS / 100;
    if (aspect > 1) radius *= aspect;
    gl.uniform1i(pr.uniforms.uTarget, this.velocity.read.attach(0));
    gl.uniform1f(pr.uniforms.aspectRatio, aspect);
    gl.uniform2f(pr.uniforms.point, x, y);
    gl.uniform3f(pr.uniforms.color, dx, dy, 0);
    gl.uniform1f(pr.uniforms.radius, radius);
    this.blit(this.velocity.write);
    this.velocity.swap();
    gl.uniform1i(pr.uniforms.uTarget, this.dye.read.attach(0));
    gl.uniform3f(pr.uniforms.color, color.r, color.g, color.b);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  private step(dt: number) {
    const gl = this.gl;
    const { curl, vorticity, divergence, clear, pressure, gradientSubtract, advection } = this.programs;
    const v = this.velocity;
    gl.disable(gl.BLEND);

    curl.bind();
    gl.uniform2f(curl.uniforms.texelSize, v.texelSizeX, v.texelSizeY);
    gl.uniform1i(curl.uniforms.uVelocity, v.read.attach(0));
    this.blit(this.curl);

    vorticity.bind();
    gl.uniform2f(vorticity.uniforms.texelSize, v.texelSizeX, v.texelSizeY);
    gl.uniform1i(vorticity.uniforms.uVelocity, v.read.attach(0));
    gl.uniform1i(vorticity.uniforms.uCurl, this.curl.attach(1));
    gl.uniform1f(vorticity.uniforms.curl, config.CURL);
    gl.uniform1f(vorticity.uniforms.dt, dt);
    this.blit(v.write);
    v.swap();

    divergence.bind();
    gl.uniform2f(divergence.uniforms.texelSize, v.texelSizeX, v.texelSizeY);
    gl.uniform1i(divergence.uniforms.uVelocity, v.read.attach(0));
    this.blit(this.divergence);

    clear.bind();
    gl.uniform1i(clear.uniforms.uTexture, this.pressure.read.attach(0));
    gl.uniform1f(clear.uniforms.value, config.PRESSURE);
    this.blit(this.pressure.write);
    this.pressure.swap();

    pressure.bind();
    gl.uniform2f(pressure.uniforms.texelSize, v.texelSizeX, v.texelSizeY);
    gl.uniform1i(pressure.uniforms.uDivergence, this.divergence.attach(0));
    for (let i = 0; i < this.iterations; i++) {
      gl.uniform1i(pressure.uniforms.uPressure, this.pressure.read.attach(1));
      this.blit(this.pressure.write);
      this.pressure.swap();
    }

    gradientSubtract.bind();
    gl.uniform2f(gradientSubtract.uniforms.texelSize, v.texelSizeX, v.texelSizeY);
    gl.uniform1i(gradientSubtract.uniforms.uPressure, this.pressure.read.attach(0));
    gl.uniform1i(gradientSubtract.uniforms.uVelocity, v.read.attach(1));
    this.blit(v.write);
    v.swap();

    advection.bind();
    gl.uniform2f(advection.uniforms.texelSize, v.texelSizeX, v.texelSizeY);
    const vid = v.read.attach(0);
    gl.uniform1i(advection.uniforms.uVelocity, vid);
    gl.uniform1i(advection.uniforms.uSource, vid);
    gl.uniform1f(advection.uniforms.dt, dt);
    gl.uniform1f(advection.uniforms.dissipation, config.VELOCITY_DISSIPATION);
    this.blit(v.write);
    v.swap();

    gl.uniform1i(advection.uniforms.uVelocity, v.read.attach(0));
    gl.uniform1i(advection.uniforms.uSource, this.dye.read.attach(1));
    gl.uniform1f(advection.uniforms.dissipation, config.DENSITY_DISSIPATION);
    this.blit(this.dye.write);
    this.dye.swap();
  }

  private render() {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.BLEND);
    const d = this.programs.display;
    d.bind();
    gl.uniform2f(d.uniforms.texelSize, 1 / gl.drawingBufferWidth, 1 / gl.drawingBufferHeight);
    gl.uniform1i(d.uniforms.uTexture, this.dye.read.attach(0));
    this.blit(null);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    window.removeEventListener("resize", this.onResize);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
