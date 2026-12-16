// Builds the three low-poly Blockbench-style assets in public/models as
// vertex-coloured glTF 2.0 binaries. Run with `node scripts/build-models.mjs`.
//
// The meshes are assembled from flat-shaded primitives (boxes, prisms,
// cylinders) so the silhouette stays blocky while the proportions and palette
// are deliberate. No textures, no external tooling — just a small writer.

import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "models");
const TAU = Math.PI * 2;

/* ── colour ───────────────────────────────────────────────────────── */

const srgbToLinear = (c) =>
  c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

function hex(value) {
  const n = parseInt(value.replace("#", ""), 16);
  return [
    srgbToLinear(((n >> 16) & 255) / 255),
    srgbToLinear(((n >> 8) & 255) / 255),
    srgbToLinear((n & 255) / 255),
  ];
}

/* ── vector math ──────────────────────────────────────────────────── */

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

class Mesh {
  constructor() {
    this.pos = [];
    this.nrm = [];
    this.col = [];
  }

  tri(a, b, c, color, ref) {
    let n = cross(sub(b, a), sub(c, a));
    if (ref && dot(n, ref) < 0) {
      [b, c] = [c, b];
      n = cross(sub(b, a), sub(c, a));
    }
    const u = norm(n);
    for (const v of [a, b, c]) {
      this.pos.push(v[0], v[1], v[2]);
      this.nrm.push(u[0], u[1], u[2]);
      this.col.push(color[0], color[1], color[2]);
    }
  }

  quad(a, b, c, d, color, ref) {
    this.tri(a, b, c, color, ref);
    this.tri(a, c, d, color, ref);
  }

  /** Axis-aligned box centred at (cx,cy,cz). */
  box(cx, cy, cz, sx, sy, sz, color) {
    const x0 = cx - sx / 2;
    const x1 = cx + sx / 2;
    const y0 = cy - sy / 2;
    const y1 = cy + sy / 2;
    const z0 = cz - sz / 2;
    const z1 = cz + sz / 2;
    const X = [1, 0, 0];
    const NX = [-1, 0, 0];
    const Y = [0, 1, 0];
    const NY = [0, -1, 0];
    const Z = [0, 0, 1];
    const NZ = [0, 0, -1];

    this.quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], color, X);
    this.quad([x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0], color, NX);
    this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], color, Y);
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color, NY);
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color, Z);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color, NZ);
  }

  /** Cylinder along +Y, optionally tapered (rTop). */
  cylinder(cx, cy, cz, r, h, seg, color, rTop = r) {
    const y0 = cy - h / 2;
    const y1 = cy + h / 2;
    const ring = (rad, y) =>
      Array.from({ length: seg }, (_, i) => {
        const a = (i / seg) * TAU;
        return [cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad];
      });
    const bottom = ring(r, y0);
    const top = ring(rTop, y1);
    for (let i = 0; i < seg; i += 1) {
      const j = (i + 1) % seg;
      const mid = norm([
        (bottom[i][0] + bottom[j][0]) / 2 - cx,
        0,
        (bottom[i][2] + bottom[j][2]) / 2 - cz,
      ]);
      this.quad(bottom[i], top[i], top[j], bottom[j], color, mid);
    }
    const cTop = [cx, y1, cz];
    const cBot = [cx, y0, cz];
    for (let i = 0; i < seg; i += 1) {
      const j = (i + 1) % seg;
      this.tri(cTop, top[i], top[j], color, [0, 1, 0]);
      this.tri(cBot, bottom[j], bottom[i], color, [0, -1, 0]);
    }
  }

  /** Flat prism between a bottom and top polygon (CCW from above). */
  prism(poly, y0, y1, color, topColor = color) {
    const n = poly.length;
    const centroid = poly.reduce(
      (acc, p) => [acc[0] + p[0] / n, acc[1] + p[1] / n],
      [0, 0],
    );
    const lower = poly.map((p) => [p[0], y0, p[1]]);
    const upper = poly.map((p) => [p[0], y1, p[1]]);

    // top & bottom caps (fan)
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n;
      this.tri(upper[i], upper[j], [centroid[0], y1, centroid[1]], topColor, [0, 1, 0]);
      this.tri(lower[i], lower[j], [centroid[0], y0, centroid[1]], color, [0, -1, 0]);
    }
    // sides
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n;
      const out = norm([
        (poly[i][0] + poly[j][0]) / 2 - centroid[0],
        0,
        (poly[i][1] + poly[j][1]) / 2 - centroid[1],
      ]);
      this.quad(lower[i], lower[j], upper[j], upper[i], color, out);
    }
  }
}

