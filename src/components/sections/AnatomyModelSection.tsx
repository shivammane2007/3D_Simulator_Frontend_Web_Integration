'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { routes } from '@/config/routes';

gsap.registerPlugin(ScrollTrigger);

const MODEL_URL = '/models/female_head.glb';

// Measured world-space coordinates after orientation & normalized scaling
const NOSE_ANCHOR_COORDS = { x: 0, y: 0.072, z: 0.641 };
const LIPS_ANCHOR_COORDS = { x: 0, y: -0.11, z: 0.523 };
const EYE_ANCHOR_COORDS = { x: 0.19, y: 0.278, z: 0.495 };

type GLContext = WebGLRenderingContext | WebGL2RenderingContext;

interface SharedWebGLCache {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  gl: GLContext;
  antialias: boolean;
  contextLost: boolean;
  onLost?: () => void;
  onRestored?: () => void;
}

// Reuse a single WebGL context across StrictMode remounts & SPA route returns so Chrome
// never accumulates orphan contexts on the origin and blocks WebGL creation.
let sharedWebGLCache: SharedWebGLCache | null = null;

function acquireWebGLContext(
  canvas: HTMLCanvasElement
): { gl: GLContext; antialias: boolean } | null {
  const suppressError = (e: Event) => {
    e.preventDefault();
  };
  canvas.addEventListener('webglcontextcreationerror', suppressError);

  try {
    const candidates: Array<{ type: 'webgl2' | 'webgl'; antialias: boolean }> = [
      { type: 'webgl2', antialias: true },
      { type: 'webgl2', antialias: false },
      { type: 'webgl', antialias: true },
      { type: 'webgl', antialias: false },
    ];

    for (const candidate of candidates) {
      const attrs: WebGLContextAttributes = {
        alpha: true,
        antialias: candidate.antialias,
        powerPreference: 'default',
        depth: true,
        stencil: false,
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false,
      };
      try {
        const ctx = canvas.getContext(candidate.type, attrs) as GLContext | null;
        if (ctx && !ctx.isContextLost()) {
          return {
            gl: ctx,
            antialias: ctx.getContextAttributes()?.antialias ?? candidate.antialias,
          };
        }
      } catch {
        // Continue trying lighter WebGL configurations
      }
    }
    return null;
  } finally {
    canvas.removeEventListener('webglcontextcreationerror', suppressError);
  }
}

const IS_LITTLE_ENDIAN =
  typeof Uint32Array !== 'undefined'
    ? new Uint8Array(new Uint32Array([0x01020304]).buffer)[0] === 0x04
    : true;

function srgbChannelToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearChannelToSrgb(c: number): number {
  const clamped = c <= 0 ? 0 : c >= 1 ? 1 : c;
  return clamped <= 0.0031308
    ? clamped * 12.92
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

function hexToLinearRgb(hex: number): [number, number, number] {
  return [
    srgbChannelToLinear(((hex >> 16) & 255) / 255),
    srgbChannelToLinear(((hex >> 8) & 255) / 255),
    srgbChannelToLinear((hex & 255) / 255),
  ];
}

function acesFilmicTonemap(rIn: number, gIn: number, bIn: number): [number, number, number] {
  const scale = 1.06 / 0.6;
  const r = rIn * scale;
  const g = gIn * scale;
  const b = bIn * scale;

  const ir = 0.59719 * r + 0.35458 * g + 0.04823 * b;
  const ig = 0.07600 * r + 0.90834 * g + 0.01566 * b;
  const ib = 0.02840 * r + 0.13383 * g + 0.83777 * b;

  const fit = (v: number) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
  const fr = fit(ir);
  const fg = fit(ig);
  const fb = fit(ib);

  const or = Math.max(0, Math.min(1, 1.60475 * fr - 0.53108 * fg - 0.07367 * fb));
  const og = Math.max(0, Math.min(1, -0.10208 * fr + 1.10813 * fg - 0.00605 * fb));
  const ob = Math.max(0, Math.min(1, -0.00327 * fr - 0.07276 * fg + 1.07602 * fb));

  return [
    Math.min(255, Math.max(0, Math.round(linearChannelToSrgb(or) * 255))),
    Math.min(255, Math.max(0, Math.round(linearChannelToSrgb(og) * 255))),
    Math.min(255, Math.max(0, Math.round(linearChannelToSrgb(ob) * 255))),
  ];
}

interface SoftwareMesh {
  worldPositions: Float32Array;
  indices: Uint32Array;
  colorsLight: Uint32Array;
  colorsDark: Uint32Array;
  doubleSide: boolean;
  vertexCount: number;
  triangleCount: number;
}

interface SoftwareSceneData {
  meshes: SoftwareMesh[];
  maxVertices: number;
}

const STUDIO_LIGHT_DIRECTIONS = (() => {
  const norm = (x: number, y: number, z: number): [number, number, number] => {
    const len = Math.hypot(x, y, z) || 1;
    return [x / len, y / len, z / len];
  };
  return {
    key: norm(2.4, 3.2, 4.0),
    fill: norm(-3.2, 0.8, 2.2),
    rimWarm: norm(0.4, 2.4, -3.5),
    rimSage: norm(-2.8, 1.4, -3.2),
    halfKey: (() => {
      const k = norm(2.4, 3.2, 4.0);
      const v = norm(0, 0.14, 1);
      return norm(k[0] + v[0], k[1] + v[1], k[2] + v[2]);
    })(),
  };
})();

function evaluateStudioThemeColors(
  normals: Float32Array,
  vertexColors: Float32Array | null,
  vertexCount: number,
  baseHex: number,
  roughness: number,
  metalness: number,
  doubleSide: boolean,
  isDark: boolean
): Uint32Array {
  const packed = new Uint32Array(vertexCount);
  const [matR, matG, matB] = hexToLinearRgb(baseHex);

  const [skyR, skyG, skyB] = hexToLinearRgb(isDark ? 0xf5ece2 : 0xfff8ee);
  const [grdR, grdG, grdB] = hexToLinearRgb(isDark ? 0x2d3d37 : 0xd6c8b8);
  const hemiInt = isDark ? 1.18 : 1.25;

  const [keyR, keyG, keyB] = hexToLinearRgb(0xfff5e8);
  const keyInt = isDark ? 1.75 : 1.85;
  const [fillR, fillG, fillB] = hexToLinearRgb(0xf3ede2);
  const fillInt = isDark ? 0.82 : 0.88;
  const [rimWR, rimWG, rimWB] = hexToLinearRgb(0xffead6);
  const rimWInt = isDark ? 1.25 : 0.6;
  const [rimSR, rimSG, rimSB] = hexToLinearRgb(0x8ec2b2);
  const rimSInt = isDark ? 0.55 : 0.18;

  const { key, fill, rimWarm, rimSage, halfKey } = STUDIO_LIGHT_DIRECTIONS;
  const invPi = 1 / Math.PI;
  const diffuseWeight = (1 - metalness) * invPi;
  const specPow = roughness < 0.25 ? 48 : roughness < 0.55 ? 16 : 8;
  const specAmp = roughness < 0.25 ? 0.28 : roughness < 0.55 ? 0.05 : 0.015;

  for (let i = 0; i < vertexCount; i++) {
    const i3 = i * 3;
    const nx = normals[i3];
    const ny = normals[i3 + 1];
    const nz = normals[i3 + 2];

    const vcR = vertexColors ? vertexColors[i3] : 1;
    const vcG = vertexColors ? vertexColors[i3 + 1] : 1;
    const vcB = vertexColors ? vertexColors[i3 + 2] : 1;

    const albR = matR * vcR;
    const albG = matG * vcG;
    const albB = matB * vcB;

    const hemiW = 0.5 * ny + 0.5;
    const hemiR = (grdR * (1 - hemiW) + skyR * hemiW) * hemiInt;
    const hemiG = (grdG * (1 - hemiW) + skyG * hemiW) * hemiInt;
    const hemiB = (grdB * (1 - hemiW) + skyB * hemiW) * hemiInt;

    const rawK = nx * key[0] + ny * key[1] + nz * key[2];
    const dK = doubleSide && rawK < 0 ? -rawK * 0.28 : Math.max(0, rawK);
    const rawF = nx * fill[0] + ny * fill[1] + nz * fill[2];
    const dF = doubleSide && rawF < 0 ? -rawF * 0.28 : Math.max(0, rawF);
    const dRW = Math.max(0, nx * rimWarm[0] + ny * rimWarm[1] + nz * rimWarm[2]);
    const dRS = Math.max(0, nx * rimSage[0] + ny * rimSage[1] + nz * rimSage[2]);

    const irrR = hemiR + keyR * (dK * keyInt) + fillR * (dF * fillInt) + rimWR * (dRW * rimWInt) + rimSR * (dRS * rimSInt);
    const irrG = hemiG + keyG * (dK * keyInt) + fillG * (dF * fillInt) + rimWG * (dRW * rimWInt) + rimSG * (dRS * rimSInt);
    const irrB = hemiB + keyB * (dK * keyInt) + fillB * (dF * fillInt) + rimWB * (dRW * rimWInt) + rimSB * (dRS * rimSInt);

    const ndh = Math.max(0, nx * halfKey[0] + ny * halfKey[1] + nz * halfKey[2]);
    const spec = specAmp * Math.pow(ndh, specPow);

    const linR = albR * diffuseWeight * irrR + keyR * spec;
    const linG = albG * diffuseWeight * irrG + keyG * spec;
    const linB = albB * diffuseWeight * irrB + keyB * spec;

    const [sr, sg, sb] = acesFilmicTonemap(linR, linG, linB);
    packed[i] = sr | (sg << 8) | (sb << 16);
  }

  return packed;
}

function buildSoftwareSceneData(
  root: THREE.Object3D,
  THREE: typeof import('three')
): SoftwareSceneData {
  const meshes: SoftwareMesh[] = [];
  let maxVertices = 0;
  const tmpVec = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();

  root.updateMatrixWorld(true);

  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;

    const geom = mesh.geometry;
    const posAttr = geom.attributes.position;
    if (!posAttr || posAttr.count === 0) return;

    const vCount = posAttr.count;
    if (!geom.attributes.normal) geom.computeVertexNormals();
    const normAttr = geom.attributes.normal;
    const colorAttr = geom.attributes.color;

    mesh.updateMatrixWorld(true);
    normalMat.getNormalMatrix(mesh.matrixWorld);

    const worldPositions = new Float32Array(vCount * 3);
    const worldNormals = new Float32Array(vCount * 3);
    const vertexColors = colorAttr ? new Float32Array(vCount * 3) : null;

    for (let i = 0; i < vCount; i++) {
      const i3 = i * 3;
      tmpVec.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
      worldPositions[i3] = tmpVec.x;
      worldPositions[i3 + 1] = tmpVec.y;
      worldPositions[i3 + 2] = tmpVec.z;

      tmpVec.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
      worldNormals[i3] = tmpVec.x;
      worldNormals[i3 + 1] = tmpVec.y;
      worldNormals[i3 + 2] = tmpVec.z;

      if (vertexColors && colorAttr) {
        vertexColors[i3] = colorAttr.getX(i);
        vertexColors[i3 + 1] = colorAttr.getY(i);
        vertexColors[i3 + 2] = colorAttr.getZ(i);
      }
    }

    let indices: Uint32Array;
    if (geom.index) {
      const raw = geom.index.array;
      indices = new Uint32Array(raw.length);
      for (let i = 0; i < raw.length; i++) indices[i] = raw[i];
    } else {
      indices = new Uint32Array(vCount);
      for (let i = 0; i < vCount; i++) indices[i] = i;
    }

    const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
    const isHair = vCount < 12000;
    const isEye = vCount >= 12000 && vCount < 18000;
    const isBrow = vCount >= 18000 && vCount <= 30000;

    const lightHex = isHair ? 0x583724 : isEye ? 0xf0ebe3 : isBrow ? 0x1a1615 : 0xdfaf94;
    const darkHex = isHair ? 0x6a432c : isEye ? 0xe4dfd8 : isBrow ? 0x201b19 : 0xe4b49a;
    const metalness = mat?.metalness ?? (isHair ? 0.06 : isEye ? 0.03 : 0.02);
    const doubleSide = isHair || isBrow;

    const colorsLight = evaluateStudioThemeColors(
      worldNormals,
      vertexColors,
      vCount,
      lightHex,
      isHair ? 0.5 : isEye ? 0.13 : isBrow ? 0.72 : 0.52,
      metalness,
      doubleSide,
      false
    );
    const colorsDark = evaluateStudioThemeColors(
      worldNormals,
      vertexColors,
      vCount,
      darkHex,
      isHair ? 0.48 : isEye ? 0.13 : isBrow ? 0.72 : 0.52,
      metalness,
      doubleSide,
      true
    );

    if (vCount > maxVertices) maxVertices = vCount;
    meshes.push({
      worldPositions,
      indices,
      colorsLight,
      colorsDark,
      doubleSide,
      vertexCount: vCount,
      triangleCount: Math.floor(indices.length / 3),
    });
  });

  return { meshes, maxVertices };
}

