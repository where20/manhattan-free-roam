// Builds the 3D models of the Guangzhou landmarks.
//
// The Manhattan landmarks came out of an AI image-to-3D service. These are drawn in code
// instead: each landmark is described by a few shapes (a slab, a taper, a crown, a lattice),
// and the facade is a procedurally painted texture. The models are written to
// public/models/landmarks/raw/<id>.glb, and tools/build-models.mjs turns them into the
// small files the game loads.
//
//   node tools/make-guangzhou-models.mjs
//
// Every model is drawn in a unit box: x and z from -0.5 to 0.5, y from 0 to 1. The game
// stretches the model onto the landmark's own plot, so the proportions here are relative.

import { mkdir, writeFile } from 'node:fs/promises';
import { Document, NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';

// ---------------------------------------------------------------- mesh builder

class Mesh {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.idx = []; }

  vert(p, n, u, v) {
    this.pos.push(p[0], p[1], p[2]);
    this.nor.push(n[0], n[1], n[2]);
    this.uv.push(u, v);
    return this.pos.length / 3 - 1;
  }

  quad(a, b, c, d, n, uvs) {
    const i0 = this.vert(a, n, uvs[0][0], uvs[0][1]);
    const i1 = this.vert(b, n, uvs[1][0], uvs[1][1]);
    const i2 = this.vert(c, n, uvs[2][0], uvs[2][1]);
    const i3 = this.vert(d, n, uvs[3][0], uvs[3][1]);
    this.idx.push(i0, i1, i2, i0, i2, i3);
  }

  tri(a, b, c, n, uvs) {
    const i0 = this.vert(a, n, uvs[0][0], uvs[0][1]);
    const i1 = this.vert(b, n, uvs[1][0], uvs[1][1]);
    const i2 = this.vert(c, n, uvs[2][0], uvs[2][1]);
    this.idx.push(i0, i1, i2);
  }

  // A box: x and z centred on (cx, cz), from cy to cy + h.
  box(cx, cy, cz, w, h, d, rotY = 0, uvOrigin = [0, 0]) {
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const put = (x, y, z) => [cx + x * c + z * s, y, cz - x * s + z * c];
    const hx = w / 2, hz = d / 2;
    const P = [
      put(-hx, 0, -hz), put(hx, 0, -hz), put(hx, 0, hz), put(-hx, 0, hz),
      put(-hx, h, -hz), put(hx, h, -hz), put(hx, h, hz), put(-hx, h, hz),
    ];
    const N = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
    const uv = (u, v) => [u + uvOrigin[0], v + uvOrigin[1]];
    // four sides, u along the wall and v up
    for (let i = 0; i < 4; i++) {
      const a = P[i], b = P[(i + 1) % 4], c2 = P[4 + (i + 1) % 4], d2 = P[4 + i];
      const n = [N[i][0] * c + N[i][2] * s, N[i][1], -N[i][0] * s + N[i][2] * c];
      const len = i % 2 === 0 ? w : d;
      this.quad(a, b, c2, d2, n, [uv(0, 0), uv(len, 0), uv(len, h), uv(0, h)]);
    }
    // the top
    const n = [0, 1, 0];
    this.quad(P[4], P[5], P[6], P[7], n, [uv(0, 0), uv(w, 0), uv(w, d), uv(0, d)]);
    return this;
  }

  // A prism: a polygon in the x-z plane, from y0 to y1, optionally tapered and turned.
  prism(profile, y0, y1, { cx = 0, cz = 0, scale0 = 1, scale1 = 1, rotY = 0, cap = true, uvOrigin = [0, 0] } = {}) {
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const at = (p, k) => {
      const x = p[0] * k, z = p[1] * k;
      return [cx + x * c + z * s, 0, cz - x * s + z * c];
    };
    const n = profile.length;
    let run = 0;
    for (let i = 0; i < n; i++) {
      const a = profile[i], b = profile[(i + 1) % n];
      const a0 = at(a, scale0), b0 = at(b, scale0);
      const a1 = at(a, scale1), b1 = at(b, scale1);
      const edge = [b[0] - a[0], b[1] - a[1]];
      const len = Math.hypot(edge[0], edge[1]) || 1;
      const nx = edge[1] / len, nz = -edge[0] / len;
      const nn = [nx * c + nz * s, 0, -nx * s + nz * c];
      const u0 = run, u1 = run + len;
      this.quad([a0[0], y0, a0[2]], [b0[0], y0, b0[2]], [b1[0], y1, b1[2]], [a1[0], y1, a1[2]], nn,
        [[u0 + uvOrigin[0], y0 + uvOrigin[1]], [u1 + uvOrigin[0], y0 + uvOrigin[1]], [u1 + uvOrigin[0], y1 + uvOrigin[1]], [u0 + uvOrigin[0], y1 + uvOrigin[1]]]);
      run = u1;
    }
    if (cap) {
      for (let i = 1; i < n - 1; i++) {
        const p0 = at(profile[0], scale1), p1 = at(profile[i], scale1), p2 = at(profile[i + 1], scale1);
        this.tri([p0[0], y1, p0[2]], [p1[0], y1, p1[2]], [p2[0], y1, p2[2]], [0, 1, 0],
          [[p0[0], p0[2]], [p1[0], p1[2]], [p2[0], p2[2]]]);
      }
    }
    return this;
  }

  // A beam between two points, square in section.
  strut(a, b, s, uvOrigin = [0, 0]) {
    const dir = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const len = Math.hypot(...dir) || 1e-6;
    const up = Math.abs(dir[1] / len) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const side = [
      dir[1] * up[2] - dir[2] * up[1],
      dir[2] * up[0] - dir[0] * up[2],
      dir[0] * up[1] - dir[1] * up[0],
    ];
    const sl = Math.hypot(...side) || 1e-6;
    const u = [side[0] / sl, side[1] / sl, side[2] / sl];
    const v = [
      dir[1] * u[2] - dir[2] * u[1],
      dir[2] * u[0] - dir[0] * u[2],
      dir[0] * u[1] - dir[1] * u[0],
    ];
    const corners = (p) => [
      [p[0] + (u[0] + v[0]) * s / 2, p[1] + (u[1] + v[1]) * s / 2, p[2] + (u[2] + v[2]) * s / 2],
      [p[0] + (-u[0] + v[0]) * s / 2, p[1] + (-u[1] + v[1]) * s / 2, p[2] + (-u[2] + v[2]) * s / 2],
      [p[0] + (-u[0] - v[0]) * s / 2, p[1] + (-u[1] - v[1]) * s / 2, p[2] + (-u[2] - v[2]) * s / 2],
      [p[0] + (u[0] - v[0]) * s / 2, p[1] + (u[1] - v[1]) * s / 2, p[2] + (u[2] - v[2]) * s / 2],
    ];
    const A = corners(a), B = corners(b);
    const nrm = (p, q) => {
      const e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const l = Math.hypot(...e) || 1;
      return [e[0] / l, e[1] / l, e[2] / l];
    };
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const n = nrm(A[i], A[j]);
      this.quad(A[i], A[j], B[j], B[i], n,
        [[0 + uvOrigin[0], 0 + uvOrigin[1]], [s + uvOrigin[0], 0 + uvOrigin[1]], [s + uvOrigin[0], len + uvOrigin[1]], [0 + uvOrigin[0], len + uvOrigin[1]]]);
    }
    return this;
  }

  cylinder(cx, cz, r0, r1, y0, y1, segments = 16, { cap = true, uvOrigin = [0, 0] } = {}) {
    const profile = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      profile.push([Math.cos(a), Math.sin(a)]);
    }
    return this.prism(profile, y0, y1, { cx, cz, scale0: r0, scale1: r1, cap, uvOrigin });
  }
}