/* ── palette ──────────────────────────────────────────────────────── */

const C = {
  blade: hex("#dff4ff"),
  bladeHi: hex("#f4fcff"),
  bladeEdge: hex("#8cc7e6"),
  steelDark: hex("#4a8bb0"),
  guard: hex("#2c5f7c"),
  guardEdge: hex("#3d7c9c"),
  grip: hex("#123140"),
  gripWrap: hex("#1d4a5f"),
  gem: hex("#57e9ff"),
  gemCore: hex("#e9ffff"),

  metal: hex("#9fc3d6"),
  metalDark: hex("#5d879e"),
  metalEdge: hex("#c7e2ee"),
  rune: hex("#67ecff"),
  haft: hex("#17323c"),
  haftWrap: hex("#255060"),
  cap: hex("#2c5f7c"),

  cheese: hex("#e9b64b"),
  cheeseHi: hex("#f6cf72"),
  crust: hex("#b9743a"),
  crustHi: hex("#d99b55"),
  dough: hex("#d9a967"),
  pep: hex("#b23a2b"),
  pepDark: hex("#8f2c20"),
  basil: hex("#4f8f52"),

  seaMetal: hex("#cdeee8"),
  seaSteel: hex("#8cc9c2"),
  seaGold: hex("#e4d3a0"),
  seaHaft: hex("#123a3c"),
  seaWrap: hex("#1f5a58"),
  seaGem: hex("#5ff0d8"),

  gunHi: hex("#d7e2e8"),
  gunMetal: hex("#93a7b2"),
  gunMid: hex("#63798a"),
  gunDark: hex("#2c3a44"),
  gunGrip: hex("#1b262d"),
};

/* ── Sword ────────────────────────────────────────────────────────── */

function buildSword() {
  const m = new Mesh();
  const y = (a, b) => (a + b) / 2; // vertical centre helper
  // Blade: steady core with a raised central fuller, tapering to a point.
  m.box(0, y(3.9, 7.5), 0, 0.5, 7.5 - 3.9, 0.14, C.blade);
  m.box(0, y(3.9, 7.5), 0, 0.16, 7.5 - 3.9, 0.22, C.bladeHi);
  // edge bevels
  m.box(-0.29, y(3.9, 7.4), 0, 0.06, 7.4 - 3.9, 0.1, C.bladeEdge);
  m.box(0.29, y(3.9, 7.4), 0, 0.06, 7.4 - 3.9, 0.1, C.bladeEdge);
  // tip steps
  m.box(0, y(7.5, 8.0), 0, 0.4, 0.5, 0.13, C.blade);
  m.box(0, y(8.0, 8.45), 0, 0.28, 0.45, 0.12, C.blade);
  m.box(0, y(8.45, 8.8), 0, 0.16, 0.35, 0.11, C.blade);
  m.box(0, y(8.8, 9.05), 0, 0.08, 0.25, 0.1, C.bladeHi);

  // Crossguard with lifted end caps.
  m.box(0, 3.78, 0, 1.55, 0.24, 0.3, C.guard);
  m.box(0, 3.78, 0, 0.55, 0.3, 0.36, C.guardEdge);
  m.box(-0.78, 3.78, 0, 0.2, 0.34, 0.32, C.guardEdge);
  m.box(0.78, 3.78, 0, 0.2, 0.34, 0.32, C.guardEdge);

  // Grip with wrap bands and a gem pommel.
  m.box(0, y(2.55, 3.62), 0, 0.28, 3.62 - 2.55, 0.26, C.grip);
  for (const gy of [2.78, 3.02, 3.26, 3.5]) {
    m.box(0, gy, 0, 0.32, 0.08, 0.3, C.gripWrap);
  }
  m.box(0, y(2.2, 2.5), 0, 0.4, 0.3, 0.36, C.guard);
  m.cylinder(0, 2.02, 0, 0.19, 0.16, 4, C.gem, 0.12);
  m.box(0, 1.9, 0, 0.12, 0.1, 0.12, C.gemCore);
  return m;
}

