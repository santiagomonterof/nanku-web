"use client";

import { useEffect, useRef } from "react";

/*
 * Fondo del inicio: un cielo de colores de la marca que fluye despacio (WebGL).
 * - Ruido "domain warping" para que los colores se mezclen como acuarela.
 * - Un halo cálido detrás del logo, como un sol de Okinawa.
 * - El cursor empuja la pintura, como si fuera líquida.
 * - Al terminar la carga, el cielo se abre en círculo desde el centro.
 * Sin WebGL (o con "reducir movimiento") queda un degradado quieto.
 */

const VERTEX = /* glsl */ `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// Ruido simplex 3D: Ian McEwan / Ashima Arts (licencia MIT).
const NOISE = /* glsl */ `
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uPower;
uniform float uReveal;
${NOISE}
const vec3 CREAM = vec3(0.953, 0.937, 0.882);
const vec3 BLUE = vec3(0.847, 0.918, 0.976);
const vec3 SKY = vec3(0.663, 0.804, 0.933);
const vec3 BUTTER = vec3(0.980, 0.902, 0.714);
const vec3 BLUSH = vec3(0.949, 0.718, 0.663);

void main() {
  float s = min(uResolution.x, uResolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / s;
  vec2 mouse = (uMouse - 0.5 * uResolution) / s;

  // El cursor empuja la pintura hacia afuera.
  vec2 dm = p - mouse;
  float near = exp(-dot(dm, dm) * 7.0);
  p -= dm * near * 0.45 * uPower;

  float t = uTime * 0.05;
  vec2 q = vec2(snoise(vec3(p * 1.05, t)), snoise(vec3(p * 1.05 + vec2(5.2, 1.3), t)));
  vec2 r = vec2(
    snoise(vec3(p * 1.3 + q * 1.15 + vec2(1.7, 9.2), t * 1.4)),
    snoise(vec3(p * 1.3 + q * 1.15 + vec2(8.3, 2.8), t * 1.4))
  );
  float n = snoise(vec3(p * 0.85 + r * 0.9, t * 0.8));

  vec3 color = mix(BLUE, SKY, smoothstep(-0.4, 0.7, q.x));
  color = mix(color, BLUSH, smoothstep(0.05, 0.85, n) * 0.72);
  color = mix(color, BUTTER, smoothstep(0.1, 0.9, r.y) * 0.8);

  // Halo cálido detrás del logo.
  float halo = smoothstep(0.7, 0.0, length(p * vec2(0.72, 1.0)));
  color = mix(color, mix(BUTTER, CREAM, 0.4), halo * 0.72);

  // Se funde con la crema de la página hacia abajo.
  vec2 uv = gl_FragCoord.xy / uResolution;
  color = mix(color, CREAM, smoothstep(0.24, 0.0, uv.y) * 0.75);

  // Apertura en círculo desde el centro.
  float radius = length((gl_FragCoord.xy - 0.5 * uResolution) / s);
  float edge = uReveal * 1.45;
  float inside = 1.0 - smoothstep(edge - 0.2, edge, radius);
  color = mix(CREAM, color, inside);

  gl_FragColor = vec4(color, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const REVEAL_MS = 1700;

type HeroSkyProps = {
  /** Se abre cuando termina la pantalla de carga. */
  ready: boolean;
  className?: string;
};

export default function HeroSky({ ready, className }: HeroSkyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** Momento en que empezó la apertura (lo fija el efecto de `ready`). */
  const revealStart = useRef<number | null>(null);

  useEffect(() => {
    if (ready && revealStart.current === null) revealStart.current = performance.now();
  }, [ready]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // Un triángulo que cubre toda la pantalla.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uPower = gl.getUniformLocation(program, "uPower");
    const uReveal = gl.getUniformLocation(program, "uReveal");

    canvas.dataset.ready = "true";

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    // Es un degradado suave: basta con media resolución (el navegador lo agranda
    // sin que se note) y así se mueve fluido incluso en equipos modestos.
    const dpr = 0.5;

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let power = 0;
    let targetPower = 0;

    const resize = () => {
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
        mouse.x = mouse.tx = width / 2;
        mouse.y = mouse.ty = height / 2;
      }
    };
    resize();

    const start = performance.now();
    const draw = (now: number) => {
      const elapsed = reduced ? 8 : (now - start) / 1000;
      const opened = revealStart.current === null ? 0 : reduced ? 1 : easeOutExpo((now - revealStart.current) / REVEAL_MS);
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      power += (targetPower - power) * 0.05;
      targetPower *= 0.96;
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uPower, power);
      gl.uniform1f(uReveal, opened);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Solo se anima mientras el inicio está en pantalla y la pestaña visible.
    let visible = true;
    let rafId: number | null = null;
    const loop = (now: number) => {
      draw(now);
      rafId = visible && !document.hidden ? requestAnimationFrame(loop) : null;
    };
    const wake = () => {
      if (rafId === null && visible && !document.hidden) rafId = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) draw(performance.now());
    });
    resizeObserver.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) * dpr;
      const y = (rect.bottom - e.clientY) * dpr;
      const speed = Math.hypot(x - mouse.tx, y - mouse.ty) / dpr;
      mouse.tx = x;
      mouse.ty = y;
      targetPower = Math.min(1, targetPower + speed * 0.012);
    };

    if (reduced) {
      // Un cuadro quieto: se vuelve a dibujar cuando termina la carga.
      const id = window.setInterval(() => {
        draw(performance.now());
        if (revealStart.current !== null) window.clearInterval(id);
      }, 200);
      draw(performance.now());
      return () => {
        window.clearInterval(id);
        observer.disconnect();
        resizeObserver.disconnect();
      };
    }

    if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", wake);
    wake();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