// ---------------------------------------------------------------- textures

// One tile of facade, repeated over the walls. The tile is one window cell: the game lights
// the dark parts at night, one cell in three or so, so the lit windows land in rows.
function facadeTile(style, seed = 1) {
  const px = 128;
  const buf = Buffer.alloc(px * px * 3);
  const put = (x, y, r, g, b) => {
    const i = (y * px + x) * 3;
    buf[i] = r; buf[i + 1] = g; buf[i + 2] = b;
  };
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const paint = (x0, y0, w, h, r, g, b, noise = 6) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const n = (rnd() - 0.5) * noise;
      put(x % px, y % px, Math.max(0, Math.min(255, r + n)), Math.max(0, Math.min(255, g + n)), Math.max(0, Math.min(255, b + n)));
    }
  };
  if (style === 'glass') {
    // a curtain wall: the pane fills most of the cell, the mullions frame it
    paint(0, 0, px, px, 132, 146, 156);
    paint(10, 8, 108, 112, 48, 62, 72, 8);
    paint(0, 0, 4, px, 108, 120, 128);
  } else if (style === 'stone') {
    paint(0, 0, px, px, 196, 186, 166);
    paint(22, 16, 84, 96, 48, 48, 50, 7);
  } else if (style === 'panel') {
    // a plain concrete skin with a few seams: no windows to light
    paint(0, 0, px, px, 172, 174, 178);
    for (let y = 0; y < px; y += 26) paint(0, y, px, 2, 140, 142, 148);
  } else if (style === 'steel') {
    // the lattice of the tower: warm grey steel
    paint(0, 0, px, px, 138, 126, 118);
    for (let x = 0; x < px; x += 32) paint(x, 0, 8, px, 116, 104, 96);
  } else {
    // 'windows': an office floor, the pane nearly filling the cell
    paint(0, 0, px, px, 172, 166, 154);
    paint(18, 14, 92, 100, 40, 42, 46, 7);
  }
  return sharp(buf, { raw: { width: px, height: px, channels: 3 } }).jpeg({ quality: 92 }).toBuffer();
}