/* ── Mjolnir ──────────────────────────────────────────────────────── */

function buildMjolnir() {
  const m = new Mesh();
  // Haft from a wrapped grip up to a collar under the head.
  m.box(0, 4.1, 0, 0.36, 6.4, 0.36, C.haft);
  for (const gy of [1.2, 1.5, 1.8, 2.1, 6.1]) {
    m.box(0, gy, 0, 0.42, 0.14, 0.42, C.haftWrap);
  }
  m.cylinder(0, 7.35, 0, 0.34, 0.4, 8, C.cap);
  m.box(0, 0.9, 0, 0.52, 0.5, 0.52, C.cap); // pommel
  m.cylinder(0, 0.62, 0, 0.2, 0.14, 6, C.rune);

  // Head: heavy block with proud top/bottom bands and side cheeks.
  m.box(0, 7.95, 0, 2.5, 1.5, 1.32, C.metal);
  m.box(0, 8.78, 0, 2.62, 0.26, 1.42, C.metalDark);
  m.box(0, 7.12, 0, 2.62, 0.26, 1.42, C.metalDark);
  m.box(-1.28, 7.95, 0, 0.22, 1.72, 1.46, C.cap);
  m.box(1.28, 7.95, 0, 0.22, 1.72, 1.46, C.cap);
  // Striking faces slightly proud on front/back.
  m.box(0, 7.95, 0.7, 2.3, 1.28, 0.12, C.metalEdge);
  m.box(0, 7.95, -0.7, 2.3, 1.28, 0.12, C.metalEdge);

  // Cyan rune inlay, readable from the front.
  m.box(0, 7.95, 0.78, 0.42, 0.95, 0.06, C.rune);
  m.box(0, 7.95, 0.82, 0.12, 1.2, 0.05, C.gemCore);
  m.box(-0.22, 8.32, 0.78, 0.28, 0.12, 0.05, C.rune);
  m.box(0.22, 7.58, 0.78, 0.28, 0.12, 0.05, C.rune);
  return m;
}

/* ── Pizza ────────────────────────────────────────────────────────── */

function buildPizza() {
  const m = new Mesh();
  // A true wedge: the tip points forward (+Z) and the crust sweeps a real arc at
  // the back, so the silhouette reads as a slice rather than a triangle.
  const tipZ = 1.5;
  const R = 2.45;
  const half = 0.6; // radians, ~34°
  const segs = 12;

  const arc = (t, radius, tip = tipZ) => {
    const a = -half + t * half * 2;
    return [Math.sin(a) * radius, tip - Math.cos(a) * radius];
  };
  const sector = (radius, tip, steps) => {
    const poly = [];
    for (let i = 0; i <= steps; i += 1) poly.push(arc(i / steps, radius, tip));
    poly.push([0, tip]);
    return poly;
  };

  // Dough base, then the cheese layer inset from the cut edges.
  m.prism(sector(R, tipZ, segs), 0, 0.14, C.crust, C.dough);
  m.prism(sector(R - 0.36, tipZ - 0.2, segs), 0.14, 0.22, C.cheese, C.cheeseHi);

  // Raised crust, laid as a smooth band along the arc.
  const band = R - 0.36;
  for (let i = 0; i < segs; i += 1) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const o0 = arc(t0, R);
    const o1 = arc(t1, R);
    const i0 = arc(t0, band);
    const i1 = arc(t1, band);
    const mid = arc((t0 + t1) / 2, 1);
    const out = [mid[0], 0, mid[1] - tipZ];
    m.quad(
      [i0[0], 0.32, i0[1]],
      [o0[0], 0.32, o0[1]],
      [o1[0], 0.32, o1[1]],
      [i1[0], 0.32, i1[1]],
      C.crustHi,
      [0, 1, 0],
    );
    m.quad(
      [o0[0], 0.14, o0[1]],
      [o1[0], 0.14, o1[1]],
      [o1[0], 0.32, o1[1]],
      [o0[0], 0.32, o0[1]],
      C.crust,
      out,
    );
    m.quad(
      [i1[0], 0.14, i1[1]],
      [i0[0], 0.14, i0[1]],
      [i0[0], 0.32, i0[1]],
      [i1[0], 0.32, i1[1]],
      C.crust,
      [-out[0], 0, -out[2]],
    );
  }

  // Pepperoni discs sitting on the cheese.
  for (const [px, pz, pr] of [
    [0.0, 0.5, 0.19],
    [-0.45, 0.0, 0.16],
    [0.45, 0.0, 0.16],
    [0.15, -0.2, 0.15],
    [-0.28, -0.28, 0.14],
  ]) {
    m.cylinder(px, 0.235, pz, pr, 0.05, 8, C.pepDark);
    m.cylinder(px, 0.26, pz, pr * 0.72, 0.05, 8, C.pep);
  }

  // Basil flecks.
  for (const [bx, bz] of [
    [0.3, -0.1],
    [-0.22, -0.3],
    [0.02, -0.05],
  ]) {
    m.box(bx, 0.25, bz, 0.13, 0.05, 0.09, C.basil);
  }
  return m;
}