class SoftwareHeadRasterizer {
  private offscreen: HTMLCanvasElement;
  private offCtx: CanvasRenderingContext2D;
  private bufW = 0;
  private bufH = 0;
  private imageData: ImageData | null = null;
  private pixelBytes: Uint8ClampedArray | null = null;
  private pixel32: Uint32Array | null = null;
  private depthBuffer: Float32Array | null = null;
  private projX: Float32Array = new Float32Array(0);
  private projY: Float32Array = new Float32Array(0);
  private projZ: Float32Array = new Float32Array(0);
  private projValid: Uint8Array = new Uint8Array(0);
  private lastKey = '';

  constructor() {
    this.offscreen = document.createElement('canvas');
    const ctx = this.offscreen.getContext('2d');
    if (!ctx) {
      throw new Error('2D context unavailable');
    }
    this.offCtx = ctx;
  }

  public invalidate() {
    this.lastKey = '';
  }

  private ensureBuffers(targetW: number, targetH: number, maxVertices: number) {
    if (this.bufW !== targetW || this.bufH !== targetH || !this.imageData) {
      this.bufW = targetW;
      this.bufH = targetH;
      this.offscreen.width = targetW;
      this.offscreen.height = targetH;
      this.imageData = this.offCtx.createImageData(targetW, targetH);
      this.pixelBytes = this.imageData.data;
      this.pixel32 = new Uint32Array(this.imageData.data.buffer);
      this.depthBuffer = new Float32Array(targetW * targetH);
    }

    if (this.projX.length < maxVertices) {
      this.projX = new Float32Array(maxVertices);
      this.projY = new Float32Array(maxVertices);
      this.projZ = new Float32Array(maxVertices);
      this.projValid = new Uint8Array(maxVertices);
    }
  }

  private writePixel(
    idx: number,
    z: number,
    r: number,
    g: number,
    b: number,
    zBuf: Float32Array,
    p32: Uint32Array,
    pBytes: Uint8ClampedArray
  ) {
    if (z >= zBuf[idx]) return;
    zBuf[idx] = z;
    if (IS_LITTLE_ENDIAN) {
      p32[idx] = (255 << 24) | (b << 16) | (g << 8) | r;
    } else {
      const o = idx * 4;
      pBytes[o] = r;
      pBytes[o + 1] = g;
      pBytes[o + 2] = b;
      pBytes[o + 3] = 255;
    }
  }

