'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 uTela, uPonteiro;
uniform float uTempo, uEscuro;
out vec4 cor;

mat2 giro(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float junta(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * h * k * (1.0 / 6.0);
}

float forma(vec3 p) {
  float t = uTempo * 0.45;
  vec3 a = normalize(vec3(0.94 + 0.28 * sin(t), 0.34 * cos(t * 0.8), -0.33 + 0.36 * sin(t * 0.7))) * (0.60 + 0.07 * sin(t * 1.1));
  vec3 b = normalize(vec3(-0.47 + 0.28 * cos(t * 0.9), 0.35 + 0.28 * sin(t * 0.6), 0.82)) * (0.58 + 0.07 * cos(t * 0.9));
  vec3 c = normalize(vec3(-0.47, 0.35 + 0.32 * cos(t * 0.75 + 1.0), -0.82 + 0.28 * sin(t))) * (0.60 + 0.07 * sin(t * 0.8 + 2.0));
  vec3 e = normalize(vec3(0.28 * sin(t * 0.65), -1.0, 0.28 * cos(t * 0.85))) * (0.62 + 0.07 * cos(t * 1.05 + 1.0));
  float d = length(p) - 0.56;
  d = junta(d, length(p - a) - 0.38, 1.15);
  d = junta(d, length(p - b) - 0.38, 1.15);
  d = junta(d, length(p - c) - 0.38, 1.15);
  d = junta(d, length(p - e) - 0.38, 1.15);
  return d * 0.92;
}

vec3 face(vec3 p) {
  vec2 e = vec2(0.0025, -0.0025);
  return normalize(
    e.xyy * forma(p + e.xyy) +
    e.yyx * forma(p + e.yyx) +
    e.yxy * forma(p + e.yxy) +
    e.xxx * forma(p + e.xxx)
  );
}

float caixa(vec3 d, vec3 j, vec2 lado, float suave) {
  j = normalize(j);
  vec3 u = normalize(cross(vec3(0.0, 1.0, 0.0), j));
  vec3 v = cross(j, u);
  vec2 q = abs(vec2(dot(d, u), dot(d, v))) - lado;
  return step(0.0, dot(d, j)) * (1.0 - smoothstep(0.0, suave, length(max(q, 0.0))));
}

float luz(vec3 d) {
  float s = mix(0.84, 0.64, smoothstep(-0.5, 0.5, d.y));
  s = mix(s, mix(0.26, 0.12, smoothstep(-0.5, 0.5, d.y)), uEscuro);
  vec3 c = normalize(vec3(0.12, 0.10, -1.0));
  float a = acos(clamp(dot(d, c), -1.0, 1.0));
  float g = mix(1.0, 1.15, uEscuro);
  s += g * mix(0.52, 0.70, uEscuro) * exp(-pow((a - 0.50) / 0.060, 2.0));
  s += g * mix(0.12, 0.26, uEscuro) * exp(-pow((a - 0.52) / 0.19, 2.0));
  s += g * mix(0.34, 0.80, uEscuro) * caixa(d, vec3(0.75, 0.35, -0.35), vec2(0.10, 0.26), 0.30);
  s += g * mix(0.26, 0.60, uEscuro) * caixa(d, vec3(-0.85, -0.10, -0.10), vec2(0.05, 0.28), 0.34);
  s -= 0.20 * caixa(d, vec3(-0.35, 0.75, -0.40), vec2(0.22, 0.10), 0.40) * (1.0 - uEscuro);
  return s;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uTela) / min(uTela.x, uTela.y);
  vec3 ro = vec3(0.0, 0.0, 4.2);
  vec3 rd = normalize(vec3(uv * 0.345, -1.0));
  float gy = uTempo * 0.25 + uPonteiro.x * 0.5;
  float gx = 0.32 * sin(uTempo * 0.20) + uPonteiro.y * 0.4;
  vec3 o = ro, r = rd;
  o.yz *= giro(gx); r.yz *= giro(gx);
  o.xz *= giro(gy); r.xz *= giro(gy);

  float b = dot(o, r);
  float h = b * b - dot(o, o) + 1.75;
  if (h < 0.0) { cor = vec4(0.0); return; }

  float t = -b - sqrt(h), fim = -b + sqrt(h), perto = 1e3;
  bool bateu = false;
  vec3 p, q = o + r * t;
  for (int i = 0; i < 84; i++) {
    p = o + r * t;
    float d = forma(p);
    if (d / t < perto) { perto = d / t; q = p; }
    if (d < 0.0009) { bateu = true; break; }
    t += d;
    if (t > fim) break;
  }

  float pix = 0.345 * 2.0 / min(uTela.x, uTela.y);
  float alfa = bateu ? 1.0 : 1.0 - smoothstep(0.0, pix * 0.9, perto);
  if (alfa <= 0.0) { cor = vec4(0.0); return; }

  if (!bateu) p = q;
  vec3 n = face(p);
  float fres = pow(1.0 - clamp(-dot(n, r), 0.0, 1.0), 3.2);
  vec3 w = refract(r, n, 1.0 / 1.28), x = p - n * 0.03;
  for (int i = 0; i < 34; i++) {
    float d = -forma(x);
    if (d < 0.0015 && i > 2) break;
    x += w * max(d, 0.006);
  }
  vec3 m = -face(x), s = refract(w, m, 1.28);
  float cw = dot(w, m), k = 1.0 - 1.28 * 1.28 * (1.0 - cw * cw);
  s = normalize(mix(reflect(w, m), s, smoothstep(0.0, 0.40, k)));
  vec3 f = reflect(r, n);
  s.xz *= giro(-gy); s.yz *= giro(-gx);
  f.xz *= giro(-gy); f.yz *= giro(-gx);
  vec3 nm = n;
  nm.xz *= giro(-gy); nm.yz *= giro(-gx);

  float frente = clamp(nm.z, 0.0, 1.0);
  float v = luz(s);
  float alto = smoothstep(-0.05, 0.95, nm.y + 0.12 * nm.x);
  v -= mix(0.58, 0.20, uEscuro) * alto * (1.0 - 0.50 * frente);
  v -= 0.14 * smoothstep(0.2, 1.0, -nm.x) * (1.0 - frente) * (1.0 - uEscuro);
  v += 0.40 * caixa(f, vec3(0.52, 0.44, 0.73), vec2(0.10, 0.06), 0.42);
  v += 0.26 * caixa(f, vec3(0.85, -0.40, 0.30), vec2(0.05, 0.22), 0.50);
  v += fres * mix(0.34, 0.18, uEscuro) * smoothstep(0.2, -0.7, nm.y);
  v -= fres * 0.18 * smoothstep(-0.1, 0.7, nm.y) * (1.0 - uEscuro);
  v = clamp(v, 0.0, 1.04);

  // Palette harmonization: warm pearl-sage in light mode, smoked jade in dark mode
  vec3 tintLight = mix(vec3(0.98, 0.97, 0.95), vec3(0.80, 0.89, 0.86), fres * 0.65);
  vec3 tintDark = mix(vec3(0.86, 0.93, 0.90), vec3(0.62, 0.84, 0.78), fres * 0.7);
  vec3 tint = mix(tintLight, tintDark, uEscuro);

  float opaco = mix(0.92, 0.88, uEscuro);
  cor = vec4(vec3(v) * tint, 1.0) * alfa * opaco;
}`;

function compileProgram(gl: WebGL2RenderingContext) {
  const prog = gl.createProgram();
  if (!prog) return null;

  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      return null;
    }
    gl.attachShader(prog, shader);
  }

  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const loc = (name: string) => gl.getUniformLocation(prog, name);
  return {
    tela: loc('uTela'),
    tempo: loc('uTempo'),
    escuro: loc('uEscuro'),
    ponteiro: loc('uPonteiro'),
  };
}

export function PortalSculpture({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'low-power',
      failIfMajorPerformanceCaveat: true,
    });

    let uniforms = gl ? compileProgram(gl) : null;
    if (!gl || !uniforms) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let lastTs = 0;
    let elapsed = 11.4;
    let isVisible = true;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let darkVal = -1;

    const draw = () => {
      const w = Math.round(
        canvas.clientWidth * Math.min(window.devicePixelRatio, 1.5)
      );
      const h = Math.round(
        canvas.clientHeight * Math.min(window.devicePixelRatio, 1.5)
      );
      if (!w || !h || !uniforms) return;

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }

      const targetDark = document.documentElement.classList.contains('dark') ? 1 : 0;
      darkVal =
        darkVal < 0 || reducedMotion.matches
          ? targetDark
          : darkVal + (targetDark - darkVal) * 0.12;

      gl.uniform2f(uniforms.tela, w, h);
      gl.uniform1f(uniforms.tempo, elapsed);
      gl.uniform1f(uniforms.escuro, darkVal);
      gl.uniform2f(uniforms.ponteiro, currentX, currentY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      raf = 0;
      elapsed += Math.min(0.05, (now - (lastTs || now)) / 1000);
      lastTs = now;
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;
      draw();
      schedule();
    };

    const schedule = () => {
      if (
        !raf &&
        isVisible &&
        !document.hidden &&
        !reducedMotion.matches &&
        uniforms
      ) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    const stop = () => {
      window.cancelAnimationFrame(raf);
      raf = 0;
      lastTs = 0;
    };

    const sync = () => {
      stop();
      if (reducedMotion.matches) draw();
      else schedule();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetX = Math.max(
        -1,
        Math.min(1, ((e.clientX - rect.left - rect.width / 2) / window.innerWidth) * 2)
      );
      targetY = Math.max(
        -1,
        Math.min(1, ((e.clientY - rect.top - rect.height / 2) / window.innerHeight) * 2)
      );
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = Boolean(entry?.isIntersecting);
      sync();
    });
    const resizer = new ResizeObserver(() => {
      if (reducedMotion.matches) draw();
    });
    const themeObserver = new MutationObserver(() => {
      if (reducedMotion.matches) draw();
    });

    const onLost = (e: Event) => {
      e.preventDefault();
      stop();
      uniforms = null;
      setActive(false);
    };
    const onRestored = () => {
      uniforms = compileProgram(gl);
      if (uniforms) {
        setActive(true);
        sync();
      }
    };

    observer.observe(canvas);
    resizer.observe(canvas);
    themeObserver.observe(document.documentElement, {
      attributeFilter: ['class'],
    });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', sync);
    reducedMotion.addEventListener('change', sync);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    draw();
    window.requestAnimationFrame(() => setActive(true));
    schedule();

    return () => {
      stop();
      observer.disconnect();
      resizer.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', sync);
      reducedMotion.removeEventListener('change', sync);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    };
  }, []);

  return (
    <div aria-hidden className={cn('pointer-events-none relative', className)}>
      <span className="portal-sculpture-shadow" />
      {!active && <span className="portal-sculpture-fallback" />}
      <canvas
        ref={canvasRef}
        className={cn(
          'absolute inset-0 size-full transition-opacity duration-500',
          active ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  );
}