// ---------------------------------------------------------------- the models

// The game lights its windows one cell at a time, 3.4 m across and 3.7 m up. The texture
// tile is one cell, so the lit windows land in the panes and not on the frames.
const TILE_U = 3.4, TILE_V = 3.7;

// 广州塔: a twisted lattice tower with a mast on top.
function cantontower() {
  const m = new Mesh();
  const latticeTop = 0.75;
  const legs = 3, rings = 44;
  // the waist of the tower sits at about two thirds of the lattice
  const radius = (u) => 0.31 + 0.17 * (u < 0.62 ? (0.62 - u) / 0.62 : (u - 0.62) / 0.38);
  const twist = (u) => u * 1.9; // the columns turn as they rise
  const at = (leg, u) => {
    const a = (leg / legs) * Math.PI * 2 + twist(u);
    const r = radius(u);
    return [Math.cos(a) * r, u * latticeTop, Math.sin(a) * r];
  };
  for (let leg = 0; leg < legs; leg++) {
    for (let i = 0; i < rings; i++) {
      const u0 = i / rings, u1 = (i + 1) / rings;
      m.strut(at(leg, u0), at(leg, u1), 0.026, [0, u0 * latticeTop]);
    }
  }
  // the horizontal rings, and the diagonals in both directions between them
  for (let i = 0; i <= rings; i++) {
    const u = i / rings;
    for (let leg = 0; leg < legs; leg++) {
      const a = at(leg, u), b = at((leg + 1) % legs, u);
      m.strut(a, b, 0.014, [0, u * latticeTop]);
      if (i < rings) {
        const c = at((leg + 1) % legs, (i + 1) / rings);
        const d = at(leg, (i + 1) / rings);
        m.strut(a, c, 0.009, [0, u * latticeTop]);
        m.strut(b, d, 0.009, [0, u * latticeTop]);
      }
    }
  }
  // the observation decks
  m.cylinder(0, 0, 0.30, 0.30, 0.585, 0.60, 22);
  m.cylinder(0, 0, 0.22, 0.22, 0.665, 0.678, 22);
  // the mast
  m.cylinder(0, 0, 0.05, 0.022, latticeTop, 1.0, 12);
  m.cylinder(0, 0, 0.075, 0.04, latticeTop - 0.025, latticeTop + 0.012, 12);
  return m;
}

// A rounded triangle: the profile of the West Tower.
function roundedTriangle(radius, points = 3, round = 0.55, steps = 9) {
  const out = [];
  for (let p = 0; p < points; p++) {
    const a0 = (p / points) * Math.PI * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = a0 + t * ((Math.PI * 2) / points) * round;
      const r = radius * (1 - 0.06 * Math.sin(t * Math.PI));
      out.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }
  return out;
}