/* ── Trident ──────────────────────────────────────────────────────── */

function buildTrident() {
  const m = new Mesh();
  // Slim haft with a wrapped grip and a gem pommel.
  m.cylinder(0, 3.7, 0, 0.13, 6.2, 8, C.seaHaft);
  for (const gy of [1.15, 1.45, 1.75, 2.05]) {
    m.cylinder(0, gy, 0, 0.16, 0.15, 8, C.seaWrap);
  }
  m.cylinder(0, 0.62, 0, 0.19, 0.36, 6, C.seaGold, 0.1);
  m.cylinder(0, 0.33, 0, 0.09, 0.2, 6, C.seaGem, 0.02);

  // Collar and the fork's crossbar, with outward spikes at its ends.
  m.cylinder(0, 6.92, 0, 0.2, 0.36, 8, C.seaGold);
  m.box(0, 7.35, 0, 1.4, 0.22, 0.26, C.seaGold);
  m.box(0, 7.35, 0.14, 0.2, 0.14, 0.08, C.seaGem);
  m.cylinder(-0.78, 7.85, 0, 0.09, 0.5, 6, C.seaGold, 0.01);
  m.cylinder(0.78, 7.85, 0, 0.09, 0.5, 6, C.seaGold, 0.01);

  // Three tines, each tapered to a point.
  const tine = (x, top) => {
    m.cylinder(x, (7.4 + top) / 2, 0, 0.1, top - 7.4, 6, C.seaMetal, 0.012);
    m.cylinder(x, 7.6, 0, 0.14, 0.34, 6, C.seaSteel);
  };
  tine(0, 9.75);
  tine(-0.62, 9.4);
  tine(0.62, 9.4);
  return m;
}

/* ── Gun ──────────────────────────────────────────────────────────── */

function buildGun() {
  const m = new Mesh();
  // Slide, top rib and muzzle (barrel axis +Z).
  m.box(0, 1.62, 0.3, 0.52, 0.52, 2.2, C.gunMetal);
  m.box(0, 1.92, 0.3, 0.24, 0.1, 2.1, C.gunHi);
  m.box(0, 1.62, 1.48, 0.3, 0.3, 0.24, C.gunDark);
  m.box(0, 1.98, 1.15, 0.1, 0.12, 0.12, C.gunDark);
  m.box(0, 1.99, -0.55, 0.34, 0.12, 0.14, C.gunDark);

  // Frame, trigger guard and trigger.
  m.box(0, 1.24, 0.05, 0.46, 0.26, 1.5, C.gunMid);
  m.box(0, 0.98, 0.44, 0.14, 0.1, 0.72, C.gunMid);
  m.box(0, 1.13, 0.78, 0.12, 0.3, 0.1, C.gunMid);
  m.box(0, 1.12, 0.52, 0.08, 0.2, 0.07, C.gunDark);

  // Grip raked back as it drops.
  for (const [gy, gz] of [
    [1.02, -0.3],
    [0.72, -0.4],
    [0.44, -0.5],
  ]) {
    m.box(0, gy, gz, 0.44, 0.36, 0.54, C.gunGrip);
  }
  m.box(0, 0.74, -0.62, 0.34, 0.6, 0.06, C.gunDark);

  // Hammer and the sight dot.
  m.box(0, 1.74, -0.82, 0.16, 0.22, 0.16, C.gunDark);
  m.box(0, 2.02, 1.16, 0.05, 0.05, 0.03, C.gem);
  return m;
}