  public render(
    sceneData: SoftwareSceneData,
    camera: THREE.PerspectiveCamera,
    viewProjMatrix: THREE.Matrix4,
    cssWidth: number,
    cssHeight: number,
    isDark: boolean,
    displayCanvas: HTMLCanvasElement,
    displayCtx: CanvasRenderingContext2D
  ) {
    if (cssWidth <= 0 || cssHeight <= 0) return;

    viewProjMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const m = viewProjMatrix.elements;

    const area = cssWidth * cssHeight;
    const scale = Math.min(0.62, Math.sqrt(185000 / Math.max(1, area)));
    const targetW = Math.max(180, Math.round(cssWidth * scale));
    const targetH = Math.max(180, Math.round(cssHeight * scale));

    const key = `${targetW}x${targetH}|${isDark ? 1 : 0}|${m[0].toFixed(4)},${m[2].toFixed(4)},${m[5].toFixed(4)},${m[8].toFixed(4)},${m[10].toFixed(4)},${m[12].toFixed(4)},${m[13].toFixed(4)},${m[14].toFixed(4)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    this.ensureBuffers(targetW, targetH, sceneData.maxVertices);

    const zBuf = this.depthBuffer!;
    const p32 = this.pixel32!;
    const pBytes = this.pixelBytes!;
    const px = this.projX;
    const py = this.projY;
    const pz = this.projZ;
    const pValid = this.projValid;

    zBuf.fill(2.0);
    p32.fill(0);

    const m0 = m[0], m1 = m[1], m2 = m[2], m3 = m[3];
    const m4 = m[4], m5 = m[5], m6 = m[6], m7 = m[7];
    const m8 = m[8], m9 = m[9], m10 = m[10], m11 = m[11];
    const m12 = m[12], m13 = m[13], m14 = m[14], m15 = m[15];
    const halfW = targetW * 0.5;
    const halfH = targetH * 0.5;

    for (let mi = 0; mi < sceneData.meshes.length; mi++) {
      const mesh = sceneData.meshes[mi];
      const pos = mesh.worldPositions;
      const vCount = mesh.vertexCount;
      const colors = isDark ? mesh.colorsDark : mesh.colorsLight;
      const allowBack = mesh.doubleSide;

      for (let i = 0; i < vCount; i++) {
        const i3 = i * 3;
        const x = pos[i3];
        const y = pos[i3 + 1];
        const z = pos[i3 + 2];
        const cw = m3 * x + m7 * y + m11 * z + m15;
        if (cw <= 0.05) {
          pValid[i] = 0;
          continue;
        }
        const invW = 1 / cw;
        const ndcX = (m0 * x + m4 * y + m8 * z + m12) * invW;
        const ndcY = (m1 * x + m5 * y + m9 * z + m13) * invW;
        const ndcZ = (m2 * x + m6 * y + m10 * z + m14) * invW;
        px[i] = (ndcX + 1) * halfW;
        py[i] = (1 - ndcY) * halfH;
        pz[i] = ndcZ;
        pValid[i] = 1;
      }

      const indices = mesh.indices;
      const triCount = mesh.triangleCount;

      for (let ti = 0; ti < triCount; ti++) {
        const i3 = ti * 3;
        const i0 = indices[i3];
        const i1 = indices[i3 + 1];
        const i2 = indices[i3 + 2];
        if (!pValid[i0] || !pValid[i1] || !pValid[i2]) continue;

        const x0 = px[i0], y0 = py[i0], z0 = pz[i0];
        const x1 = px[i1], y1 = py[i1], z1 = pz[i1];
        const x2 = px[i2], y2 = py[i2], z2 = pz[i2];

        const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
        const maxX = Math.min(targetW - 1, Math.floor(Math.max(x0, x1, x2)));
        if (maxX < minX) continue;
        const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
        const maxY = Math.min(targetH - 1, Math.floor(Math.max(y0, y1, y2)));
        if (maxY < minY) continue;

        let det = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
        if (!allowBack && det >= 0) continue;

        const c0 = colors[i0];
        const c1 = colors[i1];
        const c2 = colors[i2];

        if (minX === maxX && minY === maxY) {
          const sz = (z0 + z1 + z2) * 0.3333333;
          if (sz >= -1 && sz <= 1) {
            const idx = minY * targetW + minX;
            if (sz < zBuf[idx]) {
              const r = (((c0 & 255) + (c1 & 255) + (c2 & 255)) * 0.3333333) | 0;
              const g = ((((c0 >> 8) & 255) + ((c1 >> 8) & 255) + ((c2 >> 8) & 255)) * 0.3333333) | 0;
              const b = ((((c0 >> 16) & 255) + ((c1 >> 16) & 255) + ((c2 >> 16) & 255)) * 0.3333333) | 0;
              this.writePixel(idx, sz, r, g, b, zBuf, p32, pBytes);
            }
          }
          continue;
        }

        if (Math.abs(det) < 1e-4) continue;

        const ax = x0, ay = y0, az = z0, ac = c0;
        let bx = x1, by = y1, bz = z1, bc = c1;
        let cx = x2, cy = y2, cz = z2, cc = c2;
        if (det > 0) {
          det = -det;
          bx = x2; by = y2; bz = z2; bc = c2;
          cx = x1; cy = y1; cz = z1; cc = c1;
        }

        const invDet = 1 / det;
        const eps = -0.002;
        const w0dx = -(cy - by) * invDet;
        const w0dy = (cx - bx) * invDet;
        const w1dx = -(ay - cy) * invDet;
        const w1dy = (ax - cx) * invDet;

        const r0 = ac & 255, g0 = (ac >> 8) & 255, b0 = (ac >> 16) & 255;
        const r1 = bc & 255, g1 = (bc >> 8) & 255, b1 = (bc >> 16) & 255;
        const r2 = cc & 255, g2 = (cc >> 8) & 255, b2 = (cc >> 16) & 255;

        const startX = minX + 0.5;
        const startY = minY + 0.5;
        let rowW0 = ((cx - bx) * (startY - by) - (cy - by) * (startX - bx)) * invDet;
        let rowW1 = ((ax - cx) * (startY - cy) - (ay - cy) * (startX - cx)) * invDet;
        let painted = false;

        for (let pyIdx = minY; pyIdx <= maxY; pyIdx++, rowW0 += w0dy, rowW1 += w1dy) {
          let w0 = rowW0;
          let w1 = rowW1;
          const rowOffset = pyIdx * targetW;
          for (let pxIdx = minX; pxIdx <= maxX; pxIdx++, w0 += w0dx, w1 += w1dx) {
            const w2 = 1 - w0 - w1;
            if (w0 < eps || w1 < eps || w2 < eps) continue;

            const z = w0 * az + w1 * bz + w2 * cz;
            const idx = rowOffset + pxIdx;
            if (z < -1 || z > 1 || z >= zBuf[idx]) continue;

            const cw0 = w0 < 0 ? 0 : w0 > 1 ? 1 : w0;
            const cw1 = w1 < 0 ? 0 : w1 > 1 ? 1 : w1;
            const cw2 = Math.max(0, 1 - cw0 - cw1);

            const rr = Math.min(255, Math.max(0, (r0 * cw0 + r1 * cw1 + r2 * cw2) | 0));
            const gg = Math.min(255, Math.max(0, (g0 * cw0 + g1 * cw1 + g2 * cw2) | 0));
            const bb = Math.min(255, Math.max(0, (b0 * cw0 + b1 * cw1 + b2 * cw2) | 0));
            zBuf[idx] = z;
            if (IS_LITTLE_ENDIAN) {
              p32[idx] = (255 << 24) | (bb << 16) | (gg << 8) | rr;
            } else {
              const o = idx * 4;
              pBytes[o] = rr;
              pBytes[o + 1] = gg;
              pBytes[o + 2] = bb;
              pBytes[o + 3] = 255;
            }
            painted = true;
          }
        }

        if (!painted && maxX - minX <= 1 && maxY - minY <= 1) {
          const sx = Math.min(targetW - 1, Math.max(0, ((x0 + x1 + x2) * 0.3333333) | 0));
          const sy = Math.min(targetH - 1, Math.max(0, ((y0 + y1 + y2) * 0.3333333) | 0));
          const sz = (z0 + z1 + z2) * 0.3333333;
          if (sz >= -1 && sz <= 1) {
            const r = (((c0 & 255) + (c1 & 255) + (c2 & 255)) * 0.3333333) | 0;
            const g = ((((c0 >> 8) & 255) + ((c1 >> 8) & 255) + ((c2 >> 8) & 255)) * 0.3333333) | 0;
            const b = ((((c0 >> 16) & 255) + ((c1 >> 16) & 255) + ((c2 >> 16) & 255)) * 0.3333333) | 0;
            this.writePixel(sy * targetW + sx, sz, r, g, b, zBuf, p32, pBytes);
          }
        }
      }
    }

    this.offCtx.putImageData(this.imageData!, 0, 0);
    displayCtx.clearRect(0, 0, displayCanvas.width, displayCanvas.height);
    displayCtx.imageSmoothingEnabled = true;
    displayCtx.imageSmoothingQuality = 'high';
    displayCtx.drawImage(this.offscreen, 0, 0, displayCanvas.width, displayCanvas.height);
  }

  public dispose() {
    this.offscreen.width = 0;
    this.offscreen.height = 0;
    this.imageData = null;
    this.pixelBytes = null;
    this.pixel32 = null;
    this.depthBuffer = null;
    this.projX = new Float32Array(0);
    this.projY = new Float32Array(0);
    this.projZ = new Float32Array(0);
    this.projValid = new Uint8Array(0);
  }
}

export default function AnatomyModelSection() {
  const triggerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const noseDotRef = useRef<HTMLDivElement>(null);
  const noseCardRef = useRef<HTMLDivElement>(null);
  const noseLineRef = useRef<SVGLineElement>(null);

  const lipDotRef = useRef<HTMLDivElement>(null);
  const lipCardRef = useRef<HTMLDivElement>(null);
  const lipLineRef = useRef<SVGLineElement>(null);

  const eyeDotRef = useRef<HTMLDivElement>(null);
  const eyeCardRef = useRef<HTMLDivElement>(null);
  const eyeLineRef = useRef<SVGLineElement>(null);

  const [shouldLoad, setShouldLoad] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);

  const inViewportRef = useRef(true);

  // Shared mutable GSAP rig (mutated at 60fps with zero React state churn)
  const rigRef = useRef({
    azimuth: 0.2,
    polar: 1.44,
    radius: 3.7,
    targetX: 0,
    targetY: -0.02,
    targetZ: 0.06,
    noseStrength: 0,
    lipStrength: 0,
    eyeStrength: 0,
  });

  // Pre-load 3D model early during idle time and wake WebGL render loop well before entry
  // using a ref (no React re-render mid-scroll) so approaching the section never stutters
  useEffect(() => {
    const el = triggerRef.current;

    const triggerLoad = () => setShouldLoad(true);
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const win = window as IdleWindow;
    let idleHandle: number | null = null;
    let timerId: number | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(triggerLoad, { timeout: 120 });
    } else {
      timerId = globalThis.setTimeout(triggerLoad, 60) as unknown as number;
    }

    const cancelScheduledLoad = () => {
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timerId !== null) globalThis.clearTimeout(timerId);
    };

    if (!el || typeof IntersectionObserver === 'undefined') {
      inViewportRef.current = true;
      return cancelScheduledLoad;
    }

    const viewObserver = new IntersectionObserver(
      (entries) => {
        inViewportRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '1400px 0px', threshold: 0 }
    );
    viewObserver.observe(el);

    return () => {
      cancelScheduledLoad();
      viewObserver.disconnect();
    };
  }, []);

  // GSAP ScrollTrigger choreography driven over a native CSS sticky stage (zero pin-swap flashes)
  useEffect(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl) return;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: reduce)', () => {
      rigRef.current = {
        azimuth: 0.18,
        polar: 1.44,
        radius: 3.7,
        targetX: 0,
        targetY: -0.02,
        targetZ: 0.06,
        noseStrength: 0,
        lipStrength: 0,
        eyeStrength: 0,
      };
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const rig = rigRef.current;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      // Stage 0 -> Overview gentle drift
      tl.to(rig, {
        azimuth: 0.32,
        duration: 1.1,
        ease: 'power1.out',
      }, 0);

      // Stage 1 -> Zoom cleanly onto Nose for Rhinoplasty
      tl.to(rig, {
        azimuth: 0.45,
        polar: 1.46,
        radius: 1.54,
        targetX: 0,
        targetY: 0.075,
        targetZ: 0.50,
        duration: 2.1,
        ease: 'power2.inOut',
      }, 0.9);

      tl.to(rig, {
        noseStrength: 1,
        duration: 0.8,
        ease: 'power2.out',
      }, 2.4);

      tl.to(rig, {
        azimuth: 0.54,
        duration: 1.35,
        ease: 'sine.inOut',
      }, 3.0);

      tl.to(rig, {
        noseStrength: 0,
        duration: 0.6,
        ease: 'power2.in',
      }, 4.15);

      // Stage 2 -> Sweep down & across onto Lips for Lip Lift
      tl.to(rig, {
        azimuth: -0.34,
        polar: 1.51,
        radius: 1.48,
        targetX: 0,
        targetY: -0.11,
        targetZ: 0.44,
        duration: 2.0,
        ease: 'power2.inOut',
      }, 4.45);

      tl.to(rig, {
        lipStrength: 1,
        duration: 0.8,
        ease: 'power2.out',
      }, 5.85);

      tl.to(rig, {
        azimuth: -0.44,
        duration: 1.3,
        ease: 'sine.inOut',
      }, 6.45);

      tl.to(rig, {
        lipStrength: 0,
        duration: 0.6,
        ease: 'power2.in',
      }, 7.55);

      // Stage 3 -> Glide up onto Eye & Upper Eyelid for Blepharoplasty
      tl.to(rig, {
        azimuth: 0.32,
        polar: 1.38,
        radius: 1.44,
        targetX: 0.12,
        targetY: 0.272,
        targetZ: 0.46,
        duration: 2.0,
        ease: 'power2.inOut',
      }, 7.85);

      tl.to(rig, {
        eyeStrength: 1,
        duration: 0.8,
        ease: 'power2.out',
      }, 9.25);

      tl.to(rig, {
        azimuth: 0.42,
        duration: 1.3,
        ease: 'sine.inOut',
      }, 9.85);

      tl.to(rig, {
        eyeStrength: 0,
        duration: 0.6,
        ease: 'power2.in',
      }, 10.95);

      // Stage 4 -> Smooth pull-back to centered bust before releasing into Laptop section
      tl.to(rig, {
        azimuth: 0,
        polar: 1.44,
        radius: 3.7,
        targetX: 0,
        targetY: -0.02,
        targetZ: 0.06,
        duration: 1.65,
        ease: 'power2.inOut',
      }, 11.15);

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  // Three.js scene initialization & GLB setup
  useEffect(() => {
    if (!shouldLoad) return;
    const host = canvasHostRef.current;
    if (!host) return;

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let cleanupViewer: (() => void) | null = null;

    async function initThree() {
      if (!host) return;

      const [THREE, { GLTFLoader }] = await Promise.all([
        import('three'),
        import('three/examples/jsm/loaders/GLTFLoader.js'),
      ]);

      if (cancelled) return;

      const nextFrame = () =>
        new Promise<void>((resolve) => {
          window.requestAnimationFrame(() => resolve());
        });

      const getTargetDpr = (w: number, h: number) => {
        const dpr = window.devicePixelRatio || 1;
        return w * h > 1_200_000 ? Math.min(dpr, 1.25) : Math.min(dpr, 1.5);
      };

      let width = host.clientWidth || window.innerWidth;
      let height = host.clientHeight || window.innerHeight;

      type RenderMode = 'webgl' | 'software';
      let renderMode: RenderMode = 'webgl';
      let contextLost = false;
      let isDarkCurrent = document.documentElement.classList.contains('dark');

      let renderer: THREE.WebGLRenderer | null = null;
      let activeCache: SharedWebGLCache | null = null;
      let softCanvas: HTMLCanvasElement | null = null;
      let softCtx: CanvasRenderingContext2D | null = null;
      let softRasterizer: SoftwareHeadRasterizer | null = null;
      let softSceneData: SoftwareSceneData | null = null;
      const viewProjMatrix = new THREE.Matrix4();
      let restoreTimeoutId: number | null = null;

      // Attempt reuse first so StrictMode / route returns never leak WebGL slots in Chrome
      if (sharedWebGLCache && !sharedWebGLCache.gl.isContextLost()) {
        activeCache = sharedWebGLCache;
        renderer = sharedWebGLCache.renderer;
      } else {
        sharedWebGLCache = null;
        let probeCanvas = document.createElement('canvas');
        let acquired = acquireWebGLContext(probeCanvas);
        if (!acquired) {
          await nextFrame();
          if (cancelled) return;
          probeCanvas = document.createElement('canvas');
          acquired = acquireWebGLContext(probeCanvas);
        }

        if (acquired) {
          try {
            const created = new THREE.WebGLRenderer({
              canvas: probeCanvas,
              context: acquired.gl,
              antialias: acquired.antialias,
              alpha: true,
              powerPreference: 'default',
            });
            const cacheEntry: SharedWebGLCache = {
              canvas: probeCanvas,
              renderer: created,
              gl: acquired.gl,
              antialias: acquired.antialias,
              contextLost: false,
            };
            probeCanvas.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              cacheEntry.contextLost = true;
              cacheEntry.onLost?.();
            });
            probeCanvas.addEventListener('webglcontextrestored', () => {
              cacheEntry.contextLost = false;
              cacheEntry.onRestored?.();
            });
            sharedWebGLCache = cacheEntry;
            activeCache = cacheEntry;
            renderer = created;
          } catch {
            renderer = null;
          }
        }
      }

      const mountSoftwareCanvas = () => {
        if (!host) return false;
        if (!softRasterizer) {
          softRasterizer = new SoftwareHeadRasterizer();
        }
        if (!softCanvas) {
          softCanvas = document.createElement('canvas');
          softCanvas.style.width = '100%';
          softCanvas.style.height = '100%';
          softCanvas.style.display = 'block';
          softCtx = softCanvas.getContext('2d');
        }
        if (!softCtx) return false;
        const dpr = getTargetDpr(width, height);
        const bw = Math.max(1, Math.round(width * dpr));
        const bh = Math.max(1, Math.round(height * dpr));
        if (softCanvas.width !== bw || softCanvas.height !== bh) {
          softCanvas.width = bw;
          softCanvas.height = bh;
        }
        host.innerHTML = '';
        host.appendChild(softCanvas);
        renderMode = 'software';
        softRasterizer.invalidate();
        return true;
      };

      if (renderer && activeCache) {
        renderer.setPixelRatio(getTargetDpr(width, height));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        host.innerHTML = '';
        host.appendChild(renderer.domElement);
      } else if (!mountSoftwareCanvas()) {
        setLoadError('3D viewer is unavailable in this browser.');
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, width / height, 0.05, 50);

      // Balanced studio lighting + dedicated rim lights for Light (#FAF7F2) and Dark (#0E1412) separation
      const isDarkInit = isDarkCurrent;

      const hemiLight = new THREE.HemisphereLight(
        isDarkInit ? 0xf5ece2 : 0xfff8ee,
        isDarkInit ? 0x2d3d37 : 0xd6c8b8,
        isDarkInit ? 1.18 : 1.25
      );
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff5e8, isDarkInit ? 1.75 : 1.85);
      keyLight.position.set(2.4, 3.2, 4.0);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xf3ede2, isDarkInit ? 0.82 : 0.88);
      fillLight.position.set(-3.2, 0.8, 2.2);
      scene.add(fillLight);

      const rimLightWarm = new THREE.DirectionalLight(0xffead6, isDarkInit ? 1.25 : 0.6);
      rimLightWarm.position.set(0.4, 2.4, -3.5);
      scene.add(rimLightWarm);

      const rimLightSage = new THREE.DirectionalLight(0x8ec2b2, isDarkInit ? 0.55 : 0.18);
      rimLightSage.position.set(-2.8, 1.4, -3.2);
      scene.add(rimLightSage);

      // 4 shared PBR materials reused across all 18 meshes (minimal WebGL draw state changes)
      const skinMaterial = new THREE.MeshStandardMaterial({
        color: isDarkInit ? 0xe4b49a : 0xdfaf94,
        roughness: 0.52,
        metalness: 0.02,
        vertexColors: true,
        side: THREE.DoubleSide,
      });

      const hairMaterial = new THREE.MeshStandardMaterial({
        color: isDarkInit ? 0x6a432c : 0x583724,
        roughness: isDarkInit ? 0.48 : 0.5,
        metalness: 0.06,
        side: THREE.DoubleSide,
      });

      const eyebrowMaterial = new THREE.MeshStandardMaterial({
        color: isDarkInit ? 0x201b19 : 0x1a1615,
        roughness: 0.72,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });

      const eyeMaterial = new THREE.MeshStandardMaterial({
        color: isDarkInit ? 0xe4dfd8 : 0xf0ebe3,
        roughness: 0.13,
        metalness: 0.03,
        vertexColors: true,
        side: THREE.DoubleSide,
      });

      const applyTheme = (isDark: boolean) => {
        isDarkCurrent = isDark;
        skinMaterial.color.setHex(isDark ? 0xe4b49a : 0xdfaf94);
        hairMaterial.color.setHex(isDark ? 0x6a432c : 0x583724);
        hairMaterial.roughness = isDark ? 0.48 : 0.5;
        eyebrowMaterial.color.setHex(isDark ? 0x201b19 : 0x1a1615);
        eyeMaterial.color.setHex(isDark ? 0xe4dfd8 : 0xf0ebe3);

        hemiLight.color.setHex(isDark ? 0xf5ece2 : 0xfff8ee);
        hemiLight.groundColor.setHex(isDark ? 0x2d3d37 : 0xd6c8b8);
        hemiLight.intensity = isDark ? 1.18 : 1.25;
        keyLight.intensity = isDark ? 1.75 : 1.85;
        fillLight.intensity = isDark ? 0.82 : 0.88;
        rimLightWarm.intensity = isDark ? 1.25 : 0.6;
        rimLightSage.intensity = isDark ? 0.55 : 0.18;

        if (renderMode === 'software') {
          softRasterizer?.invalidate();
          if (modelReady) renderScene(0);
        }
      };

      const loader = new GLTFLoader();
      let loadedRoot: THREE.Object3D | null = null;
      let modelReady = false;

      const smoothRig = { ...rigRef.current };
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const pointerTarget = { x: 0, y: 0 };
      const pointerCurrent = { x: 0, y: 0 };

      const targetVec = new THREE.Vector3();
      const noseAnchor = new THREE.Vector3(
        NOSE_ANCHOR_COORDS.x,
        NOSE_ANCHOR_COORDS.y,
        NOSE_ANCHOR_COORDS.z
      );
      const lipAnchor = new THREE.Vector3(
        LIPS_ANCHOR_COORDS.x,
        LIPS_ANCHOR_COORDS.y,
        LIPS_ANCHOR_COORDS.z
      );
      const eyeAnchor = new THREE.Vector3(
        EYE_ANCHOR_COORDS.x,
        EYE_ANCHOR_COORDS.y,
        EYE_ANCHOR_COORDS.z
      );
      const proj = new THREE.Vector3();

      const updateProjectedFeature = (
        anchor: THREE.Vector3,
        strength: number,
        side: 'right' | 'left',
        dotEl: HTMLDivElement | null,
        cardEl: HTMLDivElement | null,
        lineEl: SVGLineElement | null
      ) => {
        if (!dotEl || !cardEl) return;

        if (strength <= 0.01) {
          dotEl.style.opacity = '0';
          dotEl.style.visibility = 'hidden';
          cardEl.style.opacity = '0';
          cardEl.style.visibility = 'hidden';
          cardEl.style.pointerEvents = 'none';
          if (lineEl) lineEl.style.opacity = '0';
          return;
        }

        proj.copy(anchor).project(camera);
        const ax = (proj.x * 0.5 + 0.5) * width;
        const ay = (-proj.y * 0.5 + 0.5) * height;

        dotEl.style.visibility = 'visible';
        dotEl.style.opacity = String(strength);
        dotEl.style.transform = `translate3d(${ax}px, ${ay}px, 0) translate(-50%, -50%) scale(${0.75 + strength * 0.25})`;

        cardEl.style.visibility = 'visible';
        cardEl.style.opacity = String(strength);
        cardEl.style.pointerEvents = strength > 0.45 ? 'auto' : 'none';

        if (width >= 768) {
          const cardW = 288;
          const cardX =
            side === 'right'
              ? Math.min(width - cardW - 24, Math.max(24, ax + 112))
              : Math.max(24, Math.min(width - cardW - 24, ax - cardW - 112));
          const cardY = Math.max(98, Math.min(height - 190, ay - 52));
          const shiftY = (1 - strength) * 14;

          cardEl.style.left = '0px';
          cardEl.style.top = '0px';
          cardEl.style.bottom = 'auto';
          cardEl.style.right = 'auto';
          cardEl.style.transform = `translate3d(${cardX}px, ${cardY + shiftY}px, 0)`;

          if (lineEl) {
            const lineEndX = side === 'right' ? cardX : cardX + cardW;
            const lineEndY = cardY + shiftY + 42;
            lineEl.setAttribute('x1', ax.toFixed(1));
            lineEl.setAttribute('y1', ay.toFixed(1));
            lineEl.setAttribute('x2', lineEndX.toFixed(1));
            lineEl.setAttribute('y2', lineEndY.toFixed(1));
            lineEl.style.opacity = String(strength * 0.85);
          }
        } else {
          // On phones, anchor the glass callout cleanly along the lower safe viewport
          const shiftY = (1 - strength) * 18;
          cardEl.style.left = '16px';
          cardEl.style.right = '16px';
          cardEl.style.top = 'auto';
          cardEl.style.bottom = '58px';
          cardEl.style.transform = `translate3d(0, ${shiftY}px, 0)`;
          if (lineEl) lineEl.style.opacity = '0';
        }
      };

      const renderScene = (dtMs: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (dtMs || 16.67) / 1000));
        const damp = prefersReducedMotion || dtMs === 0 ? 1 : 1 - Math.exp(-18 * dt);
        const rig = rigRef.current;

        smoothRig.azimuth += (rig.azimuth - smoothRig.azimuth) * damp;
        smoothRig.polar += (rig.polar - smoothRig.polar) * damp;
        smoothRig.radius += (rig.radius - smoothRig.radius) * damp;
        smoothRig.targetX += (rig.targetX - smoothRig.targetX) * damp;
        smoothRig.targetY += (rig.targetY - smoothRig.targetY) * damp;
        smoothRig.targetZ += (rig.targetZ - smoothRig.targetZ) * damp;
        smoothRig.noseStrength += (rig.noseStrength - smoothRig.noseStrength) * damp;
        smoothRig.lipStrength += (rig.lipStrength - smoothRig.lipStrength) * damp;
        smoothRig.eyeStrength += (rig.eyeStrength - smoothRig.eyeStrength) * damp;

        if (!prefersReducedMotion) {
          const pDamp = dtMs === 0 ? 1 : 1 - Math.exp(-6 * dt);
          pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * pDamp;
          pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * pDamp;
        }

        const aspect = width / (height || 1);
        const portraitZoomPad =
          aspect < 0.85 ? Math.min(1.56, 0.92 / Math.max(aspect, 0.52)) : 1;

        const effRadius = smoothRig.radius * portraitZoomPad;
        const effAz = smoothRig.azimuth + pointerCurrent.x;
        const effPolar = Math.max(1.05, Math.min(1.9, smoothRig.polar + pointerCurrent.y));

        targetVec.set(smoothRig.targetX, smoothRig.targetY, smoothRig.targetZ);
        const sinPhi = Math.sin(effPolar);
        camera.position.set(
          targetVec.x + effRadius * sinPhi * Math.sin(effAz),
          targetVec.y + effRadius * Math.cos(effPolar),
          targetVec.z + effRadius * sinPhi * Math.cos(effAz)
        );
        camera.lookAt(targetVec);
        camera.updateMatrixWorld();

        if (renderMode === 'webgl' && renderer && !contextLost) {
          renderer.render(scene, camera);
        } else if (renderMode === 'software' && softSceneData && softRasterizer && softCanvas && softCtx) {
          softRasterizer.render(
            softSceneData,
            camera,
            viewProjMatrix,
            width,
            height,
            isDarkCurrent,
            softCanvas,
            softCtx
          );
        }

        updateProjectedFeature(
          noseAnchor,
          smoothRig.noseStrength,
          'right',
          noseDotRef.current,
          noseCardRef.current,
          noseLineRef.current
        );
        updateProjectedFeature(
          lipAnchor,
          smoothRig.lipStrength,
          'left',
          lipDotRef.current,
          lipCardRef.current,
          lipLineRef.current
        );
        updateProjectedFeature(
          eyeAnchor,
          smoothRig.eyeStrength,
          'right',
          eyeDotRef.current,
          eyeCardRef.current,
          eyeLineRef.current
        );
      };

      const processLoadedModel = async (root: THREE.Object3D) => {
        loadedRoot = root;

        // Slice 1: Orient face toward +Z world, then center & normalize to targetHeight = 2.05
        root.rotation.y = -Math.PI / 2;
        root.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = 2.05 / (Math.max(size.x, size.y, size.z) || 1);
        root.scale.multiplyScalar(scale);
        root.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(root);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);

        root.position.set(-scaledCenter.x, -scaledCenter.y - 0.04, -scaledCenter.z);
        root.updateMatrixWorld(true);

        const meshes: THREE.Mesh[] = [];
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) meshes.push(child as THREE.Mesh);
        });

        await nextFrame();
        if (cancelled) return;

        const vTmp = new THREE.Vector3();
        const smoothstep = (edge0: number, edge1: number, x: number) => {
          const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
          return t * t * (3 - 2 * t);
        };

        // Slice 2: Assign hair/brow materials immediately & color high-density skin mesh
        for (const mesh of meshes) {
          const geom = mesh.geometry;
          if (!geom) continue;
          if (!geom.attributes.normal) geom.computeVertexNormals();
          const posAttr = geom.attributes.position;
          const vCount = posAttr ? posAttr.count : 0;

          if (vCount > 30000) {
            mesh.material = skinMaterial;
            if (posAttr) {
              const colors = new Float32Array(vCount * 3);
              mesh.updateMatrixWorld(true);

              for (let i = 0; i < vCount; i++) {
                vTmp.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
                const vx = vTmp.x;
                const vy = vTmp.y;
                const vz = vTmp.z;

                let r = 1.0;
                let g = 1.0;
                let b = 1.0;

                if (vy > 0.68 && vz < 0.48) {
                  const yBlend = smoothstep(0.68, 0.80, vy);
                  const zBlend = smoothstep(0.48, 0.34, vz);
                  const scalp = yBlend * zBlend;
                  r = r * (1 - scalp) + 0.28 * scalp;
                  g = g * (1 - scalp) + 0.17 * scalp;
                  b = b * (1 - scalp) + 0.12 * scalp;
                }

                if (vz > 0.48 && Math.abs(vx) < 0.135 && vy > -0.155 && vy < -0.065) {
                  const xW = 1 - smoothstep(0.06, 0.135, Math.abs(vx));
                  const yCenter = -0.112;
                  const yW = 1 - smoothstep(0.015, 0.048, Math.abs(vy - yCenter));
                  const lipMix = xW * yW * 0.22;
                  r = r * (1 - lipMix) + 0.90 * lipMix;
                  g = g * (1 - lipMix) + 0.66 * lipMix;
                  b = b * (1 - lipMix) + 0.64 * lipMix;
                }

                colors[i * 3] = r;
                colors[i * 3 + 1] = g;
                colors[i * 3 + 2] = b;
              }

              geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            }
          } else if (vCount >= 18000) {
            mesh.material = eyebrowMaterial;
          } else if (vCount < 12000) {
            mesh.material = hairMaterial;
          }
        }

        await nextFrame();
        if (cancelled) return;

        // Slice 3: Reshape & color eyeball cornea dome + irises without choking scroll frame
        for (const mesh of meshes) {
          const geom = mesh.geometry;
          if (!geom) continue;
          const posAttr = geom.attributes.position;
          const vCount = posAttr ? posAttr.count : 0;

          if (vCount >= 12000 && vCount < 18000) {
            mesh.material = eyeMaterial;

            if (posAttr) {
              const colors = new Float32Array(vCount * 3);
              mesh.updateMatrixWorld(true);
              const invMatrixWorld = mesh.matrixWorld.clone().invert();
              let reshapedCornea = false;

              for (let i = 0; i < vCount; i++) {
                vTmp.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
                const vx = vTmp.x;
                const vy = vTmp.y;
                const vz = vTmp.z;

                const cx = vx >= 0 ? 0.19 : -0.19;
                const cy = 0.266;
                const dx = vx - cx;
                const dy = vy - cy;
                const dist = Math.hypot(dx, dy);

                let vzFinal = vz;
                if (vz > 0.36 && dist < 0.060) {
                  const tDome = 1 - smoothstep(0.032, 0.060, dist);
                  const radialSq = Math.min(1, (dist / 0.038) * (dist / 0.038));
                  const domeZ = 0.500 + 0.004 * (1 - radialSq);
                  const liftedZ = vz * (1 - tDome) + Math.max(vz, domeZ) * tDome;
                  if (Math.abs(liftedZ - vz) > 1e-5) {
                    vzFinal = liftedZ;
                    vTmp.set(vx, vy, vzFinal).applyMatrix4(invMatrixWorld);
                    posAttr.setXYZ(i, vTmp.x, vTmp.y, vTmp.z);
                    reshapedCornea = true;
                  }
                }

                let r = 0.98;
                let g = 0.97;
                let b = 0.95;

                if (vzFinal > 0.36) {
                  const scleraEdge = smoothstep(0.049, 0.056, dist);
                  if (scleraEdge < 1) {
                    const irisRadial = smoothstep(0.022, 0.038, dist);
                    const limbus = smoothstep(0.043, 0.051, dist);

                    let ir = 0.145 * (1 - irisRadial) + 0.082 * irisRadial;
                    let ig = 0.068 * (1 - irisRadial) + 0.038 * irisRadial;
                    let ib = 0.030 * (1 - irisRadial) + 0.017 * irisRadial;

                    ir = ir * (1 - limbus) + 0.022 * limbus;
                    ig = ig * (1 - limbus) + 0.012 * limbus;
                    ib = ib * (1 - limbus) + 0.008 * limbus;

                    const pupilMix = 1 - smoothstep(0.018, 0.024, dist);
                    ir = ir * (1 - pupilMix) + 0.006 * pupilMix;
                    ig = ig * (1 - pupilMix) + 0.005 * pupilMix;
                    ib = ib * (1 - pupilMix) + 0.005 * pupilMix;

                    r = ir * (1 - scleraEdge) + r * scleraEdge;
                    g = ig * (1 - scleraEdge) + g * scleraEdge;
                    b = ib * (1 - scleraEdge) + b * scleraEdge;
                  }

                  const lidShadow = 1 - 0.30 * smoothstep(0.278, 0.320, vy);
                  r *= lidShadow;
                  g *= lidShadow;
                  b *= lidShadow;
                }

                colors[i * 3] = r;
                colors[i * 3 + 1] = g;
                colors[i * 3 + 2] = b;
              }

              if (reshapedCornea) {
                posAttr.needsUpdate = true;
                geom.computeVertexNormals();
              }

              geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            }
          }
        }

        await nextFrame();
        if (cancelled) return;

        // Slice 4: Compile shaders cleanly before uploading first frame (or bake 2D software scene)
        scene.add(root);
        Object.assign(smoothRig, rigRef.current);
        const aspectInit = width / (height || 1);
        const padInit =
          aspectInit < 0.85 ? Math.min(1.56, 0.92 / Math.max(aspectInit, 0.52)) : 1;
        const sin0 = Math.sin(smoothRig.polar);
        targetVec.set(smoothRig.targetX, smoothRig.targetY, smoothRig.targetZ);
        camera.position.set(
          targetVec.x + smoothRig.radius * padInit * sin0 * Math.sin(smoothRig.azimuth),
          targetVec.y + smoothRig.radius * padInit * Math.cos(smoothRig.polar),
          targetVec.z + smoothRig.radius * padInit * sin0 * Math.cos(smoothRig.azimuth)
        );
        camera.lookAt(targetVec);
        camera.updateMatrixWorld();

        if (renderMode === 'webgl' && renderer && !contextLost) {
          renderer.compile(scene, camera);
        } else {
          if (!softSceneData) softSceneData = buildSoftwareSceneData(root, THREE);
        }

        await nextFrame();
        if (cancelled) return;

        // Slice 5: Warm-render initial frame, wait one frame, then fade canvas in
        modelReady = true;
        renderScene(0);

        await nextFrame();
        if (cancelled) return;

        setLoadProgress(100);
        setIsLoaded(true);
      };

      const switchToSoftwareFallback = () => {
        if (cancelled || renderMode === 'software') return;
        if (!mountSoftwareCanvas()) return;
        if (loadedRoot && !softSceneData) {
          softSceneData = buildSoftwareSceneData(loadedRoot, THREE);
        }
        if (modelReady) renderScene(0);
      };

      if (activeCache) {
        activeCache.onLost = () => {
          if (cancelled) return;
          contextLost = true;
          if (restoreTimeoutId !== null) window.clearTimeout(restoreTimeoutId);
          restoreTimeoutId = window.setTimeout(() => {
            restoreTimeoutId = null;
            if (!cancelled && contextLost) {
              switchToSoftwareFallback();
            }
          }, 1200);
        };
        activeCache.onRestored = () => {
          if (cancelled || !renderer) return;
          if (restoreTimeoutId !== null) {
            window.clearTimeout(restoreTimeoutId);
            restoreTimeoutId = null;
          }
          contextLost = false;
          renderMode = 'webgl';
          if (renderer.domElement.parentNode !== host) {
            host.innerHTML = '';
            host.appendChild(renderer.domElement);
          }
          renderer.setPixelRatio(getTargetDpr(width, height));
          renderer.setSize(width, height, false);
          if (modelReady) {
            renderer.compile(scene, camera);
            renderScene(0);
          }
        };
      }

      loader.load(
        MODEL_URL,
        (gltf) => {
          if (cancelled) return;
          void processLoadedModel(gltf.scene);
        },
        (xhr) => {
          if (cancelled || !xhr.total) return;
          setLoadProgress(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)));
        },
        () => {
          if (!cancelled) {
            setLoadError('Unable to display 3D facial anatomy model.');
          }
        }
      );

      // Gentle pointer parallax on desktop hover (does not hijack scroll or click targets)
      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || prefersReducedMotion) return;
        pointerTarget.x = (e.clientX / (window.innerWidth || 1) - 0.5) * 0.14;
        pointerTarget.y = (e.clientY / (window.innerHeight || 1) - 0.5) * 0.08;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      resizeObserver = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (!rect || rect.width <= 0 || rect.height <= 0) return;
        if (Math.abs(rect.width - width) < 1 && Math.abs(rect.height - height) < 1) return;
        width = rect.width;
        height = rect.height;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        const dpr = getTargetDpr(width, height);
        if (renderMode === 'webgl' && renderer) {
          renderer.setPixelRatio(dpr);
          renderer.setSize(width, height, false);
        } else if (softCanvas) {
          softCanvas.width = Math.max(1, Math.round(width * dpr));
          softCanvas.height = Math.max(1, Math.round(height * dpr));
          softRasterizer?.invalidate();
        }
        if (modelReady) renderScene(0);
      });
      resizeObserver.observe(host);

      themeObserver = new MutationObserver(() => {
        applyTheme(document.documentElement.classList.contains('dark'));
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });

      const renderLoop = (_time: number, deltaTime: number) => {
        if (cancelled || !modelReady || !inViewportRef.current || document.hidden) return;
        renderScene(deltaTime);
      };

      // Sync render cleanly on the same gsap.ticker frame that updates Lenis & ScrollTrigger
      gsap.ticker.add(renderLoop);

      cleanupViewer = () => {
        if (restoreTimeoutId !== null) {
          window.clearTimeout(restoreTimeoutId);
          restoreTimeoutId = null;
        }
        gsap.ticker.remove(renderLoop);
        window.removeEventListener('pointermove', onPointerMove);
        resizeObserver?.disconnect();
        themeObserver?.disconnect();

        if (activeCache) {
          activeCache.onLost = undefined;
          activeCache.onRestored = undefined;
        }

        skinMaterial.dispose();
        hairMaterial.dispose();
        eyebrowMaterial.dispose();
        eyeMaterial.dispose();

        if (loadedRoot) {
          scene.remove(loadedRoot);
          loadedRoot.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              (child as THREE.Mesh).geometry?.dispose();
            }
          });
        }
        scene.clear();

        if (renderer) {
          renderer.renderLists.dispose();
          if (contextLost || activeCache?.gl.isContextLost()) {
            renderer.dispose();
            if (sharedWebGLCache === activeCache) {
              sharedWebGLCache = null;
            }
          }
          if (renderer.domElement.parentNode === host) {
            host.removeChild(renderer.domElement);
          }
        }

        if (softCanvas && softCanvas.parentNode === host) {
          host.removeChild(softCanvas);
        }
        softRasterizer?.dispose();
        softSceneData = null;
      };
    }

    void initThree();

    return () => {
      cancelled = true;
      cleanupViewer?.();
    };
  }, [shouldLoad]);

  return (
    <div
      ref={triggerRef}
      className="relative w-full h-[calc(100svh+2200px)] md:h-[calc(100svh+3100px)] motion-reduce:h-auto bg-[var(--background)]"
    >
      <section
        ref={stageRef}
        aria-label="Interactive 3D anatomical tour"
        className="sticky top-0 motion-reduce:relative w-full h-[100svh] min-h-[560px] bg-[var(--background)] overflow-hidden"
      >
        {/* Full-Stage Three.js Mount */}
        <div
          ref={canvasHostRef}
          className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
        />

        {/* Desktop Architectural Leader Lines */}
        <svg
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute inset-0 w-full h-full z-10"
        >
          <line
            ref={noseLineRef}
            stroke="var(--teal-decor)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            style={{ opacity: 0 }}
          />
          <line
            ref={lipLineRef}
            stroke="var(--teal-decor)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            style={{ opacity: 0 }}
          />
          <line
            ref={eyeLineRef}
            stroke="var(--teal-decor)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            style={{ opacity: 0 }}
          />
        </svg>

        {/* 3D Anchor Dot: Nose Tip */}
        <div
          ref={noseDotRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 w-6 h-6 rounded-full border-2 border-[var(--teal-decor)] bg-[var(--surface)]/30 backdrop-blur-[2px] flex items-center justify-center"
          style={{ opacity: 0 }}
        >
          <span className="w-2 h-2 rounded-full bg-[var(--brand-green)]" />
        </div>

        {/* Floating Callout Card: Rhinoplasty (Nose) */}
        <div
          ref={noseCardRef}
          className="absolute z-30 md:w-[288px] rounded-card bg-[var(--surface)]/92 dark:bg-[#151D1B]/92 backdrop-blur-md border border-black/10 dark:border-white/15 p-4 sm:p-5 shadow-level-2"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <span className="text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)] block">
            Nose · 3D Target
          </span>
          <h3 className="mt-1 font-headline text-xl sm:text-2xl font-normal text-[var(--text)] leading-tight">
            Rhinoplasty
          </h3>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] leading-snug">
            Dorsal bridge contour, nasal tip projection &amp; alar balance.
          </p>
          <Link
            href={routes.simulateProcedure('rhinoplasty')}
            className="mt-2.5 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--action-link)] hover:underline underline-offset-4"
          >
            <span>Try Rhinoplasty</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 3D Anchor Dot: Upper Lip / Philtrum */}
        <div
          ref={lipDotRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 w-6 h-6 rounded-full border-2 border-[var(--teal-decor)] bg-[var(--surface)]/30 backdrop-blur-[2px] flex items-center justify-center"
          style={{ opacity: 0 }}
        >
          <span className="w-2 h-2 rounded-full bg-[var(--brand-green)]" />
        </div>

        {/* Floating Callout Card: Lip Lift (Lips) */}
        <div
          ref={lipCardRef}
          className="absolute z-30 md:w-[288px] rounded-card bg-[var(--surface)]/92 dark:bg-[#151D1B]/92 backdrop-blur-md border border-black/10 dark:border-white/15 p-4 sm:p-5 shadow-level-2"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <span className="text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)] block">
            Lips · 3D Target
          </span>
          <h3 className="mt-1 font-headline text-xl sm:text-2xl font-normal text-[var(--text)] leading-tight">
            Lip Lift
          </h3>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] leading-snug">
            Philtrum proportion, Cupid&apos;s bow lift &amp; upper vermilion show.
          </p>
          <Link
            href={routes.simulateProcedure('lip-lift')}
            className="mt-2.5 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--action-link)] hover:underline underline-offset-4"
          >
            <span>Try Lip Lift</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* 3D Anchor Dot: Eye & Upper Eyelid */}
        <div
          ref={eyeDotRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 w-6 h-6 rounded-full border-2 border-[var(--teal-decor)] bg-[var(--surface)]/30 backdrop-blur-[2px] flex items-center justify-center"
          style={{ opacity: 0 }}
        >
          <span className="w-2 h-2 rounded-full bg-[var(--brand-green)]" />
        </div>

        {/* Floating Callout Card: Blepharoplasty (Eye) */}
        <div
          ref={eyeCardRef}
          className="absolute z-30 md:w-[288px] rounded-card bg-[var(--surface)]/92 dark:bg-[#151D1B]/92 backdrop-blur-md border border-black/10 dark:border-white/15 p-4 sm:p-5 shadow-level-2"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <span className="text-[13px] font-bold uppercase tracking-wider text-[var(--brand-green)] block">
            Eye · 3D Target
          </span>
          <h3 className="mt-1 font-headline text-xl sm:text-2xl font-normal text-[var(--text)] leading-tight">
            Blepharoplasty
          </h3>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] leading-snug">
            Upper eyelid crease definition, lid fold &amp; periocular symmetry.
          </p>
          <Link
            href={routes.simulateProcedure('blepharoplasty')}
            className="mt-2.5 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--action-link)] hover:underline underline-offset-4"
          >
            <span>Try Blepharoplasty</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Loading / Fallback Indicator */}
        {!isLoaded && !loadError && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6">
            <div className="w-10 h-10 rounded-full border-2 border-[var(--surface-2)] border-t-[var(--brand-green)] animate-spin" />
            <p className="text-sm font-medium text-[var(--text-muted)]">
              {loadProgress > 0
                ? `Loading 3D model (${loadProgress}%)...`
                : 'Loading 3D model...'}
            </p>
          </div>
        )}

        {loadError && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 text-center">
            <p className="text-sm font-medium text-[var(--text-muted)]">{loadError}</p>
          </div>
        )}
      </section>
    </div>
  );
}