// A rounded square: the profile of the Litong Plaza.
function roundedSquare(radius, corner = 0.32, steps = 7) {
  const out = [];
  const r = radius * (1 - corner);
  for (let p = 0; p < 4; p++) {
    const a0 = (p / 4) * Math.PI * 2 + Math.PI / 4;
    for (let i = 0; i <= steps; i++) {
      const a = a0 - corner * Math.PI + (i / steps) * corner * 2 * Math.PI;
      out.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }
  return out;
}

const MODELS = {
  // 广州塔 / Canton Tower
  cantontower: { build: cantontower, tile: 'steel', tone: [0.75, 1.0] },

  // 广州国际金融中心 / the West Tower: a smooth rounded triangle
  westtower: {
    build: () => {
      const m = new Mesh();
      const profile = roundedTriangle(0.46);
      m.prism(profile, 0, 0.92, { scale0: 1, scale1: 0.72 });
      m.cylinder(0, 0, 0.16, 0.09, 0.92, 1.0, 16);
      m.cylinder(0, 0, 0.1, 0.1, 0.0, 0.02, 16);
      return m;
    },
    tile: 'glass', tone: [0.85, 1.0],
  },

  // 周大福金融中心 / the CTF tower: four bamboo segments, each turned
  easttower: {
    build: () => {
      const m = new Mesh();
      const parts = [[0.00, 0.30, 1.00, 0], [0.30, 0.56, 0.86, 0.62], [0.56, 0.80, 0.72, 1.24], [0.80, 1.00, 0.58, 1.86]];
      for (const [y0, y1, s, rot] of parts) {
        m.prism(rectProfile(s, s), y0, y1, { scale0: 1, scale1: 0.94, rotY: rot });
      }
      m.cylinder(0, 0, 0.03, 0.015, 1.0, 1.04, 8);
      return m;
    },
    tile: 'glass', tone: [0.9, 1.0],
  },

  // 合景国际金融广场 / the IFC: a slab with a stepped crown
  ifc: {
    build: () => {
      const m = new Mesh();
      m.prism(rectProfile(1, 1), 0, 0.86, { scale0: 1, scale1: 0.97 });
      m.prism(rectProfile(0.7, 0.7), 0.86, 0.97, { rotY: 0.1 });
      m.prism(rectProfile(0.4, 0.4), 0.97, 1.0, { rotY: 0.2 });
      return m;
    },
    tile: 'glass', tone: [0.8, 1.0],
  },

  // 高德置地 / the Gaode blocks: four towers on a low podium
  gaode: {
    build: () => {
      const m = new Mesh();
      m.box(0, 0, 0, 1, 0.14, 0.86);
      const towers = [[-0.26, 0.12, 0.3, 0.34, 1.0], [0.24, -0.1, 0.32, 0.4, 0.74], [-0.2, -0.28, 0.26, 0.26, 0.56], [0.26, 0.26, 0.24, 0.24, 0.46]];
      for (const [cx, cz, w, d, h] of towers) {
        m.prism(rectProfile(w, d), 0.14, 0.14 + (h - 0.14) * 0.96, { cx, cz, scale0: 1, scale1: 0.9 });
      }
      return m;
    },
    tile: 'windows',
  },

  // 越秀金融中心 / the Yuexiu Finance tower
  yuexiufinance: {
    build: () => {
      const m = new Mesh();
      m.prism(rectProfile(0.92, 0.92), 0, 0.9, { scale0: 1, scale1: 0.92 });
      m.prism(rectProfile(0.5, 0.5), 0.9, 0.98, { rotY: 0.4 });
      m.cylinder(0, 0, 0.02, 0.01, 0.98, 1.0, 8);
      return m;
    },
    tile: 'windows',
  },

  // 富力盈凯广场 / the R&F Yingkai tower: a taper with a rounded crown
  fuliyingkai: {
    build: () => {
      const m = new Mesh();
      m.prism(rectProfile(0.86, 0.86), 0, 0.88, { scale0: 1, scale1: 0.72 });
      m.prism(roundedSquare(0.32, 0.5, 6), 0.88, 0.97, { scale0: 1, scale1: 0.55 });
      m.cylinder(0, 0, 0.015, 0.01, 0.97, 1.0, 8);
      return m;
    },
    tile: 'glass', tone: [0.9, 0.98],
  },

  // 环球都会广场 / the Global Metropolis: two slabs and a podium
  gtland: {
    build: () => {
      const m = new Mesh();
      m.box(0, 0, 0, 1, 0.16, 0.9);
      m.prism(rectProfile(0.34, 0.44), 0.16, 1.0, { cx: -0.22, cz: -0.12 });
      m.prism(rectProfile(0.34, 0.4), 0.16, 0.82, { cx: 0.22, cz: 0.14 });
      m.box(0.22, 0.82, 0.14, 0.34, 0.03, 0.4);
      return m;
    },
    tile: 'windows',
  },

  // 利通广场 / the Litong Plaza: a rounded tower with a notch in the top
  litong: {
    build: () => {
      const m = new Mesh();
      m.prism(roundedSquare(0.46, 0.3, 8), 0, 0.88, { scale0: 1, scale1: 0.94 });
      m.prism(roundedSquare(0.46, 0.3, 8), 0.88, 0.97, { scale0: 0.94, scale1: 0.62, rotY: 0.5 });
      m.box(0.1, 0.97, 0, 0.3, 0.03, 0.24, 0.5);
      return m;
    },
    tile: 'glass', tone: [0.85, 1.0],
  },

  // 天盈广场 / the Tianying towers: twins with a sail crown
  tianyingwest: {
    build: () => {
      const m = new Mesh();
      m.prism(rectProfile(0.62, 0.62), 0, 0.88, { scale0: 1, scale1: 0.86 });
      m.prism(rectProfile(0.4, 0.4), 0.88, 1.0, { scale0: 1, scale1: 0.2 });
      return m;
    },
    tile: 'windows',
  },
  tianyingeast: {
    build: () => {
      const m = new Mesh();
      m.prism(rectProfile(0.62, 0.62), 0, 0.88, { scale0: 1, scale1: 0.86, rotY: 0.2 });
      m.prism(rectProfile(0.4, 0.4), 0.88, 1.0, { scale0: 1, scale1: 0.2, rotY: 0.2 });
      return m;
    },
    tile: 'windows',
  },

  // 广州图书馆 / the library: a long block with a raised hall on top
  tianhedatai: {
    build: () => {
      const m = new Mesh();
      m.box(0, 0, 0, 1, 0.55, 0.78);
      m.box(0, 0.55, 0, 0.72, 0.45, 0.6);
      m.box(-0.34, 0.55, 0.2, 0.2, 0.2, 0.2);
      return m;
    },
    tile: 'stone',
  },

  // 广州大剧院 / the opera house: Zaha Hadid's folded concrete
  opera: {
    build: () => {
      const m = new Mesh();
      // two wedges leaning against each other
      const wedge = (cx, cz, rot, h) => {
        const w = 0.9, d = 0.8;
        const p = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
        m.prism(p, 0, h, { cx, cz, scale0: 1, scale1: 0.35, rotY: rot });
      };
      wedge(-0.1, 0.12, 0.5, 0.92);
      wedge(0.22, -0.06, -0.35, 1.0);
      // the glass wedge between them
      m.box(0.04, 0, 0.02, 0.42, 0.72, 0.5, 0.1);
      m.box(0, 0.72, 0, 0.7, 0.04, 0.5, 0.1);
      return m;
    },
    tile: 'panel',
  },
};

// ---------------------------------------------------------------- writing

async function writeModel(name, mesh, tile) {
  const doc = new Document();
  const buffer = doc.createBuffer();
  const count = mesh.pos.length / 3;
  const position = doc.createAccessor().setType('VEC3').setArray(new Float32Array(mesh.pos)).setBuffer(buffer);
  const normal = doc.createAccessor().setType('VEC3').setArray(new Float32Array(mesh.nor)).setBuffer(buffer);
  // the texture repeats every TILE metres
  const uvArray = new Float32Array(mesh.uv.length);
  for (let i = 0; i < mesh.uv.length; i += 2) {
    uvArray[i] = mesh.uv[i] / TILE_U;
    uvArray[i + 1] = mesh.uv[i + 1] / TILE_V;
  }
  const uv = doc.createAccessor().setType('VEC2').setArray(uvArray).setBuffer(buffer);
  const indices = doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(mesh.idx)).setBuffer(buffer);
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', position)
    .setAttribute('NORMAL', normal)
    .setAttribute('TEXCOORD_0', uv)
    .setIndices(indices);
  const image = await facadeTile(tile, name.length * 7919 + 13);
  const texture = doc.createTexture().setImage(image).setMimeType('image/jpeg');
  const material = doc.createMaterial().setBaseColorTexture(texture).setRoughnessFactor(0.55).setMetallicFactor(0.15);
  prim.setMaterial(material);
  const meshNode = doc.createMesh().addPrimitive(prim);
  doc.createScene().addChild(doc.createNode().setMesh(meshNode));
  const io = new NodeIO();
  await io.write(`public/models/landmarks/raw/${name}.glb`, doc);
  return count / 3;
}

await mkdir('public/models/landmarks/raw', { recursive: true });
for (const [name, def] of Object.entries(MODELS)) {
  const mesh = def.build();
  const verts = await writeModel(name, mesh, def.tile);
  console.log(`${name}: ${(mesh.idx.length / 3).toLocaleString()} triangles, ${verts.toLocaleString()} vertices`);
}
console.log(`${Object.keys(MODELS).length} models written to public/models/landmarks/raw/`);