/* ── glTF writer ──────────────────────────────────────────────────── */

function toGLB(mesh, name) {
  const count = mesh.pos.length / 3;
  const positions = Float32Array.from(mesh.pos);
  const normals = Float32Array.from(mesh.nrm);
  const colors = Float32Array.from(mesh.col);

  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < count; i += 1) {
    for (let k = 0; k < 3; k += 1) {
      const v = positions[i * 3 + k];
      if (v < min[k]) min[k] = v;
      if (v > max[k]) max[k] = v;
    }
  }

  const bin = Buffer.concat([
    Buffer.from(positions.buffer, positions.byteOffset, positions.byteLength),
    Buffer.from(normals.buffer, normals.byteOffset, normals.byteLength),
    Buffer.from(colors.buffer, colors.byteOffset, colors.byteLength),
  ]);

  const gltf = {
    asset: { version: "2.0", generator: "lezer90 model builder" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name }],
    meshes: [
      {
        name,
        primitives: [
          {
            attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 },
            material: 0,
            mode: 4,
          },
        ],
      },
    ],
    materials: [
      {
        name,
        doubleSided: false,
        pbrMetallicRoughness: {
          baseColorFactor: [1, 1, 1, 1],
          metallicFactor: 0.08,
          roughnessFactor: 0.5,
        },
      },
    ],
    buffers: [{ byteLength: bin.length }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: positions.byteLength, target: 34962 },
      { buffer: 0, byteOffset: positions.byteLength, byteLength: normals.byteLength, target: 34962 },
      {
        buffer: 0,
        byteOffset: positions.byteLength + normals.byteLength,
        byteLength: colors.byteLength,
        target: 34962,
      },
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count, type: "VEC3", min, max },
      { bufferView: 1, componentType: 5126, count, type: "VEC3" },
      { bufferView: 2, componentType: 5126, count, type: "VEC3" },
    ],
  };

  const jsonText = JSON.stringify(gltf);
  const jsonBuf = Buffer.from(jsonText, "utf8");
  const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
  const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);

  const binPad = (4 - (bin.length % 4)) % 4;
  const binChunk = binPad ? Buffer.concat([bin, Buffer.alloc(binPad, 0)]) : bin;

  const total =
    12 + 8 + jsonChunk.length + 8 + binChunk.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // "glTF"
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(total, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonChunk.length, 0);
  jsonHeader.writeUInt32LE(0x4e4f534a, 4); // "JSON"

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binChunk.length, 0);
  binHeader.writeUInt32LE(0x004e4942, 4); // "BIN"

  return Buffer.concat([header, jsonHeader, jsonChunk, binHeader, binChunk]);
}

/* ── main ─────────────────────────────────────────────────────────── */

await mkdir(OUT, { recursive: true });

const assets = [
  ["Sword.glb", "Sword", buildSword()],
  ["Mjolnir.glb", "Mjolnir", buildMjolnir()],
  ["Pizza.glb", "Pizza", buildPizza()],
  ["Trident.glb", "Trident", buildTrident()],
  ["Pistol.glb", "Pistol", buildGun()],
];

for (const [file, name, mesh] of assets) {
  const glb = toGLB(mesh, name);
  await writeFile(join(OUT, file), glb);
  const verts = mesh.pos.length / 3;
  console.log(`${file.padEnd(12)} ${String(verts).padStart(5)} verts  ${glb.length} bytes`);
}
