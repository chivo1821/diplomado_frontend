import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  Compass,
  Eye,
  Pause,
  Play,
  RotateCw,
  X,
} from 'lucide-react';
import { BUILDINGS_3D_GEOJSON } from '../data/servicesData';

interface BuildingBox {
  index: number;
  name: string;
  heightMeters: number;
  floors: number;
  uso: string;
  colorHex: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  baseHeight: number;
}

const VERTEX_SHADER_SOURCE = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  attribute vec3 aColor;
  attribute float aBuildingIndex;

  uniform mat4 uMVP;
  uniform float uHeightScale;

  varying vec3 vNormal;
  varying vec3 vColor;
  varying float vBuildingIndex;
  varying float vPosY;

  void main() {
    vec3 pos = aPosition;
    if (aBuildingIndex >= 0.0 && pos.y > 0.01) {
      pos.y *= uHeightScale;
    }
    vNormal = aNormal;
    vColor = aColor;
    vBuildingIndex = aBuildingIndex;
    vPosY = pos.y;
    gl_Position = uMVP * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  precision mediump float;

  varying vec3 vNormal;
  varying vec3 vColor;
  varying float vBuildingIndex;
  varying float vPosY;

  uniform float uSelectedIndex;
  uniform float uIsGrid;

  void main() {
    if (uIsGrid > 0.5) {
      gl_FragColor = vec4(0.28, 0.37, 0.52, 0.55);
      return;
    }

    vec3 lightDir = normalize(vec3(0.55, 0.85, 0.45));
    float diff = max(dot(normalize(vNormal), lightDir), 0.0);
    float ambient = 0.44;
    float shade = ambient + diff * 0.56;

    vec3 baseColor = vColor;
    if (vBuildingIndex >= 0.0) {
      baseColor = mix(baseColor * 0.82, baseColor * 1.18, clamp(vPosY / 4.2, 0.0, 1.0));
      if (abs(vBuildingIndex - uSelectedIndex) < 0.5) {
        baseColor = mix(baseColor, vec3(0.98, 0.82, 0.25), 0.48);
        shade = max(shade, 0.88);
      }
    }

    gl_FragColor = vec4(baseColor * shade, 1.0);
  }
`;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [0.25, 0.52, 0.96];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Shader compilation failed';
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vsSource: string,
  fsSource: string,
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const program = gl.createProgram();
  if (!program) throw new Error('Unable to create WebGL program');
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || 'Program link failed';
    gl.deleteProgram(program);
    throw new Error(info);
  }
  return program;
}

// Column-major 4x4 matrix utilities
function mat4Perspective(
  fovyRad: number,
  aspect: number,
  near: number,
  far: number,
): Float32Array {
  const f = 1.0 / Math.tan(fovyRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4LookAt(
  eye: [number, number, number],
  target: [number, number, number],
  up: [number, number, number],
): Float32Array {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len;
  zy /= len;
  zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len;
  xy /= len;
  xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  return new Float32Array([
    xx,
    yx,
    zx,
    0,
    xy,
    yy,
    zy,
    0,
    xz,
    yz,
    zz,
    0,
    -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
    -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
    -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
    1,
  ]);
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function mat4Invert(m: Float32Array): Float32Array | null {
  const inv = new Float32Array(16);
  inv[0] =
    m[5] * m[10] * m[15] -
    m[5] * m[11] * m[14] -
    m[9] * m[6] * m[15] +
    m[9] * m[7] * m[14] +
    m[13] * m[6] * m[11] -
    m[13] * m[7] * m[10];
  inv[4] =
    -m[4] * m[10] * m[15] +
    m[4] * m[11] * m[14] +
    m[8] * m[6] * m[15] -
    m[8] * m[7] * m[14] -
    m[12] * m[6] * m[11] +
    m[12] * m[7] * m[10];
  inv[8] =
    m[4] * m[9] * m[15] -
    m[4] * m[11] * m[13] -
    m[8] * m[5] * m[15] +
    m[8] * m[7] * m[13] +
    m[12] * m[5] * m[11] -
    m[12] * m[7] * m[9];
  inv[12] =
    -m[4] * m[9] * m[14] +
    m[4] * m[10] * m[13] +
    m[8] * m[5] * m[14] -
    m[8] * m[6] * m[13] -
    m[12] * m[5] * m[10] +
    m[12] * m[6] * m[9];

  inv[1] =
    -m[1] * m[10] * m[15] +
    m[1] * m[11] * m[14] +
    m[9] * m[2] * m[15] -
    m[9] * m[3] * m[14] -
    m[13] * m[2] * m[11] +
    m[13] * m[3] * m[10];
  inv[5] =
    m[0] * m[10] * m[15] -
    m[0] * m[11] * m[14] -
    m[8] * m[2] * m[15] +
    m[8] * m[3] * m[14] +
    m[12] * m[2] * m[11] -
    m[12] * m[3] * m[10];
  inv[9] =
    -m[0] * m[9] * m[15] +
    m[0] * m[11] * m[13] +
    m[8] * m[1] * m[15] -
    m[8] * m[3] * m[13] -
    m[12] * m[1] * m[11] +
    m[12] * m[3] * m[9];
  inv[13] =
    m[0] * m[9] * m[14] -
    m[0] * m[10] * m[13] -
    m[8] * m[1] * m[14] +
    m[8] * m[2] * m[13] +
    m[12] * m[1] * m[10] -
    m[12] * m[2] * m[9];

  inv[2] =
    m[1] * m[6] * m[15] -
    m[1] * m[7] * m[14] -
    m[5] * m[2] * m[15] +
    m[5] * m[3] * m[14] +
    m[13] * m[2] * m[7] -
    m[13] * m[3] * m[6];
  inv[6] =
    -m[0] * m[6] * m[15] +
    m[0] * m[7] * m[14] +
    m[4] * m[2] * m[15] -
    m[4] * m[3] * m[14] -
    m[12] * m[2] * m[7] +
    m[12] * m[3] * m[6];
  inv[10] =
    m[0] * m[5] * m[15] -
    m[0] * m[7] * m[13] -
    m[4] * m[1] * m[15] +
    m[4] * m[3] * m[13] +
    m[12] * m[1] * m[7] -
    m[12] * m[3] * m[5];
  inv[14] =
    -m[0] * m[5] * m[14] +
    m[0] * m[6] * m[13] +
    m[4] * m[1] * m[14] -
    m[4] * m[2] * m[13] -
    m[12] * m[1] * m[6] +
    m[12] * m[2] * m[5];

  inv[3] =
    -m[1] * m[6] * m[11] +
    m[1] * m[7] * m[10] +
    m[5] * m[2] * m[11] -
    m[5] * m[3] * m[10] -
    m[9] * m[2] * m[7] +
    m[9] * m[3] * m[6];
  inv[7] =
    m[0] * m[6] * m[11] -
    m[0] * m[7] * m[10] -
    m[4] * m[2] * m[11] +
    m[4] * m[3] * m[10] +
    m[8] * m[2] * m[7] -
    m[8] * m[3] * m[6];
  inv[11] =
    -m[0] * m[5] * m[11] +
    m[0] * m[7] * m[9] +
    m[4] * m[1] * m[11] -
    m[4] * m[3] * m[9] -
    m[8] * m[1] * m[7] +
    m[8] * m[3] * m[5];
  inv[15] =
    m[0] * m[5] * m[10] -
    m[0] * m[6] * m[9] -
    m[4] * m[1] * m[10] +
    m[4] * m[2] * m[9] +
    m[8] * m[1] * m[6] -
    m[8] * m[2] * m[5];

  const det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
  if (Math.abs(det) < 1e-8) return null;
  const invDet = 1.0 / det;
  for (let i = 0; i < 16; i++) inv[i] *= invDet;
  return inv;
}

function unprojectPoint(
  invMVP: Float32Array,
  ndcX: number,
  ndcY: number,
  ndcZ: number,
): [number, number, number] {
  const x =
    invMVP[0] * ndcX + invMVP[4] * ndcY + invMVP[8] * ndcZ + invMVP[12];
  const y =
    invMVP[1] * ndcX + invMVP[5] * ndcY + invMVP[9] * ndcZ + invMVP[13];
  const z =
    invMVP[2] * ndcX + invMVP[6] * ndcY + invMVP[10] * ndcZ + invMVP[14];
  const w =
    invMVP[3] * ndcX + invMVP[7] * ndcY + invMVP[11] * ndcZ + invMVP[15];
  const invW = Math.abs(w) > 1e-7 ? 1 / w : 1;
  return [x * invW, y * invW, z * invW];
}

function intersectRayBox(
  origin: [number, number, number],
  dir: [number, number, number],
  box: BuildingBox,
  heightScale: number,
): number | null {
  const boundsMin: [number, number, number] = [box.minX, 0, box.minZ];
  const boundsMax: [number, number, number] = [
    box.maxX,
    box.baseHeight * heightScale,
    box.maxZ,
  ];

  let tmin = -Infinity;
  let tmax = Infinity;

  for (let axis = 0; axis < 3; axis++) {
    const o = origin[axis];
    const d = dir[axis];
    const bMin = boundsMin[axis];
    const bMax = boundsMax[axis];
    if (Math.abs(d) < 1e-7) {
      if (o < bMin || o > bMax) return null;
    } else {
      let t1 = (bMin - o) / d;
      let t2 = (bMax - o) / d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }

  return tmax >= Math.max(tmin, 0) ? Math.max(tmin, 0) : null;
}

function pushQuad(
  out: number[],
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
  normal: [number, number, number],
  color: [number, number, number],
  buildingIndex: number,
) {
  const verts = [p0, p1, p2, p0, p2, p3];
  for (const v of verts) {
    out.push(
      v[0],
      v[1],
      v[2],
      normal[0],
      normal[1],
      normal[2],
      color[0],
      color[1],
      color[2],
      buildingIndex,
    );
  }
}

function buildSceneGeometry() {
  const centerLng = -99.1685;
  const centerLat = 19.4268;
  const scale = 650;

  const buildings: BuildingBox[] = [];
  const meshVerts: number[] = [];

  // Ground plane
  pushQuad(
    meshVerts,
    [-9.5, 0, -7],
    [9.5, 0, -7],
    [9.5, 0, 7],
    [-9.5, 0, 7],
    [0, 1, 0],
    [0.075, 0.105, 0.17],
    -1,
  );

  // Paseo de la Reforma avenue band
  pushQuad(
    meshVerts,
    [-7.5, 0.006, 2.3],
    [7.0, 0.006, -2.5],
    [7.2, 0.006, -1.75],
    [-7.3, 0.006, 3.05],
    [0, 1, 0],
    [0.145, 0.21, 0.33],
    -1,
  );

  BUILDINGS_3D_GEOJSON.features.forEach((feat, index) => {
    const ring = feat.geometry.coordinates[0];
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    for (const [lng, lat] of ring) {
      const x = (lng - centerLng) * scale;
      const z = -(lat - centerLat) * scale;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    }

    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;
    const halfW = Math.max(0.24, (maxX - minX) / 2);
    const halfD = Math.max(0.24, (maxZ - minZ) / 2);
    minX = cx - halfW;
    maxX = cx + halfW;
    minZ = cz - halfD;
    maxZ = cz + halfD;

    const baseHeight = Math.max(0.45, (feat.properties.height / 246) * 3.4);
    const rgb = hexToRgb(feat.properties.color);

    buildings.push({
      index,
      name: feat.properties.name,
      heightMeters: feat.properties.height,
      floors: feat.properties.floors,
      uso: feat.properties.uso,
      colorHex: feat.properties.color,
      minX,
      maxX,
      minZ,
      maxZ,
      baseHeight,
    });

    // Top face (+Y)
    pushQuad(
      meshVerts,
      [minX, baseHeight, maxZ],
      [maxX, baseHeight, maxZ],
      [maxX, baseHeight, minZ],
      [minX, baseHeight, minZ],
      [0, 1, 0],
      rgb,
      index,
    );
    // Front (+Z)
    pushQuad(
      meshVerts,
      [minX, 0, maxZ],
      [maxX, 0, maxZ],
      [maxX, baseHeight, maxZ],
      [minX, baseHeight, maxZ],
      [0, 0, 1],
      rgb,
      index,
    );
    // Back (-Z)
    pushQuad(
      meshVerts,
      [maxX, 0, minZ],
      [minX, 0, minZ],
      [minX, baseHeight, minZ],
      [maxX, baseHeight, minZ],
      [0, 0, -1],
      rgb,
      index,
    );
    // Right (+X)
    pushQuad(
      meshVerts,
      [maxX, 0, maxZ],
      [maxX, 0, minZ],
      [maxX, baseHeight, minZ],
      [maxX, baseHeight, maxZ],
      [1, 0, 0],
      rgb,
      index,
    );
    // Left (-X)
    pushQuad(
      meshVerts,
      [minX, 0, minZ],
      [minX, 0, maxZ],
      [minX, baseHeight, maxZ],
      [minX, baseHeight, minZ],
      [-1, 0, 0],
      rgb,
      index,
    );
  });

  // Reference urban grid lines (gl.LINES)
  const gridVerts: number[] = [];
  const pushGridPoint = (x: number, y: number, z: number) => {
    gridVerts.push(x, y, z, 0, 1, 0, 0.3, 0.4, 0.55, -1);
  };
  for (let x = -9; x <= 9; x += 1) {
    pushGridPoint(x, 0.012, -6.5);
    pushGridPoint(x, 0.012, 6.5);
  }
  for (let z = -6; z <= 6; z += 1) {
    pushGridPoint(-9, 0.012, z);
    pushGridPoint(9, 0.012, z);
  }

  return {
    buildings,
    meshData: new Float32Array(meshVerts),
    meshVertexCount: meshVerts.length / 10,
    gridData: new Float32Array(gridVerts),
    gridVertexCount: gridVerts.length / 10,
  };
}

export function WebGL3DScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [heightScale, setHeightScale] = useState<1 | 1.5>(1);
  const [viewMode, setViewMode] = useState<'3d' | 'top'>('3d');
  const [autoRotate, setAutoRotate] = useState(true);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingBox | null>(
    null,
  );
  const [webglError, setWebglError] = useState<string | null>(null);

  const scene = useMemo(() => buildSceneGeometry(), []);

  // Mutable animation & interaction state read inside requestAnimationFrame
  const cameraRef = useRef({
    yaw: -0.58,
    pitch: 0.64,
    distance: 10.6,
    targetYaw: -0.58,
    targetPitch: 0.64,
    targetDistance: 10.6,
    heightScale: 1,
    targetHeightScale: 1,
    autoRotate: true,
    selectedIndex: -1,
    lastMVP: new Float32Array(16),
  });

  useEffect(() => {
    cameraRef.current.targetHeightScale = heightScale;
  }, [heightScale]);

  useEffect(() => {
    cameraRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    cameraRef.current.selectedIndex = selectedBuilding
      ? selectedBuilding.index
      : -1;
  }, [selectedBuilding]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext('webgl', { antialias: true }) as
        | WebGLRenderingContext
        | null) ||
      (canvas.getContext('experimental-webgl', { antialias: true }) as
        | WebGLRenderingContext
        | null);

    if (!gl) {
      setWebglError(
        'Tu navegador o entorno actual no tiene aceleración WebGL disponible para renderizar la escena 3D.',
      );
      return;
    }

    let program: WebGLProgram | null = null;
    let meshBuffer: WebGLBuffer | null = null;
    let gridBuffer: WebGLBuffer | null = null;
    let rafId = 0;

    try {
      program = createProgram(gl, VERTEX_SHADER_SOURCE, FRAGMENT_SHADER_SOURCE);
      gl.useProgram(program);

      meshBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, meshBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, scene.meshData, gl.STATIC_DRAW);

      gridBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, scene.gridData, gl.STATIC_DRAW);

      const aPosition = gl.getAttribLocation(program, 'aPosition');
      const aNormal = gl.getAttribLocation(program, 'aNormal');
      const aColor = gl.getAttribLocation(program, 'aColor');
      const aBuildingIndex = gl.getAttribLocation(program, 'aBuildingIndex');

      const uMVP = gl.getUniformLocation(program, 'uMVP');
      const uHeightScale = gl.getUniformLocation(program, 'uHeightScale');
      const uSelectedIndex = gl.getUniformLocation(program, 'uSelectedIndex');
      const uIsGrid = gl.getUniformLocation(program, 'uIsGrid');

      const STRIDE = 10 * 4;
      const bindAttributes = (buf: WebGLBuffer) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(aPosition);
        gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, STRIDE, 0);
        gl.enableVertexAttribArray(aNormal);
        gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, STRIDE, 3 * 4);
        gl.enableVertexAttribArray(aColor);
        gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, STRIDE, 6 * 4);
        gl.enableVertexAttribArray(aBuildingIndex);
        gl.vertexAttribPointer(aBuildingIndex, 1, gl.FLOAT, false, STRIDE, 9 * 4);
      };

      const syncCanvasSize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
        const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        gl.viewport(0, 0, canvas.width, canvas.height);
      };

      syncCanvasSize();
      const ro = new ResizeObserver(syncCanvasSize);
      ro.observe(canvas);
      const resizeTimer = window.setTimeout(syncCanvasSize, 260);

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0.055, 0.082, 0.145, 1.0);

      let lastTime = performance.now();

      const render = (now: number) => {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        const cam = cameraRef.current;
        if (cam.autoRotate) {
          cam.targetYaw += dt * 0.22;
        }

        const lerp = 1 - Math.exp(-dt * 10);
        cam.yaw += (cam.targetYaw - cam.yaw) * lerp;
        cam.pitch += (cam.targetPitch - cam.pitch) * lerp;
        cam.distance += (cam.targetDistance - cam.distance) * lerp;
        cam.heightScale += (cam.targetHeightScale - cam.heightScale) * lerp;

        syncCanvasSize();

        const aspect = canvas.width / Math.max(1, canvas.height);
        const proj = mat4Perspective((45 * Math.PI) / 180, aspect, 0.2, 80);

        const eye: [number, number, number] = [
          cam.distance * Math.cos(cam.pitch) * Math.sin(cam.yaw),
          cam.distance * Math.sin(cam.pitch),
          cam.distance * Math.cos(cam.pitch) * Math.cos(cam.yaw),
        ];
        const view = mat4LookAt(eye, [0, 0.7, 0], [0, 1, 0]);
        const mvp = mat4Multiply(proj, view);
        cam.lastMVP = mvp;

        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(program);
        gl.uniformMatrix4fv(uMVP, false, mvp);
        gl.uniform1f(uHeightScale, cam.heightScale);
        gl.uniform1f(uSelectedIndex, cam.selectedIndex);

        if (meshBuffer) {
          gl.uniform1f(uIsGrid, 0.0);
          bindAttributes(meshBuffer);
          gl.drawArrays(gl.TRIANGLES, 0, scene.meshVertexCount);
        }

        if (gridBuffer) {
          gl.uniform1f(uIsGrid, 1.0);
          bindAttributes(gridBuffer);
          gl.drawArrays(gl.LINES, 0, scene.gridVertexCount);
        }

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);

      return () => {
        window.clearTimeout(resizeTimer);
        ro.disconnect();
        window.cancelAnimationFrame(rafId);
        if (meshBuffer) gl.deleteBuffer(meshBuffer);
        if (gridBuffer) gl.deleteBuffer(gridBuffer);
        if (program) gl.deleteProgram(program);
      };
    } catch {
      setWebglError(
        'No fue posible compilar los shaders o inicializar la escena WebGL.',
      );
      return undefined;
    }
  }, [scene]);

  // Pointer orbit & ray-box click picking
  const dragStateRef = useRef({
    dragging: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    movedPx: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      movedPx: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag.dragging) return;
    const dx = e.clientX - drag.lastX;
    const dy = e.clientY - drag.lastY;
    drag.movedPx += Math.hypot(dx, dy);
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;

    if (drag.movedPx > 4) {
      setAutoRotate(false);
    }

    const cam = cameraRef.current;
    cam.targetYaw -= dx * 0.008;
    cam.targetPitch = Math.max(
      0.24,
      Math.min(1.5, cam.targetPitch + dy * 0.007),
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag.dragging) return;
    drag.dragging = false;

    if (drag.movedPx < 6) {
      const rect = e.currentTarget.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = 1 - ((e.clientY - rect.top) / rect.height) * 2;
      const invMVP = mat4Invert(cameraRef.current.lastMVP);
      if (!invMVP) return;

      const nearPt = unprojectPoint(invMVP, ndcX, ndcY, -1);
      const farPt = unprojectPoint(invMVP, ndcX, ndcY, 1);
      const dirRaw: [number, number, number] = [
        farPt[0] - nearPt[0],
        farPt[1] - nearPt[1],
        farPt[2] - nearPt[2],
      ];
      const len = Math.hypot(dirRaw[0], dirRaw[1], dirRaw[2]) || 1;
      const dir: [number, number, number] = [
        dirRaw[0] / len,
        dirRaw[1] / len,
        dirRaw[2] / len,
      ];

      let closestDist = Infinity;
      let hitBox: BuildingBox | null = null;
      const currentScale = cameraRef.current.heightScale;

      for (const box of scene.buildings) {
        const dist = intersectRayBox(nearPt, dir, box, currentScale);
        if (dist !== null && dist < closestDist) {
          closestDist = dist;
          hitBox = box;
        }
      }

      setSelectedBuilding(hitBox);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const cam = cameraRef.current;
    cam.targetDistance = Math.max(
      5.5,
      Math.min(17.5, cam.targetDistance + e.deltaY * 0.008),
    );
  };

  const setCameraMode = (mode: '3d' | 'top') => {
    setViewMode(mode);
    const cam = cameraRef.current;
    if (mode === '3d') {
      cam.targetPitch = 0.64;
      cam.targetYaw = -0.58;
      cam.targetDistance = 10.6;
    } else {
      cam.targetPitch = 1.44;
      cam.targetYaw = 0;
      cam.targetDistance = 12.2;
      setAutoRotate(false);
    }
  };

  const rotateCamera = () => {
    cameraRef.current.targetYaw += Math.PI / 2;
  };

  const toggleHeightScale = () => {
    setHeightScale((prev) => (prev === 1 ? 1.5 : 1));
  };

  if (webglError) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <p className="font-semibold mb-1">Vista WebGL no disponible</p>
        <p className="text-amber-800">{webglError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50 p-2.5 rounded-xl border border-neutral-200">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCameraMode('3d')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
              viewMode === '3d'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Vista 3D
          </button>
          <button
            type="button"
            onClick={() => setCameraMode('top')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
              viewMode === 'top'
                ? 'bg-neutral-900 text-white shadow-xs'
                : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Vista Aérea
          </button>
          <button
            type="button"
            onClick={rotateCamera}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white text-neutral-700 border border-neutral-200 hover:bg-neutral-100 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Rotar 90°
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
              autoRotate
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            {autoRotate ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            Auto-rotar
          </button>
          <button
            type="button"
            onClick={toggleHeightScale}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors ${
              heightScale === 1.5
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Escala {heightScale}x
          </button>
        </div>

        <span className="text-xs text-neutral-500 font-medium">
          18 torres · Clic en edificio para seleccionar
        </span>
      </div>

      <div className="relative isolate z-0 overflow-hidden rounded-xl border border-neutral-200 bg-slate-950">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          className="block w-full h-[320px] sm:h-[360px] cursor-grab active:cursor-grabbing touch-none"
        />

        <div className="pointer-events-none absolute top-3 right-3 rounded-lg bg-slate-900/80 backdrop-blur-sm border border-slate-700/80 px-2.5 py-1 text-[11px] font-semibold text-slate-200">
          WebGL 1.0 API · GLSL
        </div>

        {selectedBuilding ? (
          <div className="absolute bottom-3 left-3 max-w-xs rounded-xl bg-white/95 backdrop-blur-sm border border-neutral-200 p-3 shadow-md">
            <div className="flex items-start justify-between gap-3 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wide text-blue-600">
                Modelo WebGL Nativo
              </span>
              <button
                type="button"
                onClick={() => setSelectedBuilding(null)}
                aria-label="Cerrar ficha de edificio"
                className="text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-xs font-bold text-neutral-900 mb-1.5">
              {selectedBuilding.name}
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] text-neutral-600 pt-1.5 border-t border-neutral-100">
              <div>
                <span className="block text-neutral-400">Altura</span>
                <strong className="text-neutral-900">
                  {selectedBuilding.heightMeters} m
                </strong>
              </div>
              <div>
                <span className="block text-neutral-400">Niveles</span>
                <strong className="text-neutral-900">
                  {selectedBuilding.floors}
                </strong>
              </div>
              <div>
                <span className="block text-neutral-400">Uso</span>
                <strong className="text-neutral-900">
                  {selectedBuilding.uso}
                </strong>
              </div>
            </div>
          </div>
        ) : (
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-900/80 backdrop-blur-sm border border-slate-700/80 px-3 py-1.5 text-[11px] text-slate-300">
            Arrastra para orbitar · Rueda para zoom · Clic en una torre para inspeccionar
          </div>
        )}
      </div>
    </div>
  );
}
