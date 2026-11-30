/* ============================================================================
   SOBRECOTA CAD — MOTOR 3D INTEGRADO (WebGL + HUD 2D, 100% Offline PC & iPad)
   Vinculación Paramétrica 2D <-> 3D · Huecos · CSG · Make2D HLR · Cortes 2D
   ============================================================================ */
(function () {
  'use strict';

  // ==================== 3D MATH (Vec3 & Mat4) ====================
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  };

  const m4 = {
    identity: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
    mul: (a, b) => {
      const out = new Float32Array(16);
      for (let col = 0; col < 4; col++) {
        const b0 = b[col * 4], b1 = b[col * 4 + 1], b2 = b[col * 4 + 2], b3 = b[col * 4 + 3];
        out[col * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
        out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
        out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
      return out;
    },
    perspective: (fovRad, aspect, near, far) => {
      const f = 1 / Math.tan(fovRad / 2);
      const nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ]);
    },
    ortho: (l, r, b, t, n, f) => {
      const lr = 1 / (l - r), bt = 1 / (b - t), nf = 1 / (n - f);
      return new Float32Array([
        -2 * lr, 0, 0, 0,
        0, -2 * bt, 0, 0,
        0, 0, 2 * nf, 0,
        (l + r) * lr, (t + b) * bt, (f + n) * nf, 1
      ]);
    },
    lookAt: (eye, target, up) => {
      const z = v3.norm(v3.sub(eye, target));
      let x = v3.cross(up, z);
      if (v3.len(x) < 1e-6) x = v3.cross([0, 1, 0], z);
      x = v3.norm(x);
      const y = v3.cross(z, x);
      return new Float32Array([
        x[0], y[0], z[0], 0,
        x[1], y[1], z[1], 0,
        x[2], y[2], z[2], 0,
        -v3.dot(x, eye), -v3.dot(y, eye), -v3.dot(z, eye), 1
      ]);
    },
    invert: (m) => {
      const inv = new Float32Array(16);
      inv[0] = m[5]*m[10]*m[15] - m[5]*m[11]*m[14] - m[9]*m[6]*m[15] + m[9]*m[7]*m[14] + m[13]*m[6]*m[11] - m[13]*m[7]*m[10];
      inv[4] = -m[4]*m[10]*m[15] + m[4]*m[11]*m[14] + m[8]*m[6]*m[15] - m[8]*m[7]*m[14] - m[12]*m[6]*m[11] + m[12]*m[7]*m[10];
      inv[8] = m[4]*m[9]*m[15] - m[4]*m[11]*m[13] - m[8]*m[5]*m[15] + m[8]*m[7]*m[13] + m[12]*m[5]*m[11] - m[12]*m[7]*m[9];
      inv[12] = -m[4]*m[9]*m[14] + m[4]*m[10]*m[13] + m[8]*m[5]*m[14] - m[8]*m[6]*m[13] - m[12]*m[5]*m[10] + m[12]*m[6]*m[9];
      inv[1] = -m[1]*m[10]*m[15] + m[1]*m[11]*m[14] + m[9]*m[2]*m[15] - m[9]*m[3]*m[14] - m[13]*m[2]*m[11] + m[13]*m[3]*m[10];
      inv[5] = m[0]*m[10]*m[15] - m[0]*m[11]*m[14] - m[8]*m[2]*m[15] + m[8]*m[3]*m[14] + m[12]*m[2]*m[11] - m[12]*m[3]*m[10];
      inv[9] = -m[0]*m[9]*m[15] + m[0]*m[11]*m[13] + m[8]*m[1]*m[15] - m[8]*m[3]*m[13] - m[12]*m[1]*m[11] + m[12]*m[3]*m[9];
      inv[13] = m[0]*m[9]*m[14] - m[0]*m[10]*m[13] - m[8]*m[1]*m[14] + m[8]*m[2]*m[13] + m[12]*m[1]*m[10] - m[12]*m[2]*m[9];
      inv[2] = m[1]*m[6]*m[15] - m[1]*m[7]*m[14] - m[5]*m[2]*m[15] + m[5]*m[3]*m[14] + m[13]*m[2]*m[7] - m[13]*m[3]*m[6];
      inv[6] = -m[0]*m[6]*m[15] + m[0]*m[7]*m[14] + m[4]*m[2]*m[15] - m[4]*m[3]*m[14] - m[12]*m[2]*m[7] + m[12]*m[3]*m[6];
      inv[10] = m[0]*m[5]*m[15] - m[0]*m[7]*m[13] - m[4]*m[1]*m[15] + m[4]*m[3]*m[13] + m[12]*m[1]*m[7] - m[12]*m[3]*m[5];
      inv[14] = -m[0]*m[5]*m[14] + m[0]*m[6]*m[13] + m[4]*m[1]*m[14] - m[4]*m[2]*m[13] - m[12]*m[1]*m[6] + m[12]*m[2]*m[5];
      inv[3] = -m[1]*m[6]*m[11] + m[1]*m[7]*m[10] + m[5]*m[2]*m[11] - m[5]*m[3]*m[10] - m[9]*m[2]*m[7] + m[9]*m[3]*m[6];
      inv[7] = m[0]*m[6]*m[11] - m[0]*m[7]*m[10] - m[4]*m[2]*m[11] + m[4]*m[3]*m[10] + m[8]*m[2]*m[7] - m[8]*m[3]*m[6];
      inv[11] = -m[0]*m[5]*m[11] + m[0]*m[7]*m[9] + m[4]*m[1]*m[11] - m[4]*m[3]*m[9] - m[8]*m[1]*m[7] + m[8]*m[3]*m[5];
      inv[15] = m[0]*m[5]*m[10] - m[0]*m[6]*m[9] - m[4]*m[1]*m[10] + m[4]*m[2]*m[9] + m[8]*m[1]*m[6] - m[8]*m[2]*m[5];
      let det = m[0]*inv[0] + m[1]*inv[4] + m[2]*inv[8] + m[3]*inv[12];
      if (Math.abs(det) < 1e-12) return m4.identity();
      det = 1 / det;
      for (let i = 0; i < 16; i++) inv[i] *= det;
      return inv;
    },
    transformPoint: (m, p) => {
      const x = p[0], y = p[1], z = p[2];
      const w = m[3]*x + m[7]*y + m[11]*z + m[15] || 1;
      return [
        (m[0]*x + m[4]*y + m[8]*z + m[12]) / w,
        (m[1]*x + m[5]*y + m[9]*z + m[13]) / w,
        (m[2]*x + m[6]*y + m[10]*z + m[14]) / w,
        w
      ];
    }
  };

  function hexToRgb01(hex) {
    if (!hex || typeof hex !== 'string') return [0.78, 0.82, 0.88];
    const h = hex.replace('#', '');
    if (h.length === 3) {
      return [parseInt(h[0]+h[0],16)/255, parseInt(h[1]+h[1],16)/255, parseInt(h[2]+h[2],16)/255];
    }
    if (h.length >= 6) {
      return [parseInt(h.slice(0,2),16)/255, parseInt(h.slice(2,4),16)/255, parseInt(h.slice(4,6),16)/255];
    }
    return [0.78, 0.82, 0.88];
  }

  // Exact closest parameter t along line (origin + t * axisDir) to ray (ro + s * rd)
  function closestParamOnAxis(ro, rd, origin, axisDir) {
    const u = v3.norm(axisDir);
    const w0 = v3.sub(origin, ro);
    const a = 1; // dot(u, u)
    const b = v3.dot(u, rd);
    const c = v3.dot(rd, rd) || 1;
    const d = v3.dot(u, w0);
    const e = v3.dot(rd, w0);
    const denom = a * c - b * b;
    if (Math.abs(denom) < 1e-6) return null;
    return (b * e - c * d) / denom;
  }

  // ==================== 2D CONTOUR VALIDATION & TRIANGULATION WITH HOLES ====================
  function polySignedArea(pts) {
    let a = 0;
    for (let i = 0, n = pts.length; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      a += p.x * q.y - q.x * p.y;
    }
    return a * 0.5;
  }

  function cleanPolygonPoints(rawPts) {
    if (!Array.isArray(rawPts)) return [];
    const pts = [];
    for (let i = 0; i < rawPts.length; i++) {
      const p = rawPts[i];
      if (!p || !isFinite(p.x) || !isFinite(p.y)) continue;
      const prev = pts[pts.length - 1];
      if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 1e-5) pts.push({ x: p.x, y: p.y });
    }
    if (pts.length >= 2 && Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y) < 1e-5) {
      pts.pop();
    }
    return pts;
  }

  function segsIntersectStrict2D(a, b, c, d) {
    const ccw = (p1, p2, p3) => (p2.x - p1.x) * (p3.y - p1.y) - (p2.y - p1.y) * (p3.x - p1.x);
    const d1 = ccw(a, b, c), d2 = ccw(a, b, d);
    const d3 = ccw(c, d, a), d4 = ccw(c, d, b);
    const eps = 1e-8;
    return ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) &&
           ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps));
  }

  function validateContour2D(rawPts, isClosed) {
    if (!isClosed) return { ok: false, reason: 'Contorno abierto: ciérralo antes de extruir' };
    const pts = cleanPolygonPoints(rawPts);
    if (pts.length < 3) return { ok: false, reason: 'Contorno degenerado (menos de 3 vértices únicos)' };
    const area = Math.abs(polySignedArea(pts));
    if (area < 1e-5) return { ok: false, reason: 'Contorno sin área válida' };
    // Check self-intersection for polygons up to 256 vertices
    if (pts.length <= 256) {
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        for (let j = i + 2; j < n; j++) {
          if (i === 0 && j === n - 1) continue;
          const c = pts[j], d = pts[(j + 1) % n];
          if (segsIntersectStrict2D(a, b, c, d)) {
            return { ok: false, reason: 'Contorno autointersectado' };
          }
        }
      }
    }
    return { ok: true, pts, area };
  }

  function pointInPoly2D(pt, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
      if (((yi > pt.y) !== (yj > pt.y)) && (pt.x < (xj - xi) * (pt.y - yi) / ((yj - yi) || 1e-12) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function pointInTri2D(p, a, b, c) {
    const s = (a.x - c.x) * (p.y - c.y) - (a.y - c.y) * (p.x - c.x);
    const t = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
    if ((s < 0) !== (t < 0) && s !== 0 && t !== 0) return false;
    const d = (c.x - b.x) * (p.y - b.y) - (c.y - b.y) * (p.x - b.x);
    return d === 0 || (d < 0) === (s + t <= 0);
  }

  function stitchHolesIntoOuter(outerCCW, rawHoles) {
    let poly = outerCCW.map(p => ({ x: p.x, y: p.y }));
    const validHoles = [];
    for (const rh of (rawHoles || [])) {
      const h = cleanPolygonPoints(rh);
      if (h.length < 3 || Math.abs(polySignedArea(h)) < 1e-6) continue;
      if (polySignedArea(h) > 0) h.reverse(); // enforce CW for holes
      let maxIdx = 0;
      for (let i = 1; i < h.length; i++) if (h[i].x > h[maxIdx].x) maxIdx = i;
      validHoles.push({ pts: h, maxIdx, maxX: h[maxIdx].x });
    }
    // Process holes from rightmost to leftmost (Eberly bridge stitching)
    validHoles.sort((a, b) => b.maxX - a.maxX);

    for (const hole of validHoles) {
      const M = hole.pts[hole.maxIdx];
      // Cast ray +X from M to find closest edge intersection on poly
      let bestX = Infinity, bestEdgeIdx = -1;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        if ((a.y <= M.y && b.y > M.y) || (b.y <= M.y && a.y > M.y)) {
          const t = (M.y - a.y) / (b.y - a.y);
          const ix = a.x + t * (b.x - a.x);
          if (ix >= M.x - 1e-7 && ix < bestX) {
            bestX = ix;
            bestEdgeIdx = i;
          }
        }
      }
      let bridgeIdx = -1;
      if (bestEdgeIdx >= 0) {
        const a = poly[bestEdgeIdx], b = poly[(bestEdgeIdx + 1) % poly.length];
        const P = a.x >= b.x ? a : b;
        bridgeIdx = a.x >= b.x ? bestEdgeIdx : (bestEdgeIdx + 1) % poly.length;
        const I = { x: bestX, y: M.y };
        // Check if any reflex vertex of poly lies inside triangle (M, I, P)
        let bestAng = Infinity;
        for (let i = 0; i < poly.length; i++) {
          if (i === bridgeIdx) continue;
          const v = poly[i];
          if (v.x < M.x - 1e-7) continue;
          if (pointInTri2D(v, M, I, P)) {
            const ang = Math.abs(Math.atan2(v.y - M.y, v.x - M.x));
            if (ang < bestAng) { bestAng = ang; bridgeIdx = i; }
          }
        }
      } else {
        // Fallback: closest vertex in poly
        let bestD = Infinity;
        for (let i = 0; i < poly.length; i++) {
          const d = Math.hypot(poly[i].x - M.x, poly[i].y - M.y);
          if (d < bestD) { bestD = d; bridgeIdx = i; }
        }
      }
      if (bridgeIdx < 0) continue;
      const stitched = [];
      for (let i = 0; i <= bridgeIdx; i++) stitched.push(poly[i]);
      for (let k = 0; k < hole.pts.length; k++) {
        stitched.push(hole.pts[(hole.maxIdx + k) % hole.pts.length]);
      }
      stitched.push({ x: M.x, y: M.y });
      stitched.push({ x: poly[bridgeIdx].x, y: poly[bridgeIdx].y });
      for (let i = bridgeIdx + 1; i < poly.length; i++) stitched.push(poly[i]);
      poly = stitched;
    }
    return poly;
  }

  function triangulate2D(rawPts, holes = null) {
    const cleaned = cleanPolygonPoints(rawPts);
    if (cleaned.length < 3) return [];
    const ptsBase = cleaned.slice();
    if (polySignedArea(ptsBase) < 0) ptsBase.reverse(); // enforce CCW
    const pts = (holes && holes.length) ? stitchHolesIntoOuter(ptsBase, holes) : ptsBase;
    if (pts.length < 3) return [];
    const idx = pts.map((_, i) => i);
    const tris = [];
    let guard = 0;
    const maxIter = Math.max(2000, idx.length * 12);
    while (idx.length > 3 && guard++ < maxIter) {
      let earFound = false;
      for (let i = 0; i < idx.length; i++) {
        const i0 = idx[(i - 1 + idx.length) % idx.length];
        const i1 = idx[i];
        const i2 = idx[(i + 1) % idx.length];
        const a = pts[i0], b = pts[i1], c = pts[i2];
        const cross = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        if (cross <= 1e-8) continue;
        let inside = false;
        for (let j = 0; j < idx.length; j++) {
          const ij = idx[j];
          if (ij === i0 || ij === i1 || ij === i2) continue;
          const vj = pts[ij];
          if ((Math.abs(vj.x - a.x) < 1e-7 && Math.abs(vj.y - a.y) < 1e-7) ||
              (Math.abs(vj.x - b.x) < 1e-7 && Math.abs(vj.y - b.y) < 1e-7) ||
              (Math.abs(vj.x - c.x) < 1e-7 && Math.abs(vj.y - c.y) < 1e-7)) continue;
          if (pointInTri2D(vj, a, b, c)) { inside = true; break; }
        }
        if (!inside) {
          tris.push([a, b, c]);
          idx.splice(i, 1);
          earFound = true;
          break;
        }
      }
      if (!earFound) {
        // Fallback: remove smallest positive-area ear even with collinear tolerance
        let fallbackIdx = -1;
        for (let i = 0; i < idx.length; i++) {
          const a = pts[idx[(i - 1 + idx.length) % idx.length]], b = pts[idx[i]], c = pts[idx[(i + 1) % idx.length]];
          if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) > -1e-6) { fallbackIdx = i; break; }
        }
        if (fallbackIdx < 0) break;
        const i0 = idx[(fallbackIdx - 1 + idx.length) % idx.length], i1 = idx[fallbackIdx], i2 = idx[(fallbackIdx + 1) % idx.length];
        if (Math.abs((pts[i1].x - pts[i0].x) * (pts[i2].y - pts[i0].y) - (pts[i1].y - pts[i0].y) * (pts[i2].x - pts[i0].x)) > 1e-8) {
          tris.push([pts[i0], pts[i1], pts[i2]]);
        }
        idx.splice(fallbackIdx, 1);
      }
    }
    if (idx.length === 3) {
      const a = pts[idx[0]], b = pts[idx[1]], c = pts[idx[2]];
      if (Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) > 1e-8) tris.push([a, b, c]);
    }
    return tris;
  }

  // Group closed contours into outer loops + interior holes automatically
  function groupContoursWithHoles(items) {
    // items: [{ id, ent, pts, area }]
    const sorted = items.slice().sort((a, b) => b.area - a.area);
    const usedAsHole = new Set();
    const groups = [];
    for (let i = 0; i < sorted.length; i++) {
      const outer = sorted[i];
      if (usedAsHole.has(outer.id)) continue;
      const holes = [];
      const holeIds = [];
      for (let j = i + 1; j < sorted.length; j++) {
        const cand = sorted[j];
        if (usedAsHole.has(cand.id)) continue;
        // Check if centroid & first vertex of cand are strictly inside outer
        const sample = cand.pts[0];
        if (pointInPoly2D(sample, outer.pts)) {
          holes.push(cand.pts);
          holeIds.push(cand.id);
          usedAsHole.add(cand.id);
        }
      }
      groups.push({ outer, holes, holeIds });
    }
    return groups;
  }

  // ==================== HARDENED BSP CSG ENGINE (Union / Difference / Intersect) ====================
  const CSG_EPS = 1e-4;
  function triArea3D(a, b, c) {
    return v3.len(v3.cross(v3.sub(b, a), v3.sub(c, a))) * 0.5;
  }
  function aabbOverlap(b1, b2, tol = 1e-4) {
    return !(b1.max[0] < b2.min[0] - tol || b1.min[0] > b2.max[0] + tol ||
             b1.max[1] < b2.min[1] - tol || b1.min[1] > b2.max[1] + tol ||
             b1.max[2] < b2.min[2] - tol || b1.min[2] > b2.max[2] + tol);
  }
  class CSGPlane {
    constructor(normal, w) { this.normal = normal; this.w = w; }
    clone() { return new CSGPlane(this.normal.slice(), this.w); }
    flip() { this.normal = [-this.normal[0], -this.normal[1], -this.normal[2]]; this.w = -this.w; }
    static fromPoints(a, b, c) {
      const cr = v3.cross(v3.sub(b, a), v3.sub(c, a));
      const l = v3.len(cr);
      if (l < 1e-8) return null;
      const n = [cr[0] / l, cr[1] / l, cr[2] / l];
      return new CSGPlane(n, v3.dot(n, a));
    }
    splitPolygon(poly, coplanarFront, coplanarBack, front, back) {
      let polyType = 0;
      const types = [];
      for (let i = 0; i < poly.verts.length; i++) {
        const t = v3.dot(this.normal, poly.verts[i]) - this.w;
        const tp = t < -CSG_EPS ? 2 : (t > CSG_EPS ? 1 : 0);
        polyType |= tp;
        types.push(tp);
      }
      if (polyType === 0) {
        (v3.dot(this.normal, poly.plane.normal) > 0 ? coplanarFront : coplanarBack).push(poly);
      } else if (polyType === 1) {
        front.push(poly);
      } else if (polyType === 2) {
        back.push(poly);
      } else {
        const f = [], b = [];
        for (let i = 0; i < poly.verts.length; i++) {
          const j = (i + 1) % poly.verts.length;
          const ti = types[i], tj = types[j];
          const vi = poly.verts[i], vj = poly.verts[j];
          if (ti !== 2) f.push(vi);
          if (ti !== 1) b.push(vi);
          if ((ti | tj) === 3) {
            const denom = v3.dot(this.normal, v3.sub(vj, vi));
            const t = Math.abs(denom) > 1e-9 ? Math.max(0, Math.min(1, (this.w - v3.dot(this.normal, vi)) / denom)) : 0.5;
            const v = [vi[0] + (vj[0] - vi[0]) * t, vi[1] + (vj[1] - vi[1]) * t, vi[2] + (vj[2] - vi[2]) * t];
            f.push(v); b.push(v);
          }
        }
        if (f.length >= 3) { const pf = CSGPoly.create(f, poly.plane); if (pf) front.push(pf); }
        if (b.length >= 3) { const pb = CSGPoly.create(b, poly.plane); if (pb) back.push(pb); }
      }
    }
  }
  class CSGPoly {
    constructor(verts, plane) {
      this.verts = verts;
      this.plane = plane;
    }
    static create(verts, fallbackPlane = null) {
      const clean = [];
      for (let i = 0; i < verts.length; i++) {
        const p = verts[i], prev = clean[clean.length - 1];
        if (!prev || v3.dist(p, prev) > 1e-6) clean.push(p);
      }
      if (clean.length >= 2 && v3.dist(clean[0], clean[clean.length - 1]) < 1e-6) clean.pop();
      if (clean.length < 3) return null;
      const pl = CSGPlane.fromPoints(clean[0], clean[1], clean[2]) || (fallbackPlane ? fallbackPlane.clone() : null);
      if (!pl) return null;
      return new CSGPoly(clean, pl);
    }
    clone() { return new CSGPoly(this.verts.map(v => v.slice()), this.plane.clone()); }
    flip() { this.verts.reverse(); this.plane.flip(); }
  }
  class CSGNode {
    constructor(polys) {
      this.plane = null; this.front = null; this.back = null; this.polys = [];
      if (polys && polys.length) this.build(polys);
    }
    invert() {
      for (const p of this.polys) p.flip();
      if (this.plane) this.plane.flip();
      if (this.front) this.front.invert();
      if (this.back) this.back.invert();
      const tmp = this.front; this.front = this.back; this.back = tmp;
    }
    clipPolygons(polys) {
      if (!this.plane) return polys.slice();
      let front = [], back = [];
      for (const p of polys) this.plane.splitPolygon(p, front, back, front, back);
      if (this.front) front = this.front.clipPolygons(front);
      if (this.back) back = this.back.clipPolygons(back); else back = [];
      return front.concat(back);
    }
    clipTo(bsp) {
      this.polys = bsp.clipPolygons(this.polys);
      if (this.front) this.front.clipTo(bsp);
      if (this.back) this.back.clipTo(bsp);
    }
    allPolygons() {
      let res = this.polys.slice();
      if (this.front) res = res.concat(this.front.allPolygons());
      if (this.back) res = res.concat(this.back.allPolygons());
      return res;
    }
    build(polys) {
      if (!polys.length) return;
      if (!this.plane) this.plane = polys[0].plane.clone();
      const front = [], back = [];
      for (const p of polys) this.plane.splitPolygon(p, this.polys, this.polys, front, back);
      if (front.length) { if (!this.front) this.front = new CSGNode(); this.front.build(front); }
      if (back.length) { if (!this.back) this.back = new CSGNode(); this.back.build(back); }
    }
  }
  function runCSG(trisA, trisB, op) {
    const toPolys = (tris) => {
      const out = [];
      for (const t of tris) {
        if (triArea3D(t[0], t[1], t[2]) < 1e-8) continue;
        const p = CSGPoly.create([t[0].slice(), t[1].slice(), t[2].slice()]);
        if (p) out.push(p);
      }
      return out;
    };
    const polysA = toPolys(trisA), polysB = toPolys(trisB);
    if (!polysA.length || !polysB.length) return [];
    const a = new CSGNode(polysA);
    const b = new CSGNode(polysB);
    if (op === 'union') {
      a.clipTo(b); b.clipTo(a); b.invert(); b.clipTo(a); b.invert();
      a.build(b.allPolygons());
    } else if (op === 'subtract') {
      a.invert(); a.clipTo(b); b.clipTo(a); b.invert(); b.clipTo(a); b.invert();
      a.build(b.allPolygons()); a.invert();
    } else if (op === 'intersect') {
      a.invert(); b.clipTo(a); b.invert(); a.clipTo(b); b.clipTo(a);
      a.build(b.allPolygons()); a.invert();
    }
    const outTris = [];
    for (const p of a.allPolygons()) {
      for (let i = 2; i < p.verts.length; i++) {
        const v0 = p.verts[0], v1 = p.verts[i - 1], v2 = p.verts[i];
        if (triArea3D(v0, v1, v2) > 1e-8) outTris.push([v0, v1, v2]);
      }
    }
    return outTris;
  }

  // ==================== GEOMETRY BUILDERS & HASHING ====================
  function rotateXY(x, y, cx, cy, angRad) {
    if (!angRad) return [x, y];
    const c = Math.cos(angRad), s = Math.sin(angRad);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }

  function hashPointsList(pts) {
    if (!Array.isArray(pts) || !pts.length) return '0';
    let h = pts.length + ':';
    for (let i = 0; i < pts.length; i++) {
      h += Math.round(pts[i].x * 10000) + ',' + Math.round(pts[i].y * 10000) + ';';
    }
    return h;
  }

  function buildSolidMesh(ent) {
    if (typeof Rhino3D !== 'undefined' && typeof Rhino3D._customMeshBuilder === 'function') {
      const custom = Rhino3D._customMeshBuilder(ent);
      if (custom) return custom;
    }
    const tris = [];
    const edges = [];

    const pushExtrudedPolygon = (pts2d, z0, h, holes2d = null) => {
      const cleaned = cleanPolygonPoints(pts2d);
      if (cleaned.length < 3 || Math.abs(h) < 1e-5) return;
      const zMin = Math.min(z0, z0 + h);
      const zMax = Math.max(z0, z0 + h);
      const pts = cleaned.slice();
      if (polySignedArea(pts) < 0) pts.reverse(); // enforce CCW for outward normals

      const cleanHoles = (holes2d || []).map(hPts => {
        const ch = cleanPolygonPoints(hPts);
        if (ch.length < 3 || Math.abs(polySignedArea(ch)) < 1e-6) return null;
        if (polySignedArea(ch) > 0) ch.reverse(); // enforce CW for interior holes
        return ch;
      }).filter(Boolean);

      const capTris = triangulate2D(pts, cleanHoles);
      for (const [a, b, c] of capTris) {
        tris.push([[a.x, a.y, zMax], [b.x, b.y, zMax], [c.x, c.y, zMax]]);
        tris.push([[a.x, a.y, zMin], [c.x, c.y, zMin], [b.x, b.y, zMin]]);
      }
      // Outer perimeter side walls
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const a0 = [a.x, a.y, zMin], b0 = [b.x, b.y, zMin];
        const a1 = [a.x, a.y, zMax], b1 = [b.x, b.y, zMax];
        tris.push([a0, b0, b1], [a0, b1, a1]);
        edges.push([a0, b0], [a1, b1], [a0, a1]);
      }
      // Interior hole side walls (CW loop => outward normal points into the hole!)
      for (const hole of cleanHoles) {
        for (let i = 0; i < hole.length; i++) {
          const a = hole[i], b = hole[(i + 1) % hole.length];
          const a0 = [a.x, a.y, zMin], b0 = [b.x, b.y, zMin];
          const a1 = [a.x, a.y, zMax], b1 = [b.x, b.y, zMax];
          tris.push([a0, b0, b1], [a0, b1, a1]);
          edges.push([a0, b0], [a1, b1], [a0, a1]);
        }
      }
    };

    if (ent.type === 'box') {
      const cx = ent.x || 0, cy = ent.y || 0, z0 = ent.z || 0;
      const w = ent.w || 1, d = ent.d || 1, h = ent.h || 1;
      const rot = (ent.rotZ || 0) * Math.PI / 180;
      const hw = w / 2, hd = d / 2;
      const raw = [
        [cx - hw, cy - hd], [cx + hw, cy - hd],
        [cx + hw, cy + hd], [cx - hw, cy + hd]
      ].map(([x, y]) => {
        const [rx, ry] = rotateXY(x, y, cx, cy, rot);
        return { x: rx, y: ry };
      });
      pushExtrudedPolygon(raw, z0, h);
    } else if (ent.type === 'cylinder') {
      const cx = ent.x || 0, cy = ent.y || 0, z0 = ent.z || 0;
      const r = Math.max(0.05, ent.radius || 1), h = ent.h || 2;
      const segs = ent.segments || 28;
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
      }
      pushExtrudedPolygon(pts, z0, h);
      edges.length = 0;
      const zMin = Math.min(z0, z0 + h), zMax = Math.max(z0, z0 + h);
      for (let i = 0; i < segs; i++) {
        const a = pts[i], b = pts[(i + 1) % segs];
        edges.push([[a.x, a.y, zMin], [b.x, b.y, zMin]]);
        edges.push([[a.x, a.y, zMax], [b.x, b.y, zMax]]);
        if (i % Math.max(1, Math.floor(segs / 4)) === 0) {
          edges.push([[a.x, a.y, zMin], [a.x, a.y, zMax]]);
        }
      }
    } else if (ent.type === 'extrusion') {
      const z0 = ent.z || 0, h = ent.h || 2.8;
      const dx = ent.dx || 0, dy = ent.dy || 0;
      const rot = (ent.rotZ || 0) * Math.PI / 180;
      const rawBase = (ent.points && ent.points.length >= 3) ? ent.points : (ent.lastValidPoints || []);
      const base = rawBase.map(p => ({ x: p.x + dx, y: p.y + dy }));
      const holes = (ent.holes || []).map(hp => hp.map(p => ({ x: p.x + dx, y: p.y + dy })));
      if (rot && base.length) {
        let cx = 0, cy = 0;
        base.forEach(p => { cx += p.x; cy += p.y; });
        cx /= base.length; cy /= base.length;
        for (let i = 0; i < base.length; i++) {
          const [rx, ry] = rotateXY(base[i].x, base[i].y, cx, cy, rot);
          base[i] = { x: rx, y: ry };
        }
        for (const hole of holes) {
          for (let i = 0; i < hole.length; i++) {
            const [rx, ry] = rotateXY(hole[i].x, hole[i].y, cx, cy, rot);
            hole[i] = { x: rx, y: ry };
          }
        }
      }
      pushExtrudedPolygon(base, z0, h, holes);
    } else if (ent.type === 'mesh3d') {
      const dx = ent.dx || 0, dy = ent.dy || 0, dz = ent.dz || 0;
      const rot = (ent.rotZ || 0) * Math.PI / 180;
      const sx = ent.sx || 1, sy = ent.sy || 1, sz = ent.sz || 1;
      const srcTris = ent.tris || [];
      let cx = 0, cy = 0, cz = 0, cnt = 0;
      if (rot || sx !== 1 || sy !== 1 || sz !== 1) {
        for (const t of srcTris) for (const p of t) { cx += p[0]; cy += p[1]; cz += p[2]; cnt++; }
        if (cnt) { cx /= cnt; cy /= cnt; cz /= cnt; }
      }
      const xform = (p) => {
        let x = (p[0] - cx) * sx + cx, y = (p[1] - cy) * sy + cy, z = (p[2] - cz) * sz + cz;
        if (rot) { const [rx, ry] = rotateXY(x, y, cx, cy, rot); x = rx; y = ry; }
        return [x + dx, y + dy, z + dz];
      };
      for (const t of srcTris) {
        tris.push([xform(t[0]), xform(t[1]), xform(t[2])]);
      }
      // Extract sharp edges (angle between adjacent face normals > 20 deg)
      const edgeMap = new Map();
      const keyPt = (p) => `${Math.round(p[0]*1000)},${Math.round(p[1]*1000)},${Math.round(p[2]*1000)}`;
      for (const t of tris) {
        if (triArea3D(t[0], t[1], t[2]) < 1e-8) continue;
        const n = v3.norm(v3.cross(v3.sub(t[1], t[0]), v3.sub(t[2], t[0])));
        const pairs = [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]];
        for (const [a, b] of pairs) {
          const ka = keyPt(a), kb = keyPt(b);
          const ek = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
          if (!edgeMap.has(ek)) edgeMap.set(ek, { a, b, normals: [n] });
          else edgeMap.get(ek).normals.push(n);
        }
      }
      for (const e of edgeMap.values()) {
        if (e.normals.length === 1 || v3.dot(e.normals[0], e.normals[1]) < 0.94) {
          edges.push([e.a, e.b]);
        }
      }
    }

    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const t of tris) {
      for (const p of t) {
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
        if (p[2] < minZ) minZ = p[2]; if (p[2] > maxZ) maxZ = p[2];
      }
    }
    if (!isFinite(minX)) { minX = minY = minZ = 0; maxX = maxY = maxZ = 0; }
    return {
      tris,
      edges,
      bbox: {
        min: [minX, minY, minZ],
        max: [maxX, maxY, maxZ],
        center: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2]
      }
    };
  }

  function extract2DCurvePoints(ent) {
    if (!ent) return null;
    if (ent.type === 'rect' && ent.p1 && ent.p2) {
      return {
        closed: true,
        pts: [
          { x: ent.p1.x, y: ent.p1.y }, { x: ent.p2.x, y: ent.p1.y },
          { x: ent.p2.x, y: ent.p2.y }, { x: ent.p1.x, y: ent.p2.y }
        ]
      };
    }
    if (ent.type === 'polyline' && ent.points && ent.points.length >= 2) {
      const p0 = ent.points[0], pN = ent.points[ent.points.length - 1];
      const geomClosed = ent.points.length >= 4 && Math.hypot(p0.x - pN.x, p0.y - pN.y) < 1e-4;
      return { closed: Boolean(ent.closed || geomClosed), pts: ent.points.map(p => ({ x: p.x, y: p.y })) };
    }
    if (ent.type === 'circle' && ent.center && ent.radius > 0) {
      const pts = [], segs = 32;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push({ x: ent.center.x + Math.cos(a) * ent.radius, y: ent.center.y + Math.sin(a) * ent.radius });
      }
      return { closed: true, pts };
    }
    if (ent.type === 'line' && ent.p1 && ent.p2) {
      return { closed: false, pts: [{ x: ent.p1.x, y: ent.p1.y }, { x: ent.p2.x, y: ent.p2.y }] };
    }
    if (ent.type === 'arc' && ent.center && ent.radius > 0) {
      let a0 = ent.startAngle || 0, a1 = ent.endAngle || Math.PI;
      if (ent.ccw) { while (a1 < a0) a1 += Math.PI * 2; }
      else { while (a1 > a0) a1 -= Math.PI * 2; }
      const pts = [], segs = 20;
      for (let i = 0; i <= segs; i++) {
        const a = a0 + (a1 - a0) * (i / segs);
        pts.push({ x: ent.center.x + Math.cos(a) * ent.radius, y: ent.center.y + Math.sin(a) * ent.radius });
      }
      return { closed: false, pts };
    }
    if (ent.type === 'spline' && ent.points && ent.points.length >= 2) {
      return { closed: !!ent.closed, pts: ent.points.map(p => ({ x: p.x, y: p.y })) };
    }
    return null;
  }

  // ==================== RAY & PLANE INTERSECTIONS (PICKING, HLR, SECTIONS) ====================
  function rayIntersectsTri(ro, rd, v0, v1, v2) {
    const e1 = v3.sub(v1, v0), e2 = v3.sub(v2, v0);
    const h = v3.cross(rd, e2);
    const a = v3.dot(e1, h);
    if (Math.abs(a) < 1e-7) return null;
    const f = 1 / a;
    const s = v3.sub(ro, v0);
    const u = f * v3.dot(s, h);
    if (u < -1e-6 || u > 1 + 1e-6) return null;
    const q = v3.cross(s, e1);
    const v = f * v3.dot(rd, q);
    if (v < -1e-6 || u + v > 1 + 1e-6) return null;
    const t = f * v3.dot(e2, q);
    return t > 1e-5 ? t : null;
  }

  function rayPlaneZ(ro, rd, zVal) {
    if (Math.abs(rd[2]) < 1e-6) return null;
    const t = (zVal - ro[2]) / rd[2];
    if (t < 0) return null;
    return [ro[0] + rd[0] * t, ro[1] + rd[1] * t, zVal];
  }

  function rayPlanePointNormal(ro, rd, p0, n) {
    const denom = v3.dot(rd, n);
    if (Math.abs(denom) < 1e-6) return null;
    const t = v3.dot(v3.sub(p0, ro), n) / denom;
    if (t < 0) return null;
    return v3.add(ro, v3.scale(rd, t));
  }

  // Intersect triangle [v0,v1,v2] with plane dot(p, n) = d
  function intersectPlaneTriangle(tri, n, d) {
    const ds = [v3.dot(tri[0], n) - d, v3.dot(tri[1], n) - d, v3.dot(tri[2], n) - d];
    const eps = 1e-6;
    if ((ds[0] > eps && ds[1] > eps && ds[2] > eps) || (ds[0] < -eps && ds[1] < -eps && ds[2] < -eps)) return null;
    const pts = [];
    const pairs = [[0, 1], [1, 2], [2, 0]];
    for (const [i, j] of pairs) {
      const di = ds[i], dj = ds[j];
      if (Math.abs(di) <= eps && Math.abs(dj) <= eps) {
        pts.push(tri[i], tri[j]);
      } else if (Math.abs(di) <= eps) {
        pts.push(tri[i]);
      } else if ((di > eps && dj < -eps) || (di < -eps && dj > eps)) {
        const t = di / (di - dj);
        pts.push([
          tri[i][0] + (tri[j][0] - tri[i][0]) * t,
          tri[i][1] + (tri[j][1] - tri[i][1]) * t,
          tri[i][2] + (tri[j][2] - tri[i][2]) * t
        ]);
      }
    }
    // Deduplicate
    const uniq = [];
    for (const p of pts) {
      if (!uniq.some(u => v3.dist(u, p) < 1e-4)) uniq.push(p);
    }
    return uniq.length >= 2 ? [uniq[0], uniq[1]] : null;
  }

  // Chain unordered 2D segments into closed polylines for Section Hatching
  function chainSegments2D(segs, tol = 1e-3) {
    const unused = segs.map(s => [{ x: s[0].x, y: s[0].y }, { x: s[1].x, y: s[1].y }]);
    const loops = [];
    const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    while (unused.length) {
      const seg = unused.pop();
      const chain = [seg[0], seg[1]];
      let grew = true;
      while (grew) {
        grew = false;
        const head = chain[0], tail = chain[chain.length - 1];
        if (chain.length >= 4 && d2(head, tail) < tol) break;
        for (let i = unused.length - 1; i >= 0; i--) {
          const [a, b] = unused[i];
          if (d2(tail, a) < tol) { chain.push(b); unused.splice(i, 1); grew = true; break; }
          if (d2(tail, b) < tol) { chain.push(a); unused.splice(i, 1); grew = true; break; }
          if (d2(head, b) < tol) { chain.unshift(a); unused.splice(i, 1); grew = true; break; }
          if (d2(head, a) < tol) { chain.unshift(b); unused.splice(i, 1); grew = true; break; }
        }
      }
      const closed = chain.length >= 4 && d2(chain[0], chain[chain.length - 1]) < tol;
      if (closed) chain.pop();
      loops.push({ pts: chain, closed });
    }
    return loops;
  }

  // ==================== MAIN 3D ENGINE ====================
  const Rhino3D = {
    initialized: false,
    active: false,
    bridge: null,

    // Display & Layout
    layoutMode: 'single', // 'single' | 'quad'
    activeViewport: 'persp', // 'persp' | 'top' | 'front' | 'right'
    displayMode: 'ghosted', // 'wireframe' | 'shaded' | 'ghosted' | 'arctic'
    showGrid: true,
    showGumball: true,
    osnap3d: true,
    ortho3d: false,
    syncMoveTo2D: false,
    cplaneZ: 0,

    // Clipping Plane
    clip: { enabled: false, axis: 'z', pos: 3.5, flip: false },

    // Cameras
    cameras: {
      persp: { type: 'persp', label: 'Perspectiva', target: [0, 0, 1.2], yaw: -Math.PI * 0.28, pitch: 0.56, dist: 18, fov: 45 },
      top:   { type: 'ortho', label: 'Superior',    target: [0, 0, 0],   yaw: 0, pitch: Math.PI / 2 - 0.001, dist: 20, size: 14 },
      front: { type: 'ortho', label: 'Frontal',     target: [0, 0, 1.5], yaw: 0, pitch: 0.001, dist: 20, size: 12 },
      right: { type: 'ortho', label: 'Derecha',     target: [0, 0, 1.5], yaw: Math.PI / 2, pitch: 0.001, dist: 20, size: 12 }
    },

    // Selection & Tool state
    selected3dIds: new Set(),
    selected2dIds: new Set(),
    tool: 'select',
    cmdStage: 'idle',
    cmdData: {},
    cursor3d: [0, 0, 0],
    activeSnap3d: null,
    meshCache: new Map(),

    // Interaction state
    pointers: new Map(),
    dragMode: null,
    dragStart: null,
    gumballDrag: null,
    hoveredGumball: null,
    selBox3d: null,
    liveHudTag: null,
    hidden3dIds: new Set(),
    rafId: null,
    needsRender: true,

    // DOM & WebGL refs
    rootEl: null,
    glCanvas: null,
    hudCanvas: null,
    gl: null,
    hud: null,
    progSolid: null,
    progLine: null,
    vbo: null,
    nbo: null,

    init(bridge) {
      this.bridge = bridge;
      if (this.initialized) return;
      this.initialized = true;
      this.injectStyles();
      this.buildDOM();
      this.initWebGL();
      this.bindEvents();
      this.resize();
      this.syncUI();
    },

    enter() {
      if (!this.initialized && window.SOBRECOTA_BRIDGE) {
        this.init(window.SOBRECOTA_BRIDGE);
      }
      if (!this.initialized) return;
      this.active = true;
      this.rootEl.classList.add('open');
      this.resize();
      this.syncLinkedSolidsFrom2D(true);
      this.invalidateCache();
      // Preserve 2D selection into 3D cleanly
      if (this.state.selectedIds && this.state.selectedIds.size > 0 && this.selected3dIds.size === 0) {
        this.selected2dIds = new Set(Array.from(this.state.selectedIds));
      }
      this.zoomExtents('persp');
      this.syncUI();
      this.syncInspector();
      this.requestRender();
    },

    exit() {
      this.active = false;
      this.closeAllPopovers();
      if (this.rootEl) this.rootEl.classList.remove('open');
      this.cancelTool();
    },

    onHistoryChanged() {
      this.invalidateCache();
      if (this.active) {
        this.syncInspector();
        this.requestRender();
      }
    },

    get state() { return this.bridge.state; },

    ensure3dArray() {
      if (!Array.isArray(this.state.entities3d)) this.state.entities3d = [];
      return this.state.entities3d;
    },

    isLayerLocked(layerId) {
      const lay = this.bridge.getLayer(layerId);
      return Boolean(lay && lay.locked);
    },

    invalidateCache(onlyId = null) {
      if (onlyId) this.meshCache.delete(onlyId);
      else this.meshCache.clear();
    },

    getMesh(ent) {
      const customKey = typeof this._customMeshKey === 'function' ? this._customMeshKey(ent) : '';
      const ptsSig = ent.type === 'extrusion'
        ? hashPointsList(ent.points) + '|H:' + (ent.holes || []).map(hashPointsList).join('/')
        : (ent.type === 'mesh3d' ? String(ent.tris?.length || 0) : customKey);
      const key = ent.id + ':' + JSON.stringify([ent.x, ent.y, ent.z, ent.w, ent.d, ent.h, ent.radius, ent.dx, ent.dy, ent.dz, ent.rotZ, ent.sx, ent.sy, ent.sz]) + '|' + ptsSig;
      const cached = this.meshCache.get(ent.id);
      if (cached && cached.key === key) return cached.mesh;
      const mesh = buildSolidMesh(ent);
      this.meshCache.set(ent.id, { key, mesh });
      return mesh;
    },

    // ==================== PARAMETRIC 2D <-> 3D LINKING ====================
    syncLinkedSolidsFrom2D(silent = false) {
      const solids = this.ensure3dArray();
      const ents2d = this.state.entities || [];
      let updatedCount = 0;
      let warningCount = 0;
      for (const s of solids) {
        if (!s.source2dId || s.linked === false) continue;
        const src = ents2d.find(e => e.id === s.source2dId);
        if (!src) {
          s.sourceMissing = true;
          continue;
        }
        s.sourceMissing = false;
        const curve = extract2DCurvePoints(src);
        const val = curve ? validateContour2D(curve.pts, curve.closed) : { ok: false, reason: 'Geometría 2D no válida' };
        if (val.ok) {
          const prevHash = hashPointsList(s.points);
          const nextHash = hashPointsList(val.pts);
          // Sync holes if linked
          const nextHoles = [];
          if (Array.isArray(s.sourceHoleIds) && s.sourceHoleIds.length) {
            for (const hid of s.sourceHoleIds) {
              const hEnt = ents2d.find(e => e.id === hid);
              const hc = extract2DCurvePoints(hEnt);
              const hv = hc ? validateContour2D(hc.pts, hc.closed) : { ok: false };
              if (hv.ok) nextHoles.push(hv.pts);
            }
          }
          const prevHHash = (s.holes || []).map(hashPointsList).join('/');
          const nextHHash = nextHoles.map(hashPointsList).join('/');
          if (prevHash !== nextHash || prevHHash !== nextHHash || s.layerId !== src.layerId || s.invalidReason) {
            s.points = val.pts.map(p => ({ x: p.x, y: p.y }));
            s.lastValidPoints = val.pts.map(p => ({ x: p.x, y: p.y }));
            if (Array.isArray(s.sourceHoleIds)) s.holes = nextHoles;
            if (src.layerId) s.layerId = src.layerId;
            s.invalidReason = null;
            this.invalidateCache(s.id);
            updatedCount++;
          }
        } else {
          // Preserve last valid geometry non-destructively and warn!
          if (!s.lastValidPoints && s.points && s.points.length >= 3) {
            s.lastValidPoints = s.points.map(p => ({ x: p.x, y: p.y }));
          }
          s.invalidReason = val.reason;
          warningCount++;
        }
      }
      if (!silent && warningCount > 0) {
        this.bridge.showToast(`Aviso: ${warningCount} sólido(s) vinculado(s) tienen contorno 2D inválido (se conservó última geometría válida)`);
      }
      return { updatedCount, warningCount };
    },

    syncSolidParamsTo2D(s) {
      if (!s || !s.source2dId || s.linked === false) return;
      const src = (this.state.entities || []).find(e => e.id === s.source2dId);
      if (!src) return;
      if (s.h !== undefined) src.extrudeHeight = s.h;
      if (s.z !== undefined) src.elevation = s.z;
    },

    locateFrom2D(ids2d) {
      if (!Array.isArray(ids2d) || !ids2d.length) return;
      this.syncLinkedSolidsFrom2D(true);
      this.selected3dIds.clear();
      this.selected2dIds.clear();
      const linkedSolids = this.ensure3dArray().filter(s => s.source2dId && ids2d.includes(s.source2dId));
      if (linkedSolids.length > 0) {
        linkedSolids.forEach(s => this.selected3dIds.add(s.id));
        this.bridge.showToast(`Localizado: ${linkedSolids.length} sólido(s) vinculado(s)`);
      } else {
        ids2d.forEach(id => this.selected2dIds.add(id));
        this.bridge.showToast('Curva 2D seleccionada en 3D · Usa Extruir o Gumball');
      }
      this.syncInspector();
      this.requestRender();
    },

    locateIn2D(solid) {
      if (!solid || !solid.source2dId) return this.bridge.showToast('Este sólido es independiente (sin origen 2D)');
      const ok = this.bridge.selectEntity2D(solid.source2dId, true);
      if (!ok) this.bridge.showToast('El contorno 2D de origen ya no existe');
    },

    unlinkSolid(solid) {
      if (!solid) return;
      this.bridge.pushUndo();
      solid.linked = false;
      delete solid.source2dId;
      delete solid.sourceHoleIds;
      solid.invalidReason = null;
      solid.sourceMissing = false;
      this.bridge.autoSave();
      this.syncInspector();
      this.bridge.showToast('Sólido desvinculado (ahora es independiente)');
    },

    // ==================== STYLES & DOM ====================
    injectStyles() {
      if (document.getElementById('sobrecota-3d-styles')) return;
      const css = `
        body.in-3d-mode #cad-canvas,
        body.in-3d-mode .top-bar,
        body.in-3d-mode #left-rail-stack,
        body.in-3d-mode #left-tabs-dock,
        body.in-3d-mode #thumb-dock,
        body.in-3d-mode #cursor-hud,
        body.in-3d-mode #cursor-anchor-dot,
        body.in-3d-mode #cursor-select-dot,
        body.in-3d-mode #cursor-repeat-dot,
        body.in-3d-mode #cursor-stretch-dot,
        body.in-3d-mode #radial-menu,
        body.in-3d-mode #cmd-options-bar,
        body.in-3d-mode #measure-scrubber,
        body.in-3d-mode #layout-rail-stack,
        body.in-3d-mode #layout-dynamic-pill,
        body.in-3d-mode #layout-panel,
        body.in-3d-mode #pc-props-panel,
        body.in-3d-mode #entity-props-bar,
        body.in-3d-mode #status-group,
        body.in-3d-mode .bottom-row > .bar-group:first-child {
          display: none !important;
        }
        body.in-3d-mode .bottom-bar {
          pointer-events: none !important;
          z-index: 360 !important;
        }
        body.in-3d-mode #space-tabs {
          pointer-events: auto !important;
          margin: 0 auto;
        }

        #cad3d-root {
          position: fixed;
          inset: 0;
          z-index: 280;
          background: #1a1d24;
          display: none;
          overflow: hidden;
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif;
          color: #f1f5f9;
          user-select: none;
          -webkit-user-select: none;
          touch-action: none;
        }
        #cad3d-root.open { display: block; }
        #cad3d-gl, #cad3d-hud {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
        }
        #cad3d-hud { pointer-events: auto; cursor: crosshair; }

        .r3d-topbar {
          position: absolute;
          top: max(10px, env(safe-area-inset-top));
          left: 12px;
          right: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          pointer-events: none;
          z-index: 310;
          flex-wrap: wrap;
        }
        .r3d-group {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: rgba(24, 26, 32, 0.90);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255, 255, 255, 0.11);
          border-radius: 12px;
          padding: 4px 6px;
          pointer-events: auto;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42);
        }
        .r3d-gb-popup {
          position: fixed;
          z-index: 380;
          display: none;
          align-items: center;
          gap: 6px;
          background: rgba(20, 22, 28, 0.96);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(196, 123, 94, 0.72);
          border-radius: 9px;
          padding: 5px 8px;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
          font-size: 11px;
          color: #f1f5f9;
        }
        .r3d-gb-popup.open { display: flex; }
        .r3d-gb-popup input {
          width: 72px;
          background: #111318;
          border: 1px solid rgba(255,255,255,0.16);
          border-radius: 6px;
          color: #fff;
          padding: 3px 6px;
          font-size: 12px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          outline: none;
        }
        .r3d-popover {
          position: fixed;
          z-index: 375;
          display: none;
          flex-direction: column;
          gap: 8px;
          width: 248px;
          background: rgba(24, 26, 32, 0.96);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 13px;
          padding: 11px;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.58);
          font-size: 11.5px;
          color: #f1f5f9;
        }
        .r3d-popover.open { display: flex; animation: applePopIn 0.15s cubic-bezier(0.22, 1.35, 0.36, 1); }
        .r3d-btn {
          height: 29px;
          padding: 0 9px;
          border-radius: 8px;
          border: 1px solid transparent;
          background: transparent;
          color: #cbd5e1;
          font-size: 11.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
          transition: background 0.14s, border-color 0.14s, color 0.14s;
        }
        .r3d-btn:hover { background: rgba(255, 255, 255, 0.09); color: #fff; }
        .r3d-btn.active {
          background: rgba(196, 123, 94, 0.28);
          border-color: rgba(196, 123, 94, 0.72);
          color: #ffe4d6;
        }
        .r3d-btn.accent { background: #c47b5e; color: #fff; }
        .r3d-btn.accent:hover { background: #d4896c; }
        .r3d-sep { width: 1px; height: 18px; background: rgba(255,255,255,0.11); margin: 0 2px; }

        .r3d-palette {
          position: absolute;
          top: 62px;
          left: 12px;
          bottom: 92px;
          width: 68px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          padding: 6px;
          background: rgba(24, 26, 32, 0.90);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255, 255, 255, 0.11);
          border-radius: 14px;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
          overflow-y: auto;
          z-index: 310;
        }
        .r3d-palette::-webkit-scrollbar { width: 0; }
        .r3d-tool-sec {
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #64748b;
          text-align: center;
          margin-top: 4px;
        }
        .r3d-tool {
          width: 100%;
          min-height: 46px;
          border-radius: 9px;
          border: 1px solid transparent;
          background: rgba(255, 255, 255, 0.03);
          color: #cbd5e1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          cursor: pointer;
          padding: 4px 2px;
          font-size: 9.5px;
          font-weight: 600;
          transition: all 0.14s;
        }
        .r3d-tool svg { width: 18px; height: 18px; stroke: currentColor; fill: none; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
        .r3d-tool:hover { background: rgba(255, 255, 255, 0.09); color: #fff; }
        .r3d-tool.active { background: rgba(196, 123, 94, 0.28); border-color: #c47b5e; color: #fff; }

        .r3d-inspector {
          position: absolute;
          top: 62px;
          right: 12px;
          width: 226px;
          max-height: calc(100vh - 156px);
          overflow-y: auto;
          background: rgba(24, 26, 32, 0.92);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(255, 255, 255, 0.11);
          border-radius: 14px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
          z-index: 310;
          font-size: 11.5px;
        }
        .r3d-inspector.collapsed { display: none; }
        .r3d-sec-title {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #94a3b8;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          padding-bottom: 4px;
        }
        .r3d-field-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 5px; }
        .r3d-field { display: flex; flex-direction: column; gap: 2px; }
        .r3d-field label { font-size: 9.5px; color: #94a3b8; font-weight: 600; }
        .r3d-input {
          width: 100%;
          background: #13151b;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 6px;
          color: #f8fafc;
          padding: 4px 6px;
          font-size: 11.5px;
          font-variant-numeric: tabular-nums;
          outline: none;
        }
        .r3d-input:focus { border-color: #c47b5e; }
        .r3d-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .r3d-check { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #cbd5e1; cursor: pointer; }
        .r3d-check input { accent-color: #c47b5e; cursor: pointer; }
        .r3d-layer-item {
          display: flex; align-items: center; justify-content: space-between; gap: 6px;
          padding: 4px 6px; border-radius: 7px; background: rgba(255,255,255,0.03);
          font-size: 11px; cursor: pointer;
        }
        .r3d-layer-item:hover { background: rgba(255,255,255,0.08); }
        .r3d-swatch { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
        .r3d-link-pill {
          display: inline-flex; align-items: center; gap: 4px; font-size: 10px; font-weight: 700;
          padding: 2px 6px; border-radius: 6px; background: rgba(56,189,248,0.16); color: #7dd3fc;
        }
        .r3d-warn-pill {
          font-size: 10px; padding: 4px 6px; border-radius: 6px;
          background: rgba(245,158,11,0.16); color: #fcd34d; border: 1px solid rgba(245,158,11,0.35);
        }

        .r3d-cmdbar {
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: 50px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          pointer-events: none;
          z-index: 310;
          flex-wrap: wrap;
        }
        .r3d-cmd-box {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(20, 22, 28, 0.92);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.13);
          border-radius: 10px;
          padding: 4px 10px;
          pointer-events: auto;
          min-width: min(360px, 62vw);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
        }
        .r3d-cmd-prompt { font-size: 11px; font-weight: 700; color: #c47b5e; white-space: nowrap; }
        #r3d-cmd-input {
          flex: 1; background: transparent; border: none; color: #f8fafc;
          font-size: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          outline: none; min-width: 100px;
        }
        .r3d-status-pills {
          display: inline-flex; align-items: center; gap: 4px;
          background: rgba(20, 22, 28, 0.90); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.11); border-radius: 10px; padding: 3px 6px; pointer-events: auto;
        }
        .r3d-coords { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; color: #94a3b8; padding: 0 6px; white-space: nowrap; }
        @media (max-width: 760px) { .r3d-inspector { width: 196px; } .r3d-palette { width: 58px; } }
      `;
      const style = document.createElement('style');
      style.id = 'sobrecota-3d-styles';
      style.textContent = css;
      document.head.appendChild(style);
    },

    buildDOM() {
      const root = document.createElement('div');
      root.id = 'cad3d-root';
      root.innerHTML = `
        <canvas id="cad3d-gl"></canvas>
        <canvas id="cad3d-hud"></canvas>

        <div class="r3d-topbar">
          <div class="r3d-group">
            <button class="r3d-btn active" id="r3d-btn-single" title="Vista única (V)">1 Vista</button>
            <button class="r3d-btn" id="r3d-btn-quad" title="4 Vistas (V)">4 Vistas</button>
            <div class="r3d-sep"></div>
            <button class="r3d-btn active" data-r3d-cam="persp" title="Perspectiva (1)">Persp</button>
            <button class="r3d-btn" data-r3d-cam="top" title="Superior (2)">Sup</button>
            <button class="r3d-btn" data-r3d-cam="front" title="Frontal (3)">Front</button>
            <button class="r3d-btn" data-r3d-cam="right" title="Derecha (4)">Der</button>
            <button class="r3d-btn" id="r3d-btn-zext" title="Zoom Extensión (Z)">⊞</button>
          </div>

          <div class="r3d-group">
            <button class="r3d-btn" data-r3d-disp="wireframe" title="Alámbrico (W)">Wire</button>
            <button class="r3d-btn" data-r3d-disp="shaded" title="Sombreado (S)">Shaded</button>
            <button class="r3d-btn active" data-r3d-disp="ghosted" title="Semitransparente (G)">Ghosted</button>
            <button class="r3d-btn" data-r3d-disp="arctic" title="Maqueta Blanca Arctic (A)">Arctic</button>
          </div>

          <div class="r3d-group">
            <button class="r3d-btn accent" id="r3d-btn-automuros" title="Generar sólidos 3D desde contornos 2D">⚡ Auto-3D ▾</button>
            <button class="r3d-btn" id="r3d-btn-make2d" title="Proyectar vistas 2D (Visible / Ocultas)">Make2D ▾</button>
            <button class="r3d-btn" id="r3d-btn-undo" title="Deshacer (Ctrl+Z)">↶</button>
            <button class="r3d-btn" id="r3d-btn-redo" title="Rehacer (Ctrl+Y)">↷</button>
            <button class="r3d-btn active" id="r3d-btn-insp" title="Inspector 3D">◫</button>
          </div>
        </div>

        <!-- Compact Contextual Popover: Generar 3D desde 2D -->
        <div class="r3d-popover" id="r3d-auto3d-pop">
          <div class="r3d-sec-title"><span>Generar 3D desde 2D</span></div>
          <div class="r3d-field">
            <label>Origen</label>
            <select id="r3d-a3d-scope" class="r3d-input">
              <option value="all">Todos los contornos válidos</option>
              <option value="layer">Solo capa activa</option>
              <option value="selection">Selección actual</option>
            </select>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div class="r3d-field"><label>Altura (m)</label><input type="number" id="r3d-a3d-h" class="r3d-input" value="2.80" step="0.1" min="0.05" /></div>
            <div class="r3d-field"><label>Elevación Z (m)</label><input type="number" id="r3d-a3d-z" class="r3d-input" value="0.00" step="0.1" /></div>
          </div>
          <label class="r3d-check"><input type="checkbox" id="r3d-a3d-link" checked /> Vincular al dibujo 2D</label>
          <label class="r3d-check"><input type="checkbox" id="r3d-a3d-skip" checked /> Ignorar contornos ya extruidos</label>
          <label class="r3d-check"><input type="checkbox" id="r3d-a3d-holes" checked /> Detectar huecos interiores</label>
          <button class="r3d-btn accent" id="r3d-a3d-run" style="justify-content:center;width:100%;">Generar sólidos</button>
        </div>

        <!-- Compact Contextual Popover: Make2D Arquitectónico -->
        <div class="r3d-popover" id="r3d-make2d-pop">
          <div class="r3d-sec-title"><span>Make2D · Documentación</span></div>
          <div class="r3d-field">
            <label>Vista ortográfica</label>
            <select id="r3d-m2d-view" class="r3d-input">
              <option value="current">Vista actual</option>
              <option value="top">Planta (Superior)</option>
              <option value="front">Elevación Frontal</option>
              <option value="back">Elevación Posterior</option>
              <option value="right">Elevación Derecha</option>
              <option value="left">Elevación Izquierda</option>
            </select>
          </div>
          <label class="r3d-check"><input type="checkbox" id="r3d-m2d-hidden" checked /> Separar ocultas (MAKE2D-OCULTAS)</label>
          <label class="r3d-check"><input type="checkbox" id="r3d-m2d-dedup" checked /> Eliminar aristas duplicadas</label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div class="r3d-field"><label>Origen X (auto)</label><input type="number" id="r3d-m2d-ox" class="r3d-input" placeholder="Auto" step="1" /></div>
            <div class="r3d-field"><label>Origen Y (auto)</label><input type="number" id="r3d-m2d-oy" class="r3d-input" placeholder="Auto" step="1" /></div>
          </div>
          <button class="r3d-btn accent" id="r3d-m2d-run" style="justify-content:center;width:100%;">Generar Make2D</button>
        </div>

        <div class="r3d-gb-popup" id="r3d-gb-popup">
          <span id="r3d-gb-lbl" style="color:#c47b5e;font-weight:700;">ΔX</span>
          <input type="number" id="r3d-gb-inp" step="0.1" placeholder="0.00" />
          <span id="r3d-gb-unit" style="color:#94a3b8;font-size:10px;">m</span>
        </div>

        <div class="r3d-palette">
          <div class="r3d-tool-sec">Nav</div>
          <button class="r3d-tool active" data-r3d-tool="select" title="Seleccionar + Gumball (Esc)">
            <svg viewBox="0 0 24 24"><path d="M5 3l14 9-6 2-3 7-5-18z"/></svg>
            <span>Selec</span>
          </button>

          <div class="r3d-tool-sec">Sólidos</div>
          <button class="r3d-tool" data-r3d-tool="extrude" title="Extruir Curva 2D (E)">
            <svg viewBox="0 0 24 24"><path d="M4 17l8 4 8-4"/><path d="M4 17V9l8 4v8"/><path d="M20 17V9l-8 4"/><path d="M12 3v6m-3-3l3-3 3 3"/></svg>
            <span>Extruir</span>
          </button>
          <button class="r3d-tool" data-r3d-tool="box" title="Caja / Volumen 3D (B)">
            <svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>
            <span>Caja</span>
          </button>
          <button class="r3d-tool" data-r3d-tool="cylinder" title="Cilindro / Pilar (C)">
            <svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.66 3.13 3 7 3s7-1.34 7-3V6"/></svg>
            <span>Cilindro</span>
          </button>
          <button class="r3d-tool" data-r3d-tool="slab" title="Losa / Polígono Extruido (L)">
            <svg viewBox="0 0 24 24"><polygon points="3,10 12,5 21,10 12,15"/><path d="M3 10v4l9 5 9-5v-4"/></svg>
            <span>Losa</span>
          </button>

          <div class="r3d-tool-sec">Editar</div>
          <button class="r3d-tool" data-r3d-tool="move" title="Mover 3D (M)">
            <svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20M12 2l-3 3m3-3l3 3M12 22l-3-3m3 3l3-3M2 12l3-3m-3 3l3 3M22 12l-3-3m3 3l-3 3"/></svg>
            <span>Mover</span>
          </button>
          <button class="r3d-tool" data-r3d-tool="rotate" title="Rotar Z (R)">
            <svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><polyline points="21 3 21 8 16 8"/></svg>
            <span>Rotar</span>
          </button>
          <button class="r3d-tool" data-r3d-tool="copy" title="Copiar 3D (CO)">
            <svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/></svg>
            <span>Copiar</span>
          </button>
          <button class="r3d-tool" data-r3d-tool="booldiff" title="Booleana Diferencia (A - B)">
            <svg viewBox="0 0 24 24"><rect x="3" y="3" width="11" height="11" rx="1"/><rect x="10" y="10" width="11" height="11" rx="1" stroke-dasharray="3 2"/></svg>
            <span>Restar</span>
          </button>
          <button class="r3d-tool" data-r3d-tool="boolunion" title="Booleana Unión (A + B)">
            <svg viewBox="0 0 24 24"><path d="M4 4h10v6h6v10H10v-6H4V4z"/></svg>
            <span>Unir</span>
          </button>
          <button class="r3d-tool" id="r3d-tool-delete" title="Borrar selección (Del)">
            <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
            <span>Borrar</span>
          </button>
        </div>

        <aside class="r3d-inspector" id="r3d-inspector">
          <div>
            <div class="r3d-sec-title">
              <span>Objeto 3D</span>
              <span id="r3d-sel-badge" style="color:#c47b5e;">0 sel.</span>
            </div>
            <div id="r3d-obj-props" style="display:flex;flex-direction:column;gap:7px;margin-top:6px;">
              <div style="color:#64748b;font-size:11px;">Selecciona un sólido o curva 2D para editar sus dimensiones o usar el Gumball.</div>
            </div>
          </div>

          <div>
            <div class="r3d-sec-title">
              <span>CPlane (Nivel Z)</span>
              <span id="r3d-cplane-lbl" style="color:#38bdf8;">Z = 0.00 m</span>
            </div>
            <div class="r3d-row" style="margin-top:6px;">
              <input type="number" id="r3d-cplane-z" class="r3d-input" value="0" step="0.2" style="width:74px;" />
              <button class="r3d-btn" id="r3d-cp-0" style="height:24px;padding:0 6px;font-size:10px;background:rgba(255,255,255,0.06);">0m</button>
              <button class="r3d-btn" id="r3d-cp-28" style="height:24px;padding:0 6px;font-size:10px;background:rgba(255,255,255,0.06);">2.8m</button>
              <button class="r3d-btn" id="r3d-cp-56" style="height:24px;padding:0 6px;font-size:10px;background:rgba(255,255,255,0.06);">5.6m</button>
            </div>
          </div>

          <div>
            <div class="r3d-sec-title">
              <span>Plano de Corte (Clip)</span>
              <input type="checkbox" id="r3d-clip-on" style="accent-color:#c47b5e;cursor:pointer;" />
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
              <div class="r3d-row">
                <select id="r3d-clip-axis" class="r3d-input" style="width:82px;">
                  <option value="z" selected>Corte Z</option>
                  <option value="x">Corte X</option>
                  <option value="y">Corte Y</option>
                </select>
                <span id="r3d-clip-val" style="font-family:monospace;color:#cbd5e1;font-size:11px;">3.50 m</span>
              </div>
              <input type="range" id="r3d-clip-slider" min="-15" max="15" step="0.1" value="3.5" style="width:100%;accent-color:#c47b5e;" />
              <button class="r3d-btn" id="r3d-btn-section2d" style="justify-content:center;width:100%;height:26px;font-size:10.5px;background:rgba(196,123,94,0.18);border-color:rgba(196,123,94,0.45);color:#ffe4d6;" title="Intersectar el plano de corte con los sólidos y generar corte 2D con Hatch">✂ Generar Corte 2D</button>
            </div>
          </div>

          <div>
            <div class="r3d-sec-title">
              <span>Capas</span>
              <span style="font-size:9.5px;color:#64748b;">Sync 2D</span>
            </div>
            <div id="r3d-layers-list" style="display:flex;flex-direction:column;gap:4px;margin-top:6px;"></div>
          </div>
        </aside>

        <div class="r3d-cmdbar">
          <div class="r3d-cmd-box">
            <span class="r3d-cmd-prompt" id="r3d-cmd-prompt">Comando ›</span>
            <input type="text" id="r3d-cmd-input" placeholder="Box, Extrude, Cylinder, Slab, BoolDiff, Section, Make2D..." autocomplete="off" spellcheck="false" />
          </div>
          <div class="r3d-status-pills">
            <button class="r3d-btn active" id="r3d-tog-grid" style="height:24px;padding:0 7px;font-size:10.5px;">GRID</button>
            <button class="r3d-btn active" id="r3d-tog-gumball" style="height:24px;padding:0 7px;font-size:10.5px;">GUMBALL</button>
            <button class="r3d-btn active" id="r3d-tog-osnap" style="height:24px;padding:0 7px;font-size:10.5px;">OSNAP 3D</button>
            <button class="r3d-btn" id="r3d-tog-ortho" style="height:24px;padding:0 7px;font-size:10.5px;">ORTHO</button>
            <span class="r3d-coords" id="r3d-coords">X: 0.00  Y: 0.00  Z: 0.00</span>
          </div>
        </div>
      `;
      document.body.appendChild(root);
      this.rootEl = root;
      this.glCanvas = root.querySelector('#cad3d-gl');
      this.hudCanvas = root.querySelector('#cad3d-hud');
      this.hud = this.hudCanvas.getContext('2d');
    },

    closeAllPopovers() {
      document.getElementById('r3d-auto3d-pop')?.classList.remove('open');
      document.getElementById('r3d-make2d-pop')?.classList.remove('open');
      this.closeGumballNumericPopup();
    },

    togglePopover(btnId, popId) {
      const btn = document.getElementById(btnId), pop = document.getElementById(popId);
      if (!btn || !pop) return;
      const wasOpen = pop.classList.contains('open');
      this.closeAllPopovers();
      if (wasOpen) return;
      const r = btn.getBoundingClientRect();
      pop.classList.add('open');
      const pw = pop.offsetWidth || 248;
      pop.style.left = Math.max(12, Math.min(window.innerWidth - pw - 12, r.right - pw)) + 'px';
      pop.style.top = (r.bottom + 8) + 'px';
    },

    // ==================== WEBGL INIT ====================
    initWebGL() {
      const gl = this.glCanvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true })
              || this.glCanvas.getContext('experimental-webgl');
      if (!gl) {
        this.bridge.showToast('WebGL no disponible en este navegador');
        return;
      }
      this.gl = gl;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('CAD3D Shader error:', gl.getShaderInfoLog(s));
        return s;
      };
      const link = (vs, fs) => {
        const p = gl.createProgram();
        gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
        gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
        gl.linkProgram(p);
        return p;
      };

      const solidVS = `
        attribute vec3 aPos;
        attribute vec3 aNorm;
        uniform mat4 uVP;
        varying vec3 vNorm;
        varying vec3 vWorldPos;
        void main() {
          vNorm = aNorm;
          vWorldPos = aPos;
          gl_Position = uVP * vec4(aPos, 1.0);
        }
      `;
      const solidFS = `
        precision mediump float;
        varying vec3 vNorm;
        varying vec3 vWorldPos;
        uniform vec4 uColor;
        uniform vec4 uClipPlane;
        uniform int uArctic;
        void main() {
          if (uClipPlane.w > 0.5) {
            float d = dot(vWorldPos, uClipPlane.xyz) - (uClipPlane.w - 1000.0);
            if (d > 0.0) discard;
          }
          vec3 n = normalize(vNorm);
          if (!gl_FrontFacing) n = -n;
          vec3 l1 = normalize(vec3(0.45, 0.35, 0.82));
          vec3 l2 = normalize(vec3(-0.6, -0.4, 0.35));
          float diff1 = max(dot(n, l1), 0.0);
          float diff2 = max(dot(n, l2), 0.0);
          float hemi = 0.5 + 0.5 * n.z;
          vec3 base = uColor.rgb;
          if (uArctic == 1) {
            float ao = clamp(0.68 + 0.06 * vWorldPos.z, 0.62, 0.96);
            float shade = (0.58 + 0.28 * diff1 + 0.14 * hemi) * ao;
            gl_FragColor = vec4(base * shade, uColor.a);
          } else {
            float shade = 0.36 + 0.48 * diff1 + 0.18 * diff2 + 0.12 * hemi;
            gl_FragColor = vec4(base * shade, uColor.a);
          }
        }
      `;
      const lineVS = `
        attribute vec3 aPos;
        uniform mat4 uVP;
        uniform float uDepthBias;
        varying vec3 vWorldPos;
        void main() {
          vWorldPos = aPos;
          vec4 p = uVP * vec4(aPos, 1.0);
          p.z -= uDepthBias * p.w;
          gl_Position = p;
        }
      `;
      const lineFS = `
        precision mediump float;
        varying vec3 vWorldPos;
        uniform vec4 uColor;
        uniform vec4 uClipPlane;
        void main() {
          if (uClipPlane.w > 0.5) {
            float d = dot(vWorldPos, uClipPlane.xyz) - (uClipPlane.w - 1000.0);
            if (d > 0.0) discard;
          }
          gl_FragColor = uColor;
        }
      `;

      this.progSolid = link(solidVS, solidFS);
      this.progLine = link(lineVS, lineFS);
      this.vbo = gl.createBuffer();
      this.nbo = gl.createBuffer();
    },

    resize() {
      if (!this.glCanvas || !this.hudCanvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth, h = window.innerHeight;
      this.glCanvas.width = Math.round(w * dpr);
      this.glCanvas.height = Math.round(h * dpr);
      this.hudCanvas.width = Math.round(w * dpr);
      this.hudCanvas.height = Math.round(h * dpr);
      this.hud.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.requestRender();
    },

    // ==================== VIEWPORTS & CAMERAS ====================
    getViewportRects() {
      const w = window.innerWidth, h = window.innerHeight;
      if (this.layoutMode === 'single') return [{ id: this.activeViewport, x: 0, y: 0, w, h }];
      const hw = Math.floor(w / 2), hh = Math.floor(h / 2);
      return [
        { id: 'top',   x: 0,  y: 0,  w: hw,     h: hh },
        { id: 'persp', x: hw, y: 0,  w: w - hw, h: hh },
        { id: 'front', x: 0,  y: hh, w: hw,     h: h - hh },
        { id: 'right', x: hw, y: hh, w: w - hw, h: h - hh }
      ];
    },

    getViewportAt(sx, sy) {
      for (const vp of this.getViewportRects()) {
        if (sx >= vp.x && sx <= vp.x + vp.w && sy >= vp.y && sy <= vp.y + vp.h) return vp;
      }
      return this.getViewportRects()[0];
    },

    getCameraMatrices(vpId, vpW, vpH) {
      const cam = this.cameras[vpId];
      const aspect = Math.max(0.1, vpW / Math.max(1, vpH));
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
      const eye = [
        cam.target[0] + cam.dist * cp * sy,
        cam.target[1] - cam.dist * cp * cy,
        cam.target[2] + cam.dist * sp
      ];
      const up = vpId === 'top' ? [0, 1, 0] : [0, 0, 1];
      const view = m4.lookAt(eye, cam.target, up);
      let proj;
      if (cam.type === 'persp') proj = m4.perspective(cam.fov * Math.PI / 180, aspect, 0.05, 800);
      else {
        const s = cam.size || 12;
        proj = m4.ortho(-s * aspect, s * aspect, -s, s, -500, 500);
      }
      const vp = m4.mul(proj, view);
      const invVP = m4.invert(vp);
      return { eye, view, proj, vp, invVP };
    },

    projectToViewport(worldPt, vp, vpMat) {
      const ndc = m4.transformPoint(vpMat, worldPt);
      return {
        x: vp.x + (ndc[0] * 0.5 + 0.5) * vp.w,
        y: vp.y + (0.5 - ndc[1] * 0.5) * vp.h,
        z: ndc[2], w: ndc[3]
      };
    },

    screenToRay(sx, sy, vp) {
      const { invVP } = this.getCameraMatrices(vp.id, vp.w, vp.h);
      const nx = ((sx - vp.x) / vp.w) * 2 - 1;
      const ny = 1 - ((sy - vp.y) / vp.h) * 2;
      const pNear = m4.transformPoint(invVP, [nx, ny, -1]);
      const pFar  = m4.transformPoint(invVP, [nx, ny, 1]);
      const ro = [pNear[0], pNear[1], pNear[2]];
      const rd = v3.norm(v3.sub([pFar[0], pFar[1], pFar[2]], ro));
      return { ro, rd };
    },

    zoomExtents(onlyVpId) {
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      const expand = (x, y, z) => {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      };
      for (const e of this.ensure3dArray()) {
        if (this.hidden3dIds.has(e.id)) continue;
        const m = this.getMesh(e);
        expand(...m.bbox.min); expand(...m.bbox.max);
      }
      for (const e of (this.state.entities || [])) {
        const c = extract2DCurvePoints(e);
        if (c) c.pts.forEach(p => expand(p.x, p.y, e.elevation || 0));
      }
      if (!isFinite(minX)) { minX = -5; maxX = 5; minY = -5; maxY = 5; minZ = 0; maxZ = 3; }
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
      const radius = Math.max(3, Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) * 0.6);
      const ids = onlyVpId ? [onlyVpId] : ['persp', 'top', 'front', 'right'];
      for (const id of ids) {
        const cam = this.cameras[id];
        cam.target = [cx, cy, cz];
        if (cam.type === 'persp') cam.dist = Math.max(5, radius * 2.1);
        else cam.size = Math.max(4, radius * 1.15);
      }
      this.requestRender();
    },

    // ==================== RENDER LOOP ====================
    requestRender() {
      this.needsRender = true;
      if (!this.rafId) {
        this.rafId = requestAnimationFrame(() => {
          this.rafId = null;
          if (this.active && this.needsRender) {
            this.needsRender = false;
            this.render();
          }
        });
      }
    },

    getClipUniform() {
      if (!this.clip.enabled) return [0, 0, 1, 0];
      const sign = this.clip.flip ? -1 : 1;
      return [
        this.clip.axis === 'x' ? sign : 0,
        this.clip.axis === 'y' ? sign : 0,
        this.clip.axis === 'z' ? sign : 0,
        1000.0 + this.clip.pos * sign
      ];
    },

    render() {
      const gl = this.gl;
      if (!gl || !this.active) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = window.innerWidth, ch = window.innerHeight;
      const isArctic = this.displayMode === 'arctic';

      gl.enable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, this.glCanvas.width, this.glCanvas.height);
      gl.scissor(0, 0, this.glCanvas.width, this.glCanvas.height);
      if (isArctic) gl.clearColor(0.145, 0.16, 0.20, 1.0);
      else gl.clearColor(0.102, 0.114, 0.141, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      this.hud.clearRect(0, 0, cw, ch);

      for (const vp of this.getViewportRects()) {
        const glX = Math.round(vp.x * dpr);
        const glY = Math.round((ch - (vp.y + vp.h)) * dpr);
        const glW = Math.round(vp.w * dpr);
        const glH = Math.round(vp.h * dpr);
        gl.viewport(glX, glY, glW, glH);
        gl.scissor(glX, glY, glW, glH);
        const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);
        this.renderViewportGL(vp, mats);
        this.renderViewportHUD(vp, mats);
      }
      gl.disable(gl.SCISSOR_TEST);
    },

    drawLinesGL(verts, color, vpMat, depthBias = 0, clipUniform = [0,0,1,0]) {
      const gl = this.gl;
      if (!verts || !verts.length) return;
      gl.useProgram(this.progLine);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progLine, 'uVP'), false, vpMat);
      gl.uniform4fv(gl.getUniformLocation(this.progLine, 'uColor'), color);
      gl.uniform1f(gl.getUniformLocation(this.progLine, 'uDepthBias'), depthBias);
      gl.uniform4fv(gl.getUniformLocation(this.progLine, 'uClipPlane'), clipUniform);
      const aPos = gl.getAttribLocation(this.progLine, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, verts instanceof Float32Array ? verts : new Float32Array(verts), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.LINES, 0, verts.length / 3);
    },

    drawTrisGL(posArr, normArr, color, vpMat, clipUniform, arcticFlag) {
      const gl = this.gl;
      if (!posArr || !posArr.length) return;
      gl.useProgram(this.progSolid);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.progSolid, 'uVP'), false, vpMat);
      gl.uniform4fv(gl.getUniformLocation(this.progSolid, 'uColor'), color);
      gl.uniform4fv(gl.getUniformLocation(this.progSolid, 'uClipPlane'), clipUniform);
      gl.uniform1i(gl.getUniformLocation(this.progSolid, 'uArctic'), arcticFlag ? 1 : 0);

      const aPos = gl.getAttribLocation(this.progSolid, 'aPos');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, posArr, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

      const aNorm = gl.getAttribLocation(this.progSolid, 'aNorm');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.nbo);
      gl.bufferData(gl.ARRAY_BUFFER, normArr, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aNorm);
      gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, posArr.length / 3);
    },

    renderViewportGL(vp, mats) {
      const gl = this.gl;
      const vpMat = mats.vp;
      const clipU = this.getClipUniform();
      const disp = (this.layoutMode === 'quad' && vp.id !== 'persp') ? 'wireframe' : this.displayMode;

      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);

      // 1. Per-Viewport CPlane Grid + XYZ Axes
      if (this.showGrid) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        const z = this.cplaneZ;
        const gMinor = [], gMajor = [];
        const extent = 20;
        if (vp.id === 'front') {
          for (let i = -extent; i <= extent; i++) {
            if (i === 0) continue;
            const target = (i % 5 === 0) ? gMajor : gMinor;
            target.push(i, 0, -extent, i, 0, extent, -extent, 0, i, extent, 0, i);
          }
          this.drawLinesGL(gMinor, [1, 1, 1, 0.055], vpMat);
          this.drawLinesGL(gMajor, [1, 1, 1, 0.13], vpMat);
          this.drawLinesGL([-extent, 0, 0, extent, 0, 0], [0.92, 0.30, 0.30, 0.78], vpMat, 0.0002);
          this.drawLinesGL([0, 0, -extent, 0, 0, extent], [0.25, 0.62, 0.98, 0.78], vpMat, 0.0002);
        } else if (vp.id === 'right') {
          for (let i = -extent; i <= extent; i++) {
            if (i === 0) continue;
            const target = (i % 5 === 0) ? gMajor : gMinor;
            target.push(0, i, -extent, 0, i, extent, 0, -extent, i, 0, extent, i);
          }
          this.drawLinesGL(gMinor, [1, 1, 1, 0.055], vpMat);
          this.drawLinesGL(gMajor, [1, 1, 1, 0.13], vpMat);
          this.drawLinesGL([0, -extent, 0, 0, extent, 0], [0.22, 0.80, 0.42, 0.78], vpMat, 0.0002);
          this.drawLinesGL([0, 0, -extent, 0, 0, extent], [0.25, 0.62, 0.98, 0.78], vpMat, 0.0002);
        } else {
          for (let i = -extent; i <= extent; i++) {
            if (i === 0) continue;
            const target = (i % 5 === 0) ? gMajor : gMinor;
            target.push(i, -extent, z, i, extent, z, -extent, i, z, extent, i, z);
          }
          this.drawLinesGL(gMinor, [1, 1, 1, 0.06], vpMat);
          this.drawLinesGL(gMajor, [1, 1, 1, 0.14], vpMat);
          this.drawLinesGL([-extent, 0, z, extent, 0, z], [0.92, 0.30, 0.30, 0.78], vpMat, 0.0002);
          this.drawLinesGL([0, -extent, z, 0, extent, z], [0.22, 0.80, 0.42, 0.78], vpMat, 0.0002);
          this.drawLinesGL([0, 0, z, 0, 0, z + 4], [0.25, 0.62, 0.98, 0.78], vpMat, 0.0002);
        }
        gl.disable(gl.BLEND);
      }

      // 2. Render 2D Entities on XY plane
      const ent2dVertsByColor = new Map();
      const sel2dVerts = [];
      for (const e of (this.state.entities || [])) {
        const lay = this.bridge.getLayer(e.layerId);
        if (lay && (!lay.visible || lay.frozen)) continue;
        const curve = extract2DCurvePoints(e);
        if (!curve || curve.pts.length < 2) continue;
        const z = e.elevation || 0;
        const isSel = this.selected2dIds.has(e.id);
        const colKey = isSel ? '__SEL__' : (e.color || (lay && lay.color) || '#94a3b8');
        const arr = isSel ? sel2dVerts : (ent2dVertsByColor.get(colKey) || []);
        if (!isSel && !ent2dVertsByColor.has(colKey)) ent2dVertsByColor.set(colKey, arr);
        const pts = curve.pts;
        for (let i = 0; i < pts.length - 1; i++) arr.push(pts[i].x, pts[i].y, z, pts[i + 1].x, pts[i + 1].y, z);
        if (curve.closed && pts.length >= 3) arr.push(pts[pts.length - 1].x, pts[pts.length - 1].y, z, pts[0].x, pts[0].y, z);
      }
      for (const [hex, verts] of ent2dVertsByColor.entries()) {
        const rgb = hexToRgb01(hex);
        this.drawLinesGL(verts, [rgb[0], rgb[1], rgb[2], 0.82], vpMat, 0.0004, clipU);
      }
      if (sel2dVerts.length) this.drawLinesGL(sel2dVerts, [0.98, 0.78, 0.25, 1.0], vpMat, 0.0008, clipU);

      // 3. Render 3D Solids
      const solids = this.ensure3dArray().filter(e => {
        if (this.hidden3dIds.has(e.id)) return false;
        const lay = this.bridge.getLayer(e.layerId);
        return !lay || (lay.visible && !lay.frozen);
      });

      const renderSolid = (ent, isPreview = false) => {
        const mesh = isPreview ? buildSolidMesh(ent) : this.getMesh(ent);
        const isSel = !isPreview && this.selected3dIds.has(ent.id);
        const lay = this.bridge.getLayer(ent.layerId);
        const hex = ent.color || (lay && lay.color) || '#cbd5e1';
        let rgb = disp === 'arctic' ? [0.92, 0.93, 0.95] : hexToRgb01(hex);
        if (isSel) rgb = [0.92, 0.65, 0.45];
        if (isPreview) rgb = [0.77, 0.48, 0.37];

        if (disp !== 'wireframe' && mesh.tris.length) {
          const pos = new Float32Array(mesh.tris.length * 9);
          const norm = new Float32Array(mesh.tris.length * 9);
          let k = 0;
          for (const t of mesh.tris) {
            const n = v3.norm(v3.cross(v3.sub(t[1], t[0]), v3.sub(t[2], t[0])));
            for (let vi = 0; vi < 3; vi++) {
              pos[k] = t[vi][0]; norm[k] = n[0]; k++;
              pos[k] = t[vi][1]; norm[k] = n[1]; k++;
              pos[k] = t[vi][2]; norm[k] = n[2]; k++;
            }
          }
          if (disp === 'ghosted' || isPreview) {
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            gl.depthMask(false);
            this.drawTrisGL(pos, norm, [rgb[0], rgb[1], rgb[2], isPreview ? 0.38 : 0.44], vpMat, clipU, false);
            gl.depthMask(true);
            gl.disable(gl.BLEND);
          } else {
            this.drawTrisGL(pos, norm, [rgb[0], rgb[1], rgb[2], 1.0], vpMat, clipU, disp === 'arctic');
          }
        }

        if (mesh.edges.length) {
          const ev = new Float32Array(mesh.edges.length * 6);
          let ek = 0;
          for (const [a, b] of mesh.edges) {
            ev[ek++] = a[0]; ev[ek++] = a[1]; ev[ek++] = a[2];
            ev[ek++] = b[0]; ev[ek++] = b[1]; ev[ek++] = b[2];
          }
          const edgeCol = isSel
            ? [1.0, 0.85, 0.35, 1.0]
            : (isPreview ? [0.95, 0.62, 0.46, 1.0] : (disp === 'arctic' ? [0.15, 0.18, 0.24, 0.88] : [0.85, 0.90, 0.98, disp === 'wireframe' ? 0.92 : 0.62]));
          this.drawLinesGL(ev, edgeCol, vpMat, 0.0006, clipU);
        }
      };

      for (const s of solids) renderSolid(s, false);

      const prev = this.getToolPreviewEntity();
      if (prev) renderSolid(prev, true);
      if (this.tool === 'slab' && this.cmdData.pts && this.cmdData.pts.length) {
        const pts = this.cmdData.pts, lv = [];
        for (let i = 0; i < pts.length - 1; i++) lv.push(pts[i].x, pts[i].y, this.cplaneZ, pts[i + 1].x, pts[i + 1].y, this.cplaneZ);
        const last = pts[pts.length - 1];
        lv.push(last.x, last.y, this.cplaneZ, this.cursor3d[0], this.cursor3d[1], this.cplaneZ);
        this.drawLinesGL(lv, [0.96, 0.64, 0.44, 1.0], vpMat, 0.001);
      }
    },

    renderViewportHUD(vp, mats) {
      const ctx = this.hud;
      ctx.save();
      ctx.beginPath();
      ctx.rect(vp.x, vp.y, vp.w, vp.h);
      ctx.clip();

      if (this.layoutMode === 'quad') {
        ctx.strokeStyle = vp.id === this.activeViewport ? 'rgba(196, 123, 94, 0.85)' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = vp.id === this.activeViewport ? 2 : 1;
        ctx.strokeRect(vp.x + 0.5, vp.y + 0.5, vp.w - 1, vp.h - 1);
      }

      const isLeftCol = (this.layoutMode === 'single' || vp.x === 0);
      const isTopRow = (this.layoutMode === 'single' || vp.y === 0);
      const lx = vp.x + (isLeftCol ? 92 : 12);
      const ly = vp.y + (isTopRow ? 58 : 12);
      const cam = this.cameras[vp.id];
      const dispTxt = (this.layoutMode === 'quad' && vp.id !== 'persp') ? 'Wireframe' : (this.displayMode[0].toUpperCase() + this.displayMode.slice(1));
      const tag = `${cam.label}  |  ${dispTxt}`;
      ctx.font = '600 11px -apple-system, BlinkMacSystemFont, sans-serif';
      const tw = ctx.measureText(tag).width + 16;
      ctx.fillStyle = vp.id === this.activeViewport ? 'rgba(196, 123, 94, 0.25)' : 'rgba(20, 22, 28, 0.72)';
      ctx.strokeStyle = vp.id === this.activeViewport ? 'rgba(196, 123, 94, 0.75)' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(lx, ly, tw, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f1f5f9';
      ctx.fillText(tag, lx + 8, ly + 15);

      if (this.activeSnap3d && vp.id === this.activeViewport) {
        const sp = this.projectToViewport(this.activeSnap3d.pt, vp, mats.vp);
        if (sp.w > 0) {
          ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
          ctx.strokeRect(sp.x - 5, sp.y - 5, 10, 10);
          ctx.fillStyle = '#fbbf24'; ctx.font = '700 10px sans-serif';
          ctx.fillText(this.activeSnap3d.type, sp.x + 8, sp.y - 6);
        }
      }

      if (this.showGumball && this.tool === 'select' && (this.selected3dIds.size > 0 || this.selected2dIds.size > 0)) {
        const g = this.getGumballCenter();
        if (g) this.drawGumballHUD(ctx, g, vp, mats);
      }

      if (this.selBox3d && this.selBox3d.vp.id === vp.id) {
        const sb = this.selBox3d;
        const crossing = sb.x1 < sb.x0;
        const bx = Math.min(sb.x0, sb.x1), by = Math.min(sb.y0, sb.y1);
        const bw = Math.abs(sb.x1 - sb.x0), bh = Math.abs(sb.y1 - sb.y0);
        ctx.save();
        ctx.fillStyle = crossing ? 'rgba(34, 197, 94, 0.12)' : 'rgba(56, 189, 248, 0.12)';
        ctx.strokeStyle = crossing ? 'rgba(74, 222, 128, 0.92)' : 'rgba(56, 189, 248, 0.92)';
        ctx.lineWidth = 1.25;
        if (crossing) ctx.setLineDash([5, 4]);
        ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx + 0.5, by + 0.5, bw, bh);
        ctx.restore();
      }

      if (this.liveHudTag && vp.id === this.activeViewport) {
        const tg = this.liveHudTag;
        ctx.save();
        ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        const mw = ctx.measureText(tg.text).width + 14;
        const tx2 = Math.min(vp.x + vp.w - mw - 8, tg.x + 14);
        const ty2 = Math.max(vp.y + 8, tg.y - 26);
        ctx.fillStyle = 'rgba(20, 22, 28, 0.92)';
        ctx.strokeStyle = 'rgba(196, 123, 94, 0.85)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(tx2, ty2, mw, 21, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillText(tg.text, tx2 + 7, ty2 + 14);
        ctx.restore();
      }

      const isBottomRow = (this.layoutMode === 'single' || vp.y > 0);
      const tx = vp.x + (isLeftCol ? 98 : 28);
      const ty = vp.y + vp.h - (isBottomRow ? 108 : 26);
      this.drawTriad(ctx, tx, ty, mats.view);
      ctx.restore();
    },

    drawTriad(ctx, cx, cy, viewMat) {
      const len = 20;
      const axes = [
        { dir: [1, 0, 0], col: '#ef4444', lbl: 'X' },
        { dir: [0, 1, 0], col: '#22c55e', lbl: 'Y' },
        { dir: [0, 0, 1], col: '#38bdf8', lbl: 'Z' }
      ];
      ctx.font = '700 9.5px sans-serif';
      for (const a of axes) {
        const vx = viewMat[0]*a.dir[0] + viewMat[4]*a.dir[1] + viewMat[8]*a.dir[2];
        const vy = viewMat[1]*a.dir[0] + viewMat[5]*a.dir[1] + viewMat[9]*a.dir[2];
        const ex = cx + vx * len, ey = cy - vy * len;
        ctx.strokeStyle = a.col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = a.col;
        ctx.fillText(a.lbl, ex + (vx >= 0 ? 3 : -8), ey + (vy <= 0 ? 9 : -2));
      }
    },

    getGumballCenter() {
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      for (const id of this.selected3dIds) {
        const e = this.ensure3dArray().find(x => x.id === id);
        if (!e) continue;
        const b = this.getMesh(e).bbox;
        minX = Math.min(minX, b.min[0]); maxX = Math.max(maxX, b.max[0]);
        minY = Math.min(minY, b.min[1]); maxY = Math.max(maxY, b.max[1]);
        minZ = Math.min(minZ, b.min[2]); maxZ = Math.max(maxZ, b.max[2]);
      }
      for (const id of this.selected2dIds) {
        const e = (this.state.entities || []).find(x => x.id === id);
        const c = extract2DCurvePoints(e);
        if (!c) continue;
        const z = e.elevation || 0;
        for (const p of c.pts) {
          minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
          minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
          minZ = Math.min(minZ, z);   maxZ = Math.max(maxZ, z);
        }
      }
      if (!isFinite(minX)) return null;
      return [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2];
    },

    getGumballHandles(center, vp, mats) {
      const origin = this.projectToViewport(center, vp, mats.vp);
      if (origin.w <= 0) return null;
      const cam = this.cameras[vp.id];
      const worldLen = cam.type === 'persp' ? Math.max(0.5, v3.dist(mats.eye, center) * 0.14) : Math.max(0.5, (cam.size || 12) * 0.16);
      const px = this.projectToViewport([center[0] + worldLen, center[1], center[2]], vp, mats.vp);
      const py = this.projectToViewport([center[0], center[1] + worldLen, center[2]], vp, mats.vp);
      const pz = this.projectToViewport([center[0], center[1], center[2] + worldLen], vp, mats.vp);
      const sx = this.projectToViewport([center[0] + worldLen * 1.24, center[1], center[2]], vp, mats.vp);
      const sy = this.projectToViewport([center[0], center[1] + worldLen * 1.24, center[2]], vp, mats.vp);
      const sz = this.projectToViewport([center[0], center[1], center[2] + worldLen * 1.24], vp, mats.vp);
      const pe = this.projectToViewport([center[0], center[1], center[2] + worldLen * 0.58], vp, mats.vp);
      const pr = this.projectToViewport([center[0] + worldLen * 0.65, center[1] + worldLen * 0.65, center[2]], vp, mats.vp);
      return { origin, worldLen, x: px, y: py, z: pz, scaleX: sx, scaleY: sy, scaleZ: sz, extrude: pe, rotZ: pr };
    },

    drawGumballHUD(ctx, center, vp, mats) {
      const h = this.getGumballHandles(center, vp, mats);
      if (!h) return;
      const o = h.origin;
      const drawArrow = (end, col, id) => {
        const hot = this.hoveredGumball === id || (this.gumballDrag && this.gumballDrag.axis === id);
        ctx.strokeStyle = hot ? '#fde047' : col;
        ctx.fillStyle = hot ? '#fde047' : col;
        ctx.lineWidth = hot ? 3.5 : 2.5;
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(end.x, end.y); ctx.stroke();
        const ang = Math.atan2(end.y - o.y, end.x - o.x);
        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - Math.cos(ang - 0.35) * 11, end.y - Math.sin(ang - 0.35) * 11);
        ctx.lineTo(end.x - Math.cos(ang + 0.35) * 11, end.y - Math.sin(ang + 0.35) * 11);
        ctx.closePath(); ctx.fill();
      };
      const drawScaleSq = (pt, col, id) => {
        const hot = this.hoveredGumball === id || (this.gumballDrag && this.gumballDrag.axis === id);
        const sz = hot ? 5.5 : 4;
        ctx.fillStyle = hot ? '#fde047' : col;
        ctx.strokeStyle = '#14161c'; ctx.lineWidth = 1.2;
        ctx.fillRect(pt.x - sz, pt.y - sz, sz * 2, sz * 2);
        ctx.strokeRect(pt.x - sz, pt.y - sz, sz * 2, sz * 2);
      };

      ctx.save();
      ctx.strokeStyle = (this.hoveredGumball === 'rotZ') ? '#fde047' : 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = this.hoveredGumball === 'rotZ' ? 3 : 2;
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * (Math.PI * 0.5);
        const pt = this.projectToViewport([center[0] + Math.cos(a) * h.worldLen * 0.82, center[1] + Math.sin(a) * h.worldLen * 0.82, center[2]], vp, mats.vp);
        if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke(); ctx.restore();

      drawArrow(h.x, '#ef4444', 'x');
      drawArrow(h.y, '#22c55e', 'y');
      drawArrow(h.z, '#38bdf8', 'z');
      drawScaleSq(h.scaleX, '#ef4444', 'scaleX');
      drawScaleSq(h.scaleY, '#22c55e', 'scaleY');
      drawScaleSq(h.scaleZ, '#38bdf8', 'scaleZ');

      const hotE = this.hoveredGumball === 'extrude' || (this.gumballDrag && this.gumballDrag.axis === 'extrude');
      ctx.fillStyle = hotE ? '#fde047' : '#c47b5e';
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(h.extrude.x, h.extrude.y, hotE ? 6.5 : 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(o.x, o.y, 3.5, 0, Math.PI * 2); ctx.fill();
    },

    hitTestGumball(sx, sy, vp) {
      if (!this.showGumball || this.tool !== 'select') return null;
      const center = this.getGumballCenter();
      if (!center) return null;
      const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);
      const h = this.getGumballHandles(center, vp, mats);
      if (!h) return null;
      if (Math.hypot(sx - h.extrude.x, sy - h.extrude.y) < 12) return 'extrude';
      if (Math.hypot(sx - h.scaleX.x, sy - h.scaleX.y) < 11) return 'scaleX';
      if (Math.hypot(sx - h.scaleY.x, sy - h.scaleY.y) < 11) return 'scaleY';
      if (Math.hypot(sx - h.scaleZ.x, sy - h.scaleZ.y) < 11) return 'scaleZ';
      if (Math.hypot(sx - h.x.x, sy - h.x.y) < 14) return 'x';
      if (Math.hypot(sx - h.y.x, sy - h.y.y) < 14) return 'y';
      if (Math.hypot(sx - h.z.x, sy - h.z.y) < 14) return 'z';
      if (Math.hypot(sx - h.rotZ.x, sy - h.rotZ.y) < 16) return 'rotZ';
      return null;
    },

    // ==================== PICKING & OSNAP 3D ====================
    pick3DObject(sx, sy, vp) {
      const { ro, rd } = this.screenToRay(sx, sy, vp);
      let bestSolid = null, bestT = Infinity;
      for (const ent of this.ensure3dArray()) {
        if (this.hidden3dIds.has(ent.id)) continue;
        const lay = this.bridge.getLayer(ent.layerId);
        if (lay && (!lay.visible || lay.frozen)) continue;
        const mesh = this.getMesh(ent);
        for (const tri of mesh.tris) {
          const t = rayIntersectsTri(ro, rd, tri[0], tri[1], tri[2]);
          if (t !== null && t < bestT) { bestT = t; bestSolid = ent; }
        }
      }
      if (bestSolid) return { kind: '3d', ent: bestSolid, dist: bestT };

      const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);
      let best2d = null, bestPx = 14;
      for (const e of (this.state.entities || [])) {
        const lay = this.bridge.getLayer(e.layerId);
        if (lay && (!lay.visible || lay.frozen)) continue;
        const c = extract2DCurvePoints(e);
        if (!c || c.pts.length < 2) continue;
        const z = e.elevation || 0;
        const n = c.closed ? c.pts.length : c.pts.length - 1;
        for (let i = 0; i < n; i++) {
          const a = c.pts[i], b = c.pts[(i + 1) % c.pts.length];
          const sa = this.projectToViewport([a.x, a.y, z], vp, mats.vp);
          const sb = this.projectToViewport([b.x, b.y, z], vp, mats.vp);
          const dx = sb.x - sa.x, dy = sb.y - sa.y;
          const l2 = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((sx - sa.x) * dx + (sy - sa.y) * dy) / l2));
          const d = Math.hypot(sx - (sa.x + dx * t), sy - (sa.y + dy * t));
          if (d < bestPx) { bestPx = d; best2d = e; }
        }
      }
      if (best2d) return { kind: '2d', ent: best2d };
      return null;
    },

    computeCursor3D(sx, sy, vp) {
      const { ro, rd } = this.screenToRay(sx, sy, vp);
      let pt;
      if (vp.id === 'front') pt = rayPlanePointNormal(ro, rd, [0, 0, 0], [0, 1, 0]) || [0, 0, this.cplaneZ];
      else if (vp.id === 'right') pt = rayPlanePointNormal(ro, rd, [0, 0, 0], [1, 0, 0]) || [0, 0, this.cplaneZ];
      else pt = rayPlaneZ(ro, rd, this.cplaneZ) || [0, 0, this.cplaneZ];
      this.activeSnap3d = null;

      if (this.osnap3d) {
        const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);
        let bestD = 14, bestSnap = null;
        const checkPt = (p, type) => {
          const sp = this.projectToViewport(p, vp, mats.vp);
          if (sp.w <= 0) return;
          const d = Math.hypot(sx - sp.x, sy - sp.y);
          if (d < bestD) { bestD = d; bestSnap = { pt: p, type }; }
        };
        for (const e of this.ensure3dArray()) {
          if (this.hidden3dIds.has(e.id)) continue;
          const lay = this.bridge.getLayer(e.layerId);
          if (lay && (!lay.visible || lay.frozen)) continue;
          const m = this.getMesh(e);
          for (const [a, b] of m.edges) {
            checkPt(a, 'END'); checkPt(b, 'END');
            checkPt([(a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2], 'MID');
          }
        }
        for (const e of (this.state.entities || [])) {
          const lay = this.bridge.getLayer(e.layerId);
          if (lay && (!lay.visible || lay.frozen)) continue;
          const c = extract2DCurvePoints(e);
          if (!c) continue;
          const z = e.elevation || 0;
          for (const p of c.pts) checkPt([p.x, p.y, z], 'END');
        }
        if (bestSnap) { pt = bestSnap.pt; this.activeSnap3d = bestSnap; }
      }
      if (!this.activeSnap3d && this.ortho3d && this.cmdData.p1) {
        const p1 = this.cmdData.p1;
        if (Math.abs(pt[0] - p1[0]) > Math.abs(pt[1] - p1[1])) pt[1] = p1[1];
        else pt[0] = p1[0];
      }
      this.cursor3d = pt;
      const el = document.getElementById('r3d-coords');
      if (el) el.textContent = `X: ${pt[0].toFixed(2)}  Y: ${pt[1].toFixed(2)}  Z: ${pt[2].toFixed(2)}`;
      return pt;
    },

    // ==================== MODELING COMMANDS ====================
    setTool(t) {
      this.tool = t;
      this.cmdStage = 'idle';
      this.cmdData = {};
      document.querySelectorAll('.r3d-tool').forEach(b => b.classList.toggle('active', b.dataset.r3dTool === t));
      const prompts = {
        select: 'Comando ›',
        box: 'CAJA: Clic esquina 1 ›',
        cylinder: 'CILINDRO: Clic centro ›',
        extrude: 'EXTRUIR: Clic curva cerrada 2D ›',
        slab: 'LOSA: Clic vértices (Enter/Doble clic para cerrar) ›',
        move: 'MOVER 3D: Clic punto base ›',
        rotate: 'ROTAR Z: Escribe ángulo (°) + Enter ›',
        copy: 'COPIAR 3D: Clic punto base ›',
        booldiff: 'RESTA BOOLEANA: Clic sólido base (A) ›',
        boolunion: 'UNIÓN BOOLEANA: Clic primer sólido (A) ›'
      };
      this.setPrompt(prompts[t] || 'Comando ›');

      if (t === 'extrude' && this.selected2dIds.size > 0) {
        const firstId = Array.from(this.selected2dIds)[0];
        const e2 = (this.state.entities || []).find(x => x.id === firstId);
        const c = extract2DCurvePoints(e2);
        const v = c ? validateContour2D(c.pts, c.closed) : { ok: false, reason: 'Selecciona una curva cerrada válida' };
        if (v.ok) {
          this.cmdStage = 'extrude_h';
          this.cmdData = { source2dId: e2.id, curve: v.pts, z0: e2.elevation || this.cplaneZ, layerId: e2.layerId || this.state.activeLayerId, height: e2.extrudeHeight || 2.8 };
          this.setPrompt('EXTRUIR: Arrastra altura o escribe (ej. 2.8) + Enter ›');
        } else {
          this.bridge.showToast(v.reason);
        }
      }
      this.requestRender();
    },

    cancelTool() {
      this.cmdStage = 'idle';
      this.cmdData = {};
      this.liveHudTag = null;
      this.setTool('select');
    },

    setPrompt(txt) {
      const el = document.getElementById('r3d-cmd-prompt');
      if (el) el.textContent = txt;
    },

    getToolPreviewEntity() {
      if (this.tool === 'box') {
        if (this.cmdStage === 'p2' && this.cmdData.p1) {
          const a = this.cmdData.p1, b = this.cursor3d;
          return { type: 'box', x: (a[0]+b[0])/2, y: (a[1]+b[1])/2, z: a[2], w: Math.max(0.05, Math.abs(b[0]-a[0])), d: Math.max(0.05, Math.abs(b[1]-a[1])), h: 0.08 };
        }
        if (this.cmdStage === 'h' && this.cmdData.p1 && this.cmdData.p2) {
          const a = this.cmdData.p1, b = this.cmdData.p2;
          return { type: 'box', x: (a[0]+b[0])/2, y: (a[1]+b[1])/2, z: a[2], w: Math.max(0.05, Math.abs(b[0]-a[0])), d: Math.max(0.05, Math.abs(b[1]-a[1])), h: this.cmdData.height || 2.8 };
        }
      }
      if (this.tool === 'cylinder') {
        if (this.cmdStage === 'r' && this.cmdData.center) {
          const r = Math.max(0.1, Math.hypot(this.cursor3d[0]-this.cmdData.center[0], this.cursor3d[1]-this.cmdData.center[1]));
          return { type: 'cylinder', x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], radius: r, h: 0.1 };
        }
        if (this.cmdStage === 'h' && this.cmdData.center) {
          return { type: 'cylinder', x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], radius: this.cmdData.radius, h: this.cmdData.height || 2.8 };
        }
      }
      if (this.tool === 'extrude' && this.cmdStage === 'extrude_h' && this.cmdData.curve) {
        return { type: 'extrusion', points: this.cmdData.curve, z: this.cmdData.z0, h: this.cmdData.height || 2.8 };
      }
      return null;
    },

    commitSolid(solid, skipUndo = false) {
      if (!skipUndo) this.bridge.pushUndo();
      solid.id = solid.id || ('s3d_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6));
      solid.layerId = solid.layerId || this.state.activeLayerId || 'muros';
      if (solid.type === 'extrusion' && solid.points) {
        solid.lastValidPoints = solid.points.map(p => ({ x: p.x, y: p.y }));
      }
      this.ensure3dArray().push(solid);
      if (solid.source2dId && solid.linked !== false) this.syncSolidParamsTo2D(solid);
      this.selected3dIds.clear();
      this.selected2dIds.clear();
      this.selected3dIds.add(solid.id);
      this.bridge.autoSave();
      this.syncInspector();
      this.requestRender();
      return solid;
    },

    extrude2DEntity(ent2d, height = 2.8, opts = {}) {
      const c = extract2DCurvePoints(ent2d);
      const val = c ? validateContour2D(c.pts, c.closed) : { ok: false, reason: 'Entidad 2D no extruible' };
      if (!val.ok) return { ok: false, reason: val.reason };
      const linked = opts.linked !== false;
      const z = opts.z !== undefined ? opts.z : (ent2d.elevation || this.cplaneZ || 0);
      const solid = this.commitSolid({
        type: 'extrusion',
        name: opts.name || `Extrusión (${this.bridge.getLayer(ent2d.layerId)?.name || '0'})`,
        opType: 'extrude',
        layerId: opts.layerId || ent2d.layerId || this.state.activeLayerId,
        source2dId: linked ? ent2d.id : undefined,
        sourceHoleIds: opts.holeIds || [],
        linked,
        points: val.pts,
        holes: opts.holes || [],
        z,
        h: Math.max(0.05, height)
      }, !!opts.skipUndo);
      return { ok: true, solid };
    },

    deleteSelected() {
      if (!this.selected3dIds.size) return;
      const toDel = this.ensure3dArray().filter(e => this.selected3dIds.has(e.id));
      const locked = toDel.filter(e => this.isLayerLocked(e.layerId));
      const unlocked = toDel.filter(e => !this.isLayerLocked(e.layerId));
      if (!unlocked.length) return this.bridge.showToast('Capa bloqueada: no se puede borrar');
      this.bridge.pushUndo();
      const delIds = new Set(unlocked.map(e => e.id));
      this.state.entities3d = this.ensure3dArray().filter(e => !delIds.has(e.id));
      for (const id of delIds) this.selected3dIds.delete(id);
      this.invalidateCache();
      this.bridge.autoSave();
      this.syncInspector();
      this.requestRender();
      this.bridge.showToast(locked.length ? `${delIds.size} eliminados (${locked.length} en capa bloqueada omitidos)` : 'Sólido(s) 3D eliminados');
    },

    // Smart Non-Duplicating Auto-3D with Scope, Height, Z, Linking & Hole Detection
    autoExtrudeFrom2D(options = null) {
      const opts = Object.assign({
        scope: 'all', // 'all' | 'layer' | 'selection'
        height: 2.80,
        z: this.cplaneZ || 0,
        linked: true,
        skipExisting: true,
        detectHoles: true
      }, options || {});

      const excludedTypes = new Set(['text', 'dim', 'xline', 'point', 'hatch', 'image', 'blockRef']);
      const excludedLayers = new Set(['ejes', 'cotas', 'make2d', 'make2d_visible', 'make2d_ocultas', 'make2d_cortes', 'make2d_proyeccion']);
      const existingSourceIds = new Set(this.ensure3dArray().filter(s => s.source2dId).map(s => s.source2dId));
      const existingHoleIds = new Set();
      this.ensure3dArray().forEach(s => (s.sourceHoleIds || []).forEach(hid => existingHoleIds.add(hid)));

      let candidates = (this.state.entities || []).filter(e => {
        if (excludedTypes.has(e.type)) return false;
        const lay = this.bridge.getLayer(e.layerId);
        if (lay && (!lay.visible || lay.frozen)) return false;
        if (excludedLayers.has((e.layerId || '').toLowerCase())) return false;
        if (lay && /^(a-)?(ejes|cotas|textos|hatch|make2d)/i.test(lay.name || '')) return false;
        if (opts.scope === 'layer' && e.layerId !== this.state.activeLayerId) return false;
        if (opts.scope === 'selection' && !this.selected2dIds.has(e.id) && !this.state.selectedIds.has(e.id)) return false;
        if (opts.skipExisting && (existingSourceIds.has(e.id) || existingHoleIds.has(e.id))) return false;
        return true;
      });

      const validItems = [];
      for (const e of candidates) {
        const c = extract2DCurvePoints(e);
        if (!c) continue;
        const v = validateContour2D(c.pts, c.closed);
        if (v.ok) validItems.push({ id: e.id, ent: e, pts: v.pts, area: v.area });
      }

      if (!validItems.length) {
        this.bridge.showToast(opts.skipExisting ? 'Todos los contornos válidos ya fueron extruidos (0 duplicados)' : 'No hay contornos cerrados válidos en el alcance elegido');
        return { created: 0, solids: [] };
      }

      const groups = opts.detectHoles
        ? groupContoursWithHoles(validItems)
        : validItems.map(item => ({ outer: item, holes: [], holeIds: [] }));

      this.bridge.pushUndo();
      const created = [];
      for (const g of groups) {
        const e = g.outer.ent;
        const h = opts.height || e.extrudeHeight || 2.80;
        const solid = {
          id: 's3d_' + Date.now().toString(36) + '_' + created.length + '_' + Math.random().toString(36).slice(2, 5),
          type: 'extrusion',
          name: `Extrusión (${this.bridge.getLayer(e.layerId)?.name || '0'})`,
          opType: 'extrude',
          layerId: e.layerId || this.state.activeLayerId || 'muros',
          source2dId: opts.linked ? e.id : undefined,
          sourceHoleIds: opts.linked ? g.holeIds : [],
          linked: Boolean(opts.linked),
          points: g.outer.pts.map(p => ({ x: p.x, y: p.y })),
          lastValidPoints: g.outer.pts.map(p => ({ x: p.x, y: p.y })),
          holes: g.holes.map(hPts => hPts.map(p => ({ x: p.x, y: p.y }))),
          z: opts.z !== undefined ? opts.z : (e.elevation || 0),
          h: Math.max(0.05, h)
        };
        this.ensure3dArray().push(solid);
        if (opts.linked) this.syncSolidParamsTo2D(solid);
        created.push(solid);
      }
      this.invalidateCache();
      this.bridge.autoSave();
      this.zoomExtents();
      this.syncInspector();
      this.bridge.showToast(`⚡ ${created.length} sólido(s) 3D generados${opts.linked ? ' (vinculados al 2D)' : ''}`);
      return { created: created.length, solids: created };
    },

    // ==================== ARCHITECTURAL MAKE2D (HLR VISIBLE / HIDDEN) ====================
    ensureLayerById(id, name, color, linetype = 'continuous', lineWidth = 1.3) {
      let lay = this.state.layers.find(l => l.id === id);
      if (!lay) {
        lay = { id, name, color, visible: true, frozen: false, locked: false, plot: true, linetype, lineWidth, printWeightMm: lineWidth > 1.8 ? 0.35 : 0.18, opacity: 1.0 };
        this.state.layers.push(lay);
        if (typeof this.bridge.renderLayers === 'function') this.bridge.renderLayers();
      }
      return lay;
    },

    runMake2D(options = null) {
      const opts = Object.assign({
        view: 'current', // 'current' | 'top' | 'front' | 'back' | 'right' | 'left'
        separateHidden: true,
        deduplicate: true,
        originX: null,
        originY: null
      }, options || {});

      const solids = this.ensure3dArray().filter(s => {
        if (this.hidden3dIds.has(s.id)) return false;
        const lay = this.bridge.getLayer(s.layerId);
        return !lay || (lay.visible && !lay.frozen);
      });
      if (!solids.length) {
        this.bridge.showToast('No hay sólidos 3D visibles para Make2D');
        return { visible: 0, hidden: 0 };
      }

      // Compute exact orthographic view basis (u = right, v = up, w = toward viewer)
      let u, v, w;
      if (opts.view === 'top') { u = [1,0,0]; v = [0,1,0]; w = [0,0,1]; }
      else if (opts.view === 'front') { u = [1,0,0]; v = [0,0,1]; w = [0,-1,0]; }
      else if (opts.view === 'back') { u = [-1,0,0]; v = [0,0,1]; w = [0,1,0]; }
      else if (opts.view === 'right') { u = [0,1,0]; v = [0,0,1]; w = [1,0,0]; }
      else if (opts.view === 'left') { u = [0,-1,0]; v = [0,0,1]; w = [-1,0,0]; }
      else {
        const mats = this.getCameraMatrices(this.activeViewport, 1000, 1000);
        u = v3.norm([mats.view[0], mats.view[4], mats.view[8]]);
        v = v3.norm([mats.view[1], mats.view[5], mats.view[9]]);
        w = v3.norm([mats.view[2], mats.view[6], mats.view[10]]);
      }

      const projPt = (p) => [v3.dot(p, u), v3.dot(p, v), v3.dot(p, w)];

      // Gather all triangles for occlusion testing & all edges
      const allTris = [];
      const allEdges = [];
      for (const s of solids) {
        const m = this.getMesh(s);
        for (const t of m.tris) allTris.push(t);
        for (const e of m.edges) allEdges.push(e);
      }

      // Ray-cast visibility along +w (toward viewer)
      const isPointOccluded = (pt3) => {
        if (!opts.separateHidden) return false;
        const ro = v3.add(pt3, v3.scale(w, 0.008)); // small bias toward viewer to avoid self-occlusion
        for (let i = 0; i < allTris.length; i++) {
          const t = rayIntersectsTri(ro, w, allTris[i][0], allTris[i][1], allTris[i][2]);
          if (t !== null && t > 0.005) return true;
        }
        return false;
      };

      const visSegs = [], hidSegs = [];
      const seenKeys = new Set();
      const segKey = (a, b) => {
        const ax = Math.round(a[0]*500), ay = Math.round(a[1]*500);
        const bx = Math.round(b[0]*500), by = Math.round(b[1]*500);
        return (ax < bx || (ax === bx && ay <= by)) ? `${ax},${ay}|${bx},${by}` : `${bx},${by}|${ax},${ay}`;
      };

      for (const [pA, pB] of allEdges) {
        const pa2 = projPt(pA), pb2 = projPt(pB);
        if (Math.hypot(pb2[0] - pa2[0], pb2[1] - pa2[1]) < 1e-4) continue; // edge-on line collapses to point
        const samples = opts.separateHidden ? 4 : 1;
        for (let k = 0; k < samples; k++) {
          const t0 = k / samples, t1 = (k + 1) / samples, tm = (t0 + t1) * 0.5;
          const q0 = [pA[0]+(pB[0]-pA[0])*t0, pA[1]+(pB[1]-pA[1])*t0, pA[2]+(pB[2]-pA[2])*t0];
          const q1 = [pA[0]+(pB[0]-pA[0])*t1, pA[1]+(pB[1]-pA[1])*t1, pA[2]+(pB[2]-pA[2])*t1];
          const qm = [pA[0]+(pB[0]-pA[0])*tm, pA[1]+(pB[1]-pA[1])*tm, pA[2]+(pB[2]-pA[2])*tm];
          const a2 = projPt(q0), b2 = projPt(q1);
          const occ = isPointOccluded(qm);
          const key = (occ ? 'H:' : 'V:') + segKey(a2, b2);
          if (opts.deduplicate && seenKeys.has(key)) continue;
          seenKeys.add(key);
          (occ ? hidSegs : visSegs).push([a2, b2]);
        }
      }

      // Compute clean placement: next to existing 2D bounds unless user specified exact origin
      let minX = Infinity, minY = Infinity;
      for (const [a, b] of visSegs.concat(hidSegs)) {
        minX = Math.min(minX, a[0], b[0]);
        minY = Math.min(minY, a[1], b[1]);
      }
      let modelMaxX = 0;
      for (const e of (this.state.entities || [])) {
        const c = extract2DCurvePoints(e);
        if (c) c.pts.forEach(p => { if (p.x > modelMaxX) modelMaxX = p.x; });
      }
      const insertX = (opts.originX !== null && isFinite(opts.originX)) ? opts.originX : (modelMaxX + 5);
      const insertY = (opts.originY !== null && isFinite(opts.originY)) ? opts.originY : 0;
      const dx = insertX - (isFinite(minX) ? minX : 0);
      const dy = insertY - (isFinite(minY) ? minY : 0);

      this.bridge.pushUndo();
      this.ensureLayerById('make2d_visible', 'MAKE2D-VISIBLE', '#f8fafc', 'continuous', 1.6);
      if (hidSegs.length) this.ensureLayerById('make2d_ocultas', 'MAKE2D-OCULTAS', '#64748b', 'dashed', 0.9);

      for (const [a, b] of hidSegs) {
        this.state.entities.push({
          id: this.bridge.uid(), type: 'line', layerId: 'make2d_ocultas', linetype: 'dashed',
          p1: { x: a[0] + dx, y: a[1] + dy }, p2: { x: b[0] + dx, y: b[1] + dy }
        });
      }
      for (const [a, b] of visSegs) {
        this.state.entities.push({
          id: this.bridge.uid(), type: 'line', layerId: 'make2d_visible', linetype: 'continuous',
          p1: { x: a[0] + dx, y: a[1] + dy }, p2: { x: b[0] + dx, y: b[1] + dy }
        });
      }
      this.bridge.rebuildSpatialIndex();
      this.bridge.autoSave();
      this.bridge.showToast(`Make2D (${opts.view}): ${visSegs.length} visibles · ${hidSegs.length} ocultas en (${insertX.toFixed(1)}, ${insertY.toFixed(1)})`);
      return { visible: visSegs.length, hidden: hidSegs.length, insertX, insertY };
    },

    // ==================== REAL GEOMETRIC ARCHITECTURAL SECTION (CORTES 2D) ====================
    generateSection2D(options = null) {
      const opts = Object.assign({
        axis: this.clip.axis || 'z',
        pos: this.clip.pos ?? 1.2,
        includeHatch: true,
        includeProjection: true
      }, options || {});

      const solids = this.ensure3dArray().filter(s => {
        if (this.hidden3dIds.has(s.id)) return false;
        const lay = this.bridge.getLayer(s.layerId);
        return !lay || (lay.visible && !lay.frozen);
      });
      if (!solids.length) {
        this.bridge.showToast('No hay sólidos 3D para cortar');
        return { cutSegments: 0, closedLoops: 0, hatches: 0 };
      }

      // Plane normal & 2D projection axes for the cut plane
      let n, u, v;
      if (opts.axis === 'z') { n = [0, 0, 1]; u = [1, 0, 0]; v = [0, 1, 0]; }
      else if (opts.axis === 'x') { n = [1, 0, 0]; u = [0, 1, 0]; v = [0, 0, 1]; }
      else { n = [0, 1, 0]; u = [1, 0, 0]; v = [0, 0, 1]; }

      const proj2 = (p) => ({ x: v3.dot(p, u), y: v3.dot(p, v) });
      const allCutSegs = [];
      const projSegs = [];

      for (const s of solids) {
        const m = this.getMesh(s);
        const solidCutSegs = [];
        for (const tri of m.tris) {
          const seg = intersectPlaneTriangle(tri, n, opts.pos);
          if (seg) solidCutSegs.push([proj2(seg[0]), proj2(seg[1])]);
        }
        if (solidCutSegs.length) allCutSegs.push({ solid: s, segs: solidCutSegs });

        if (opts.includeProjection) {
          for (const [a, b] of m.edges) {
            const da = v3.dot(a, n) - opts.pos, db = v3.dot(b, n) - opts.pos;
            if (da <= 1e-4 && db <= 1e-4) {
              const pa = proj2(a), pb = proj2(b);
              if (Math.hypot(pb.x - pa.x, pb.y - pa.y) > 1e-4) projSegs.push([pa, pb]);
            }
          }
        }
      }

      if (!allCutSegs.length) {
        this.bridge.showToast(`El plano ${opts.axis.toUpperCase()} = ${opts.pos.toFixed(2)} m no intersecta ningún sólido`);
        return { cutSegments: 0, closedLoops: 0, hatches: 0 };
      }

      let modelMaxX = 0;
      for (const e of (this.state.entities || [])) {
        const c = extract2DCurvePoints(e);
        if (c) c.pts.forEach(p => { if (p.x > modelMaxX) modelMaxX = p.x; });
      }
      let minX = Infinity, minY = Infinity;
      for (const item of allCutSegs) for (const [a, b] of item.segs) { minX = Math.min(minX, a.x, b.x); minY = Math.min(minY, a.y, b.y); }
      const dx = (modelMaxX + 8) - (isFinite(minX) ? minX : 0);
      const dy = 0 - (isFinite(minY) ? minY : 0);

      this.bridge.pushUndo();
      this.ensureLayerById('make2d_cortes', 'MAKE2D-CORTES', '#f59e0b', 'continuous', 2.4);
      if (projSegs.length) this.ensureLayerById('make2d_proyeccion', 'MAKE2D-PROYECCION', '#94a3b8', 'continuous', 1.0);

      // Emit projected background lines first (behind cut)
      for (const [a, b] of projSegs) {
        this.state.entities.push({
          id: this.bridge.uid(), type: 'line', layerId: 'make2d_proyeccion',
          p1: { x: a.x + dx, y: a.y + dy }, p2: { x: b.x + dx, y: b.y + dy }
        });
      }

      let totalSegs = 0, closedLoops = 0, hatches = 0;
      for (const item of allCutSegs) {
        totalSegs += item.segs.length;
        const loops = chainSegments2D(item.segs);
        for (const lp of loops) {
          const shifted = lp.pts.map(p => ({ x: p.x + dx, y: p.y + dy }));
          if (shifted.length >= 2) {
            this.state.entities.push({
              id: this.bridge.uid(), type: 'polyline', layerId: 'make2d_cortes',
              closed: lp.closed, points: shifted
            });
            if (lp.closed && shifted.length >= 3) {
              closedLoops++;
              if (opts.includeHatch && Math.abs(polySignedArea(shifted)) > 1e-4) {
                this.state.entities.push({
                  id: this.bridge.uid(), type: 'hatch', layerId: 'make2d_cortes',
                  points: shifted, pattern: 'ANSI31', color: '#f59e0b', angle: 45, scale: 0.6
                });
                hatches++;
              }
            }
          }
        }
      }
      this.bridge.rebuildSpatialIndex();
      this.bridge.autoSave();
      this.bridge.showToast(`Corte 2D (${opts.axis.toUpperCase()}=${opts.pos.toFixed(2)}m): ${closedLoops} contorno(s), ${hatches} hatch, ${projSegs.length} líneas proyección`);
      return { cutSegments: totalSegs, closedLoops, hatches, projections: projSegs.length };
    },

    runBooleanOp(a, b, op, keepOriginals = false) {
      if (this.isLayerLocked(a.layerId) || (!keepOriginals && this.isLayerLocked(b.layerId))) {
        this.bridge.showToast('Capa bloqueada: no se puede ejecutar booleana');
        return { ok: false, reason: 'locked' };
      }
      const mA = this.getMesh(a), mB = this.getMesh(b);
      if (op !== 'union' && !aabbOverlap(mA.bbox, mB.bbox)) {
        this.bridge.showToast('Los sólidos no se intersectan (originales conservados)');
        return { ok: false, reason: 'no_overlap' };
      }
      try {
        const outTris = runCSG(mA.tris, mB.tris, op);
        if (!outTris || outTris.length < 4) {
          this.bridge.showToast('La operación booleana resultó vacía (originales conservados)');
          return { ok: false, reason: 'empty' };
        }
        this.bridge.pushUndo();
        if (!keepOriginals) {
          this.state.entities3d = this.ensure3dArray().filter(x => x.id !== a.id && x.id !== b.id);
        }
        const label = op === 'subtract' ? 'Booleana (−)' : (op === 'intersect' ? 'Booleana (∩)' : 'Booleana (+)');
        const solid = this.commitSolid({
          type: 'mesh3d', name: label, linked: false,
          layerId: a.layerId, color: a.color, tris: outTris
        }, true);
        this.invalidateCache();
        this.bridge.showToast(`${label} aplicada`);
        return { ok: true, solid };
      } catch (err) {
        console.error('CSG error:', err);
        this.bridge.showToast('Error en booleana (originales conservados)');
        return { ok: false, reason: 'error' };
      }
    },

    executeCommandText(raw) {
      const txt = (raw || '').trim();
      if (!txt) return;
      const num = parseFloat(txt.replace(',', '.'));
      const lower = txt.toLowerCase();

      if (!isNaN(num) && isFinite(num) && /^[-+]?\d*\.?\d+$/.test(txt.replace(',', '.'))) {
        if (this.tool === 'box' && this.cmdStage === 'h') {
          const a = this.cmdData.p1, b = this.cmdData.p2;
          this.commitSolid({ type: 'box', name: 'Caja', x: (a[0]+b[0])/2, y: (a[1]+b[1])/2, z: a[2], w: Math.max(0.05, Math.abs(b[0]-a[0])), d: Math.max(0.05, Math.abs(b[1]-a[1])), h: num });
          this.cancelTool(); return;
        }
        if (this.tool === 'cylinder' && this.cmdStage === 'r') {
          this.cmdData.radius = Math.max(0.05, Math.abs(num));
          this.cmdStage = 'h'; this.cmdData.height = 2.8;
          this.setPrompt('CILINDRO: Altura Z (o Enter para 2.8m) ›');
          this.requestRender(); return;
        }
        if (this.tool === 'cylinder' && this.cmdStage === 'h') {
          this.commitSolid({ type: 'cylinder', name: 'Cilindro', x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], radius: this.cmdData.radius, h: num });
          this.cancelTool(); return;
        }
        if (this.tool === 'extrude' && this.cmdStage === 'extrude_h') {
          this.commitSolid({
            type: 'extrusion', name: 'Extrusión', opType: 'extrude', layerId: this.cmdData.layerId,
            source2dId: this.cmdData.source2dId, linked: Boolean(this.cmdData.source2dId),
            points: this.cmdData.curve, z: this.cmdData.z0, h: num
          });
          this.cancelTool(); return;
        }
        if (this.tool === 'rotate' && this.selected3dIds.size) {
          this.bridge.pushUndo();
          for (const id of this.selected3dIds) {
            const s = this.ensure3dArray().find(x => x.id === id);
            if (s && !this.isLayerLocked(s.layerId)) s.rotZ = (s.rotZ || 0) + num;
          }
          this.invalidateCache(); this.bridge.autoSave(); this.syncInspector(); this.cancelTool(); return;
        }
      }

      if (lower === 'box' || lower === 'caja' || lower === 'b') this.setTool('box');
      else if (lower === 'cyl' || lower === 'cylinder' || lower === 'cilindro' || lower === 'c') this.setTool('cylinder');
      else if (lower === 'ext' || lower === 'extrude' || lower === 'extrudecrv' || lower === 'extruir' || lower === 'e') this.setTool('extrude');
      else if (lower === 'slab' || lower === 'losa' || lower === 'l') this.setTool('slab');
      else if (lower === 'm' || lower === 'move' || lower === 'mover') this.setTool('move');
      else if (lower === 'r' || lower === 'rot' || lower === 'rotate' || lower === 'rotar') this.setTool('rotate');
      else if (lower === 'co' || lower === 'copy' || lower === 'copiar') this.setTool('copy');
      else if (lower === 'booldiff' || lower === 'booleandifference' || lower === 'restar') this.setTool('booldiff');
      else if (lower === 'boolunion' || lower === 'booleanunion' || lower === 'unir') this.setTool('boolunion');
      else if (lower === 'make2d') this.runMake2D({ view: 'current' });
      else if (lower === 'section' || lower === 'corte') this.generateSection2D();
      else if (lower === 'ze' || lower === 'zoom') this.zoomExtents();
      else if (lower === 'wire' || lower === 'wireframe') this.setDisplayMode('wireframe');
      else if (lower === 'shaded') this.setDisplayMode('shaded');
      else if (lower === 'ghosted') this.setDisplayMode('ghosted');
      else if (lower === 'arctic') this.setDisplayMode('arctic');
      else if (lower === '4view' || lower === 'quad') this.setLayoutMode('quad');
      else if (lower === '1view' || lower === 'single') this.setLayoutMode('single');
      else if (lower === 'hide' || lower === 'ocultar') this.hideSelected();
      else if (lower === 'show' || lower === 'mostrar') this.showAllHidden();
      else if (lower === 'selall') this.selectAll3D();
      else if (lower === 'dup' || lower === 'duplicate' || lower === 'duplicar') this.duplicateSelected();
      else if (lower === 'redo' || lower === 'rehacer') { this.bridge.redo(); this.invalidateCache(); this.syncInspector(); this.requestRender(); }
      else if (lower === 'del' || lower === 'delete' || lower === 'borrar') this.deleteSelected();
      else if (lower === 'audit') {
        const master = window.runMasterAuditTests();
        const textRes = typeof window.runTextSystemTests === 'function' ? window.runTextSystemTests() : null;
        const cadRes = typeof window.runCadSelfTests === 'function' ? window.runCadSelfTests() : null;
        const rhinoRes = typeof window.runRhino3DTests === 'function' ? window.runRhino3DTests() : null;
        const bench = {};
        for (const n of [10, 100, 500]) {
          const t0 = performance.now();
          for (let i = 0; i < n; i++) buildSolidMesh({ type: 'box', x: i * 2, y: 0, z: 0, w: 1.5, d: 1.5, h: 2.8 });
          bench[n] = Number((performance.now() - t0).toFixed(2));
        }
        const rep = { master, text: textRes, cad: cadRes, rhino: rhinoRes, benchMs: bench };
        const inp = document.getElementById('r3d-cmd-input');
        if (inp) inp.dataset.auditReport = JSON.stringify(rep);
        this.bridge.showToast(`AUDIT: Master ${master.passed}/${master.total} · Rhino ${rhinoRes ? rhinoRes.passed+'/'+rhinoRes.total : '-'} · Text ${textRes ? textRes.passed+'/'+textRes.total : '-'} · CAD ${cadRes ? cadRes.passed+'/'+cadRes.total : '-'}`);
      }
      else this.bridge.showToast(`Comando 3D desconocido: ${txt}`);
    },

    hideSelected() {
      if (!this.selected3dIds.size) return;
      for (const id of this.selected3dIds) this.hidden3dIds.add(id);
      const n = this.selected3dIds.size;
      this.selected3dIds.clear();
      this.syncInspector(); this.requestRender();
      this.bridge.showToast(`${n} objeto(s) ocultos (escribe Show para mostrar)`);
    },

    showAllHidden() {
      const n = this.hidden3dIds.size;
      this.hidden3dIds.clear();
      this.syncInspector(); this.requestRender();
      this.bridge.showToast(n ? `${n} objeto(s) visibles nuevamente` : 'No hay objetos ocultos');
    },

    selectAll3D() {
      this.selected3dIds.clear();
      for (const e of this.ensure3dArray()) {
        if (this.hidden3dIds.has(e.id)) continue;
        const lay = this.bridge.getLayer(e.layerId);
        if (!lay || (lay.visible && !lay.frozen)) this.selected3dIds.add(e.id);
      }
      this.syncInspector(); this.requestRender();
    },

    duplicateSelected(offset = [0, 0, 0]) {
      if (!this.selected3dIds.size) return;
      this.bridge.pushUndo();
      const newSel = new Set();
      for (const id of this.selected3dIds) {
        const src = this.ensure3dArray().find(x => x.id === id);
        if (!src) continue;
        const copy = JSON.parse(JSON.stringify(src));
        copy.id = 's3d_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
        copy.linked = false; delete copy.source2dId; delete copy.sourceHoleIds;
        this.translateSolid(copy, offset[0], offset[1], offset[2]);
        this.ensure3dArray().push(copy);
        newSel.add(copy.id);
      }
      this.selected3dIds = newSel;
      this.invalidateCache(); this.bridge.autoSave(); this.syncInspector(); this.requestRender();
      this.bridge.showToast(`Duplicado (${newSel.size})`);
    },

    selectByBox3d(sb, shiftKey) {
      const crossing = sb.x1 < sb.x0;
      const minX = Math.min(sb.x0, sb.x1), maxX = Math.max(sb.x0, sb.x1);
      const minY = Math.min(sb.y0, sb.y1), maxY = Math.max(sb.y0, sb.y1);
      if (!shiftKey) { this.selected3dIds.clear(); this.selected2dIds.clear(); }
      const mats = this.getCameraMatrices(sb.vp.id, sb.vp.w, sb.vp.h);
      for (const ent of this.ensure3dArray()) {
        if (this.hidden3dIds.has(ent.id)) continue;
        const lay = this.bridge.getLayer(ent.layerId);
        if (lay && (!lay.visible || lay.frozen)) continue;
        const b = this.getMesh(ent).bbox;
        const corners = [
          [b.min[0], b.min[1], b.min[2]], [b.max[0], b.min[1], b.min[2]],
          [b.min[0], b.max[1], b.min[2]], [b.max[0], b.max[1], b.min[2]],
          [b.min[0], b.min[1], b.max[2]], [b.max[0], b.min[1], b.max[2]],
          [b.min[0], b.max[1], b.max[2]], [b.max[0], b.max[1], b.max[2]]
        ];
        let sMinX = Infinity, sMaxX = -Infinity, sMinY = Infinity, sMaxY = -Infinity;
        for (const c of corners) {
          const p = this.projectToViewport(c, sb.vp, mats.vp);
          sMinX = Math.min(sMinX, p.x); sMaxX = Math.max(sMaxX, p.x);
          sMinY = Math.min(sMinY, p.y); sMaxY = Math.max(sMaxY, p.y);
        }
        const hit = crossing
          ? !(sMaxX < minX || sMinX > maxX || sMaxY < minY || sMinY > maxY)
          : (sMinX >= minX && sMaxX <= maxX && sMinY >= minY && sMaxY <= maxY);
        if (hit) this.selected3dIds.add(ent.id);
      }
      this.syncInspector(); this.requestRender();
    },

    scaleSolidAxis(s, init, axis, factor) {
      const f = Math.max(0.05, factor);
      if (s.type === 'box') {
        if (axis === 'scaleX') s.w = Math.max(0.05, (init.w || 1) * f);
        else if (axis === 'scaleY') s.d = Math.max(0.05, (init.d || 1) * f);
        else if (axis === 'scaleZ') s.h = Math.max(0.05, (init.h || 1) * f);
      } else if (s.type === 'cylinder') {
        if (axis === 'scaleX' || axis === 'scaleY') s.radius = Math.max(0.05, (init.radius || 1) * f);
        else if (axis === 'scaleZ') s.h = Math.max(0.05, (init.h || 1) * f);
      } else if (s.type === 'extrusion') {
        if (axis === 'scaleZ') { s.h = Math.max(0.05, (init.h || 1) * f); this.syncSolidParamsTo2D(s); }
        else if (init.points && init.points.length) {
          let cx = 0, cy = 0;
          init.points.forEach(p => { cx += p.x; cy += p.y; });
          cx /= init.points.length; cy /= init.points.length;
          s.points = init.points.map(p => ({
            x: axis === 'scaleX' ? cx + (p.x - cx) * f : p.x,
            y: axis === 'scaleY' ? cy + (p.y - cy) * f : p.y
          }));
          s.linked = false; delete s.source2dId;
        }
      } else if (s.type === 'mesh3d') {
        if (axis === 'scaleX') s.sx = (init.sx || 1) * f;
        else if (axis === 'scaleY') s.sy = (init.sy || 1) * f;
        else if (axis === 'scaleZ') s.sz = (init.sz || 1) * f;
      }
    },

    openGumballNumericPopup(axis, sx, sy) {
      const pop = document.getElementById('r3d-gb-popup');
      const lbl = document.getElementById('r3d-gb-lbl');
      const inp = document.getElementById('r3d-gb-inp');
      const unit = document.getElementById('r3d-gb-unit');
      if (!pop || !inp) return;
      const meta = {
        x: ['ΔX', 'm'], y: ['ΔY', 'm'], z: ['ΔZ', 'm'],
        extrude: ['Extruir', 'm'], rotZ: ['Rotar Z', '°'],
        scaleX: ['Escala X', '×'], scaleY: ['Escala Y', '×'], scaleZ: ['Escala Z', '×']
      }[axis] || ['Valor', ''];
      lbl.textContent = meta[0]; unit.textContent = meta[1];
      inp.value = axis.startsWith('scale') ? '1.5' : '';
      pop.style.left = Math.min(window.innerWidth - 160, Math.max(12, sx + 12)) + 'px';
      pop.style.top = Math.min(window.innerHeight - 90, Math.max(60, sy - 18)) + 'px';
      pop.dataset.axis = axis;
      pop.classList.add('open');
      setTimeout(() => { inp.focus(); inp.select(); }, 10);
    },

    closeGumballNumericPopup() {
      document.getElementById('r3d-gb-popup')?.classList.remove('open');
    },

    applyGumballNumeric(axis, val) {
      if (!axis || isNaN(val) || !isFinite(val)) return false;
      if (axis === 'extrude' && this.selected3dIds.size === 0 && this.selected2dIds.size > 0) {
        const firstId = Array.from(this.selected2dIds)[0];
        const e2 = (this.state.entities || []).find(x => x.id === firstId);
        const res = this.extrude2DEntity(e2, Math.max(0.05, val), { linked: true });
        if (!res.ok) this.bridge.showToast(res.reason);
        return res.ok;
      }
      const editable = Array.from(this.selected3dIds)
        .map(id => this.ensure3dArray().find(x => x.id === id))
        .filter(s => s && !this.isLayerLocked(s.layerId));
      if (!editable.length) {
        this.bridge.showToast('Capa bloqueada: no se puede transformar');
        return false;
      }
      this.bridge.pushUndo();
      for (const s of editable) {
        const init = JSON.parse(JSON.stringify(s));
        if (axis === 'x') this.translateSolid(s, val, 0, 0, this.syncMoveTo2D);
        else if (axis === 'y') this.translateSolid(s, 0, val, 0, this.syncMoveTo2D);
        else if (axis === 'z') { this.translateSolid(s, 0, 0, val, false); this.syncSolidParamsTo2D(s); }
        else if (axis === 'extrude' && s.h !== undefined) { s.h = Math.max(0.05, (s.h || 1) + val); this.syncSolidParamsTo2D(s); }
        else if (axis === 'rotZ') s.rotZ = (s.rotZ || 0) + val;
        else if (axis.startsWith('scale')) this.scaleSolidAxis(s, init, axis, val);
      }
      this.invalidateCache(); this.bridge.autoSave(); this.syncInspector(); this.requestRender();
      return true;
    },

    // ==================== POINTER & KEYBOARD EVENTS ====================
    handleCanvasClick(sx, sy, vp, shiftKey) {
      this.activeViewport = vp.id;
      const pt = this.computeCursor3D(sx, sy, vp);

      if (this.tool === 'select') {
        const hit = this.pick3DObject(sx, sy, vp);
        if (!shiftKey) { this.selected3dIds.clear(); this.selected2dIds.clear(); }
        if (hit) {
          if (hit.kind === '3d') this.selected3dIds.add(hit.ent.id);
          else this.selected2dIds.add(hit.ent.id);
        }
        this.syncInspector();
        this.requestRender();
        return;
      }

      if (this.tool === 'box') {
        if (this.cmdStage === 'idle') {
          this.cmdStage = 'p2'; this.cmdData = { p1: pt.slice() };
          this.setPrompt('CAJA: Clic esquina opuesta ›');
        } else if (this.cmdStage === 'p2') {
          this.cmdStage = 'h'; this.cmdData.p2 = pt.slice(); this.cmdData.height = 2.8;
          this.setPrompt('CAJA: Clic o escribe altura Z (ej. 2.8) + Enter ›');
        } else if (this.cmdStage === 'h') {
          const a = this.cmdData.p1, b = this.cmdData.p2;
          this.commitSolid({ type: 'box', name: 'Caja', x: (a[0]+b[0])/2, y: (a[1]+b[1])/2, z: a[2], w: Math.max(0.05, Math.abs(b[0]-a[0])), d: Math.max(0.05, Math.abs(b[1]-a[1])), h: this.cmdData.height || 2.8 });
          this.cancelTool();
        }
        this.requestRender(); return;
      }

      if (this.tool === 'cylinder') {
        if (this.cmdStage === 'idle') {
          this.cmdStage = 'r'; this.cmdData = { center: pt.slice() };
          this.setPrompt('CILINDRO: Clic radio o escribe valor + Enter ›');
        } else if (this.cmdStage === 'r') {
          this.cmdData.radius = Math.max(0.1, Math.hypot(pt[0]-this.cmdData.center[0], pt[1]-this.cmdData.center[1]));
          this.cmdStage = 'h'; this.cmdData.height = 2.8;
          this.setPrompt('CILINDRO: Clic o escribe altura Z + Enter ›');
        } else if (this.cmdStage === 'h') {
          this.commitSolid({ type: 'cylinder', name: 'Cilindro', x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], radius: this.cmdData.radius, h: this.cmdData.height || 2.8 });
          this.cancelTool();
        }
        this.requestRender(); return;
      }

      if (this.tool === 'extrude') {
        if (this.cmdStage === 'idle') {
          const hit = this.pick3DObject(sx, sy, vp);
          if (hit && hit.kind === '2d') {
            const c = extract2DCurvePoints(hit.ent);
            const v = c ? validateContour2D(c.pts, c.closed) : { ok: false, reason: 'Selecciona una curva cerrada válida' };
            if (v.ok) {
              this.cmdStage = 'extrude_h';
              this.cmdData = { source2dId: hit.ent.id, curve: v.pts, z0: hit.ent.elevation || this.cplaneZ, layerId: hit.ent.layerId, height: hit.ent.extrudeHeight || 2.8 };
              this.setPrompt('EXTRUIR: Clic o escribe altura Z (ej. 2.8) + Enter ›');
              this.requestRender();
            } else {
              this.bridge.showToast(v.reason);
            }
          }
        } else if (this.cmdStage === 'extrude_h') {
          this.commitSolid({
            type: 'extrusion', name: 'Extrusión', opType: 'extrude', layerId: this.cmdData.layerId,
            source2dId: this.cmdData.source2dId, linked: Boolean(this.cmdData.source2dId),
            points: this.cmdData.curve, z: this.cmdData.z0, h: this.cmdData.height || 2.8
          });
          this.cancelTool();
        }
        return;
      }

      if (this.tool === 'slab') {
        if (!this.cmdData.pts) this.cmdData.pts = [];
        this.cmdData.pts.push({ x: pt[0], y: pt[1] });
        this.setPrompt(`LOSA: ${this.cmdData.pts.length} vértices (Enter o doble clic para cerrar) ›`);
        this.requestRender(); return;
      }

      if (this.tool === 'move' || this.tool === 'copy') {
        if (!this.selected3dIds.size) { this.bridge.showToast('Selecciona primero un sólido 3D'); this.cancelTool(); return; }
        if (this.cmdStage === 'idle') {
          this.cmdStage = 'p2'; this.cmdData = { base: pt.slice() };
          this.setPrompt(`${this.tool === 'move' ? 'MOVER' : 'COPIAR'} 3D: Clic punto destino ›`);
        } else if (this.cmdStage === 'p2') {
          const dx = pt[0] - this.cmdData.base[0], dy = pt[1] - this.cmdData.base[1], dz = pt[2] - this.cmdData.base[2];
          this.bridge.pushUndo();
          const newSel = new Set();
          for (const id of this.selected3dIds) {
            const src = this.ensure3dArray().find(x => x.id === id);
            if (!src) continue;
            if (this.tool === 'move' && this.isLayerLocked(src.layerId)) { this.bridge.showToast('Capa bloqueada'); continue; }
            const target = this.tool === 'copy' ? JSON.parse(JSON.stringify(src)) : src;
            if (this.tool === 'copy') {
              target.id = 's3d_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
              target.linked = false; delete target.source2dId; delete target.sourceHoleIds;
              this.ensure3dArray().push(target);
            }
            this.translateSolid(target, dx, dy, dz, this.tool === 'move' && this.syncMoveTo2D);
            newSel.add(target.id);
          }
          this.selected3dIds = newSel;
          this.invalidateCache(); this.bridge.autoSave(); this.syncInspector(); this.cancelTool();
        }
        return;
      }

      if (this.tool === 'booldiff' || this.tool === 'boolunion') {
        const hit = this.pick3DObject(sx, sy, vp);
        if (!hit || hit.kind !== '3d') return;
        if (this.cmdStage === 'idle') {
          if (this.isLayerLocked(hit.ent.layerId)) return this.bridge.showToast('Capa bloqueada');
          this.cmdStage = 'pick_b'; this.cmdData = { a: hit.ent };
          this.selected3dIds = new Set([hit.ent.id]);
          this.setPrompt(this.tool === 'booldiff' ? 'RESTA BOOLEANA: Clic sólido a restar (B) ›' : 'UNIÓN BOOLEANA: Clic segundo sólido (B) ›');
          this.requestRender();
        } else if (this.cmdStage === 'pick_b' && hit.ent.id !== this.cmdData.a.id) {
          this.runBooleanOp(this.cmdData.a, hit.ent, this.tool === 'booldiff' ? 'subtract' : 'union');
          this.cancelTool();
        }
      }
    },

    translateSolid(s, dx, dy, dz, syncTo2D = false) {
      if (s.type === 'box' || s.type === 'cylinder') {
        s.x = (s.x || 0) + dx; s.y = (s.y || 0) + dy; s.z = (s.z || 0) + dz;
      } else if (s.type === 'extrusion') {
        if (syncTo2D && s.source2dId && s.linked !== false && (Math.abs(dx) > 1e-6 || Math.abs(dy) > 1e-6)) {
          const idx2 = (this.state.entities || []).findIndex(e => e.id === s.source2dId);
          if (idx2 >= 0 && !this.isLayerLocked(this.state.entities[idx2].layerId)) {
            this.state.entities[idx2] = this.bridge.translateEntity(this.state.entities[idx2], dx, dy);
            s.points = (s.points || []).map(p => ({ x: p.x + dx, y: p.y + dy }));
            s.lastValidPoints = s.points.map(p => ({ x: p.x, y: p.y }));
            this.bridge.rebuildSpatialIndex();
          } else {
            s.dx = (s.dx || 0) + dx; s.dy = (s.dy || 0) + dy;
          }
        } else {
          s.dx = (s.dx || 0) + dx; s.dy = (s.dy || 0) + dy;
        }
        s.z = (s.z || 0) + dz;
      } else if (s.type === 'mesh3d') {
        s.dx = (s.dx || 0) + dx; s.dy = (s.dy || 0) + dy; s.dz = (s.dz || 0) + dz;
      }
    },

    finishSlab() {
      if (this.tool === 'slab' && this.cmdData.pts && this.cmdData.pts.length >= 3) {
        const v = validateContour2D(this.cmdData.pts, true);
        if (!v.ok) { this.bridge.showToast(v.reason); return this.cancelTool(); }
        this.commitSolid({ type: 'extrusion', name: 'Losa', opType: 'slab', linked: false, points: v.pts, z: this.cplaneZ, h: 0.20 });
      }
      this.cancelTool();
    },

    bindEvents() {
      const hud = this.hudCanvas;
      const getPos = (e) => ({ x: e.clientX, y: e.clientY });
      hud.addEventListener('contextmenu', (e) => e.preventDefault());

      document.addEventListener('pointerdown', (e) => {
        if (!this.active) return;
        if (!e.target.closest('.r3d-popover') && !e.target.closest('#r3d-btn-automuros') && !e.target.closest('#r3d-btn-make2d')) {
          document.getElementById('r3d-auto3d-pop')?.classList.remove('open');
          document.getElementById('r3d-make2d-pop')?.classList.remove('open');
        }
      });

      hud.addEventListener('dblclick', (e) => {
        if (!this.active) return;
        const p = getPos(e);
        if (this.tool === 'slab' && this.cmdData.pts && this.cmdData.pts.length >= 3) { this.finishSlab(); return; }
        const vp = this.getViewportAt(p.x, p.y);
        const isLeftCol = (this.layoutMode === 'single' || vp.x === 0);
        const isTopRow = (this.layoutMode === 'single' || vp.y === 0);
        const lx = vp.x + (isLeftCol ? 92 : 12);
        const ly = vp.y + (isTopRow ? 58 : 12);
        if (p.x >= lx && p.x <= lx + 175 && p.y >= ly && p.y <= ly + 26) {
          this.activeViewport = vp.id;
          this.setLayoutMode(this.layoutMode === 'quad' ? 'single' : 'quad');
        }
      });

      hud.addEventListener('pointerdown', (e) => {
        if (!this.active) return;
        this.closeAllPopovers();
        hud.setPointerCapture(e.pointerId);
        const p = getPos(e);
        const vp = this.getViewportAt(p.x, p.y);
        this.activeViewport = vp.id;
        this.pointers.set(e.pointerId, { x: p.x, y: p.y, type: e.pointerType });

        if (this.pointers.size === 2) {
          const pts = Array.from(this.pointers.values());
          this.dragMode = 'pinch';
          this.dragStart = {
            vp, dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
            midX: (pts[0].x + pts[1].x) / 2, midY: (pts[0].y + pts[1].y) / 2,
            cam: JSON.parse(JSON.stringify(this.cameras[vp.id]))
          };
          return;
        }

        if (e.button === 2 || e.button === 1) {
          const cam = this.cameras[vp.id];
          const isPan = e.shiftKey || e.button === 1 || cam.type === 'ortho';
          this.dragMode = isPan ? 'pan' : 'orbit';
          this.dragStart = { x: p.x, y: p.y, vp, cam: JSON.parse(JSON.stringify(cam)) };
          return;
        }

        const gb = this.hitTestGumball(p.x, p.y, vp);
        if (gb) {
          const center = this.getGumballCenter();
          const ray = this.screenToRay(p.x, p.y, vp);
          const dir = (gb === 'x' || gb === 'scaleX') ? [1,0,0] : ((gb === 'y' || gb === 'scaleY') ? [0,1,0] : [0,0,1]);
          const t0 = closestParamOnAxis(ray.ro, ray.rd, center, dir);
          this.dragMode = 'gumball';
          this.gumballDrag = {
            axis: gb, vp, startX: p.x, startY: p.y,
            moved: false, altCopy: e.altKey,
            center, axisDir: dir, t0: t0 ?? 0,
            solids: null
          };
          return;
        }

        this.dragMode = 'pending';
        this.dragStart = {
          x: p.x, y: p.y, vp, shift: e.shiftKey, pointerType: e.pointerType,
          cam: JSON.parse(JSON.stringify(this.cameras[vp.id])), moved: false
        };
      });

      hud.addEventListener('pointermove', (e) => {
        if (!this.active) return;
        const p = getPos(e);
        if (this.pointers.has(e.pointerId)) {
          this.pointers.get(e.pointerId).x = p.x;
          this.pointers.get(e.pointerId).y = p.y;
        }

        if (this.dragMode === 'pinch' && this.pointers.size === 2) {
          const pts = Array.from(this.pointers.values());
          const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
          const midX = (pts[0].x + pts[1].x) / 2, midY = (pts[0].y + pts[1].y) / 2;
          const factor = this.dragStart.dist / d;
          const cam = this.cameras[this.dragStart.vp.id];
          if (cam.type === 'persp') cam.dist = Math.max(1.5, Math.min(250, this.dragStart.cam.dist * factor));
          else cam.size = Math.max(1, Math.min(180, this.dragStart.cam.size * factor));
          this.panCameraDelta(this.dragStart.vp, this.dragStart.cam, midX - this.dragStart.midX, midY - this.dragStart.midY);
          this.requestRender(); return;
        }

        if (this.dragMode === 'pending' && this.dragStart) {
          if (Math.hypot(p.x - this.dragStart.x, p.y - this.dragStart.y) > 6) {
            this.dragStart.moved = true;
            if (this.dragStart.pointerType === 'touch') {
              const cam = this.cameras[this.dragStart.vp.id];
              this.dragMode = cam.type === 'ortho' ? 'pan' : 'orbit';
            } else if (this.tool === 'select') {
              this.dragMode = 'selbox';
              this.selBox3d = { vp: this.dragStart.vp, x0: this.dragStart.x, y0: this.dragStart.y, x1: p.x, y1: p.y };
            }
          }
        }

        if (this.dragMode === 'selbox' && this.selBox3d) {
          this.selBox3d.x1 = p.x; this.selBox3d.y1 = p.y;
          this.requestRender(); return;
        }

        if (this.dragMode === 'orbit' && this.dragStart) {
          const dx = p.x - this.dragStart.x, dy = p.y - this.dragStart.y;
          const cam = this.cameras[this.dragStart.vp.id];
          cam.yaw = this.dragStart.cam.yaw - dx * 0.008;
          cam.pitch = Math.max(-Math.PI * 0.48, Math.min(Math.PI * 0.48, this.dragStart.cam.pitch + dy * 0.008));
          this.requestRender(); return;
        }

        if (this.dragMode === 'pan' && this.dragStart) {
          this.panCameraDelta(this.dragStart.vp, this.dragStart.cam, p.x - this.dragStart.x, p.y - this.dragStart.y);
          this.requestRender(); return;
        }

        if (this.dragMode === 'gumball' && this.gumballDrag) {
          const gd = this.gumballDrag;
          const dxPx = p.x - gd.startX, dyPx = p.y - gd.startY;
          if (!gd.moved) {
            if (Math.hypot(dxPx, dyPx) < 5) return;
            // Enforce locked layer guard
            if (this.selected3dIds.size > 0 && Array.from(this.selected3dIds).every(id => {
              const s = this.ensure3dArray().find(x => x.id === id);
              return s && this.isLayerLocked(s.layerId);
            })) {
              this.bridge.showToast('Capa bloqueada: desbloquéala para mover con Gumball');
              this.dragMode = null; this.gumballDrag = null; return;
            }
            gd.moved = true;
            this.bridge.pushUndo();
            if (gd.altCopy && this.selected3dIds.size > 0) {
              const dupSel = new Set();
              for (const id of this.selected3dIds) {
                const src = this.ensure3dArray().find(x => x.id === id);
                if (!src) continue;
                const cp = JSON.parse(JSON.stringify(src));
                cp.id = 's3d_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
                cp.linked = false; delete cp.source2dId; delete cp.sourceHoleIds;
                this.ensure3dArray().push(cp);
                dupSel.add(cp.id);
              }
              this.selected3dIds = dupSel;
            }
            if (gd.axis === 'extrude' && this.selected3dIds.size === 0 && this.selected2dIds.size > 0) {
              const firstId = Array.from(this.selected2dIds)[0];
              const e2 = (this.state.entities || []).find(x => x.id === firstId);
              const res = this.extrude2DEntity(e2, 0.2, { linked: true, skipUndo: true });
              if (!res.ok) { this.bridge.showToast(res.reason); this.dragMode = null; this.gumballDrag = null; return; }
            }
            gd.solids = Array.from(this.selected3dIds)
              .map(id => { const s = this.ensure3dArray().find(x => x.id === id); return (s && !this.isLayerLocked(s.layerId)) ? { ref: s, init: JSON.parse(JSON.stringify(s)) } : null; })
              .filter(Boolean);
          }

          // Camera-independent exact 3D ray-axis closest point projection!
          const ray = this.screenToRay(p.x, p.y, gd.vp);
          let delta = 0, factor = 1, deg = 0;
          if (gd.axis === 'x' || gd.axis === 'y' || gd.axis === 'z' || gd.axis === 'extrude' || gd.axis.startsWith('scale')) {
            const t1 = closestParamOnAxis(ray.ro, ray.rd, gd.center, gd.axisDir);
            const rawD = (t1 !== null) ? (t1 - gd.t0) : 0;
            delta = Math.round(rawD * 20) / 20;
            factor = Math.max(0.1, Math.round((1 + rawD / 2.5) * 20) / 20);
          } else if (gd.axis === 'rotZ') {
            deg = Math.round((dxPx * 0.5) / 5) * 5;
          }

          for (const item of (gd.solids || [])) {
            Object.assign(item.ref, JSON.parse(JSON.stringify(item.init)));
            if (gd.axis === 'x') this.translateSolid(item.ref, delta, 0, 0, false);
            else if (gd.axis === 'y') this.translateSolid(item.ref, 0, delta, 0, false);
            else if (gd.axis === 'z') { this.translateSolid(item.ref, 0, 0, delta, false); this.syncSolidParamsTo2D(item.ref); }
            else if (gd.axis === 'extrude' && item.ref.h !== undefined) { item.ref.h = Math.max(0.1, (item.init.h || 1) + delta); this.syncSolidParamsTo2D(item.ref); }
            else if (gd.axis === 'rotZ') item.ref.rotZ = (item.init.rotZ || 0) + deg;
            else if (gd.axis.startsWith('scale')) this.scaleSolidAxis(item.ref, item.init, gd.axis, factor);
          }

          const tagTxt = gd.axis === 'rotZ' ? `∠ ${deg >= 0 ? '+' : ''}${deg}°`
            : (gd.axis.startsWith('scale') ? `Escala ×${factor.toFixed(2)}`
            : `${gd.axis === 'extrude' ? 'H' : 'Δ' + gd.axis.toUpperCase()}: ${delta >= 0 ? '+' : ''}${delta.toFixed(2)} m${gd.altCopy ? ' (Copia)' : ''}`);
          this.liveHudTag = { x: p.x, y: p.y, text: tagTxt };
          this.invalidateCache();
          this.syncInspector();
          this.requestRender();
          return;
        }

        const vp = this.getViewportAt(p.x, p.y);
        const gb = this.hitTestGumball(p.x, p.y, vp);
        if (gb !== this.hoveredGumball) {
          this.hoveredGumball = gb;
          hud.style.cursor = gb ? 'grab' : 'crosshair';
          this.requestRender();
        }
        this.computeCursor3D(p.x, p.y, vp);
        this.liveHudTag = null;

        if (this.tool === 'box' && this.cmdStage === 'p2' && this.cmdData.p1) {
          const w = Math.abs(this.cursor3d[0] - this.cmdData.p1[0]), d = Math.abs(this.cursor3d[1] - this.cmdData.p1[1]);
          this.liveHudTag = { x: p.x, y: p.y, text: `${w.toFixed(2)} × ${d.toFixed(2)} m` };
          this.requestRender();
        } else if (this.tool === 'cylinder' && this.cmdStage === 'r' && this.cmdData.center) {
          const r = Math.hypot(this.cursor3d[0] - this.cmdData.center[0], this.cursor3d[1] - this.cmdData.center[1]);
          this.liveHudTag = { x: p.x, y: p.y, text: `R: ${r.toFixed(2)} m` };
          this.requestRender();
        } else if ((this.tool === 'box' && this.cmdStage === 'h')
          || (this.tool === 'cylinder' && this.cmdStage === 'h')
          || (this.tool === 'extrude' && this.cmdStage === 'extrude_h')) {
          const { ro, rd } = this.screenToRay(p.x, p.y, vp);
          const refPt = this.cmdData.p2 || this.cmdData.center || (this.cmdData.curve && [this.cmdData.curve[0].x, this.cmdData.curve[0].y, this.cmdData.z0]) || [0,0,0];
          const tZ = closestParamOnAxis(ro, rd, refPt, [0, 0, 1]);
          if (tZ !== null) {
            this.cmdData.height = Math.max(0.1, Math.round(tZ * 20) / 20);
            this.setPrompt(`ALTURA Z: ${this.cmdData.height.toFixed(2)} m (Clic o escribe valor + Enter) ›`);
            this.liveHudTag = { x: p.x, y: p.y, text: `H: ${this.cmdData.height.toFixed(2)} m` };
          }
          this.requestRender();
        } else if (this.tool !== 'select') {
          this.requestRender();
        }
      });

      const endPointer = (e) => {
        if (!this.active) return;
        this.pointers.delete(e.pointerId);
        if (this.dragMode === 'pending' && this.dragStart && !this.dragStart.moved) {
          this.handleCanvasClick(this.dragStart.x, this.dragStart.y, this.dragStart.vp, this.dragStart.shift);
        }
        if (this.dragMode === 'selbox' && this.selBox3d) {
          this.selectByBox3d(this.selBox3d, this.dragStart && this.dragStart.shift);
          this.selBox3d = null;
          this.requestRender();
        }
        if (this.dragMode === 'gumball' && this.gumballDrag) {
          if (!this.gumballDrag.moved) {
            this.openGumballNumericPopup(this.gumballDrag.axis, this.gumballDrag.startX, this.gumballDrag.startY);
          } else {
            // If syncMoveTo2D is enabled, propagate final XY displacement cleanly
            if (this.syncMoveTo2D && (this.gumballDrag.axis === 'x' || this.gumballDrag.axis === 'y')) {
              for (const item of (this.gumballDrag.solids || [])) {
                const s = item.ref;
                if (s.type === 'extrusion' && s.source2dId && s.linked !== false && ((s.dx || 0) !== (item.init.dx || 0) || (s.dy || 0) !== (item.init.dy || 0))) {
                  const ddx = (s.dx || 0) - (item.init.dx || 0), ddy = (s.dy || 0) - (item.init.dy || 0);
                  s.dx = item.init.dx || 0; s.dy = item.init.dy || 0;
                  this.translateSolid(s, ddx, ddy, 0, true);
                }
              }
              this.invalidateCache();
            }
            this.bridge.autoSave();
          }
          this.liveHudTag = null;
          this.requestRender();
        }
        if (this.pointers.size === 0) {
          this.dragMode = null; this.dragStart = null; this.gumballDrag = null;
        }
      };
      hud.addEventListener('pointerup', endPointer);
      hud.addEventListener('pointercancel', endPointer);

      hud.addEventListener('wheel', (e) => {
        if (!this.active) return;
        e.preventDefault();
        const vp = this.getViewportAt(e.clientX, e.clientY);
        this.activeViewport = vp.id;
        const cam = this.cameras[vp.id];
        const modeMul = e.deltaMode === 1 ? 32 : (e.deltaMode === 2 ? 400 : 1);
        const rawDy = (e.deltaY || (e.wheelDeltaY ? -e.wheelDeltaY / 3 : 0)) * modeMul;
        if (Math.abs(rawDy) < 1e-4) return;
        const clampedDy = Math.max(-180, Math.min(180, rawDy));
        const sens = (e.ctrlKey || e.metaKey) ? 0.009 : 0.0016;
        const factor = Math.exp(clampedDy * sens);
        if (cam.type === 'persp') cam.dist = Math.max(1.2, Math.min(300, cam.dist * factor));
        else cam.size = Math.max(0.8, Math.min(200, cam.size * factor));
        this.requestRender();
      }, { passive: false });

      window.addEventListener('keydown', (e) => {
        if (!this.active) return;
        const tag = (e.target && e.target.tagName) || '';
        const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
        if (e.target && e.target.id === 'r3d-cmd-input') {
          if (e.key === 'Enter') {
            e.preventDefault(); e.stopImmediatePropagation();
            this.executeCommandText(e.target.value);
            e.target.value = ''; e.target.blur();
          } else if (e.key === 'Escape') {
            e.preventDefault(); e.stopImmediatePropagation();
            e.target.value = ''; e.target.blur(); this.cancelTool();
          }
          return;
        }
        if (inInput) return;

        e.stopImmediatePropagation();
        if (e.key === 'Escape') { this.closeAllPopovers(); this.cancelTool(); return; }
        if (e.key === 'Enter' || e.key === ' ') {
          if (this.tool === 'slab') { e.preventDefault(); this.finishSlab(); return; }
          if (this.cmdStage === 'h' || this.cmdStage === 'extrude_h') {
            e.preventDefault();
            this.executeCommandText(String(this.cmdData.height || 2.8));
            return;
          }
        }
        if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); this.deleteSelected(); return; }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) this.bridge.redo(); else this.bridge.undo();
          this.invalidateCache(); this.syncInspector(); this.requestRender();
          return;
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
          e.preventDefault(); this.bridge.redo();
          this.invalidateCache(); this.syncInspector(); this.requestRender();
          return;
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); this.duplicateSelected([0.5, 0.5, 0]); return; }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); this.selectAll3D(); return; }
        if (/^[0-9.\-]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const inp = document.getElementById('r3d-cmd-input');
          if (inp) { inp.focus(); inp.value = e.key; e.preventDefault(); }
          return;
        }
        const k = e.key.toLowerCase();
        if (k === 'v') this.setLayoutMode(this.layoutMode === 'quad' ? 'single' : 'quad');
        else if (k === '1') this.focusCamera('persp');
        else if (k === '2') this.focusCamera('top');
        else if (k === '3') this.focusCamera('front');
        else if (k === '4') this.focusCamera('right');
        else if (k === 'z') this.zoomExtents();
        else if (k === 'w') this.setDisplayMode('wireframe');
        else if (k === 's') this.setDisplayMode('shaded');
        else if (k === 'g') this.setDisplayMode('ghosted');
        else if (k === 'a') this.setDisplayMode('arctic');
        else if (k === 'b') this.setTool('box');
        else if (k === 'c') this.setTool('cylinder');
        else if (k === 'e') this.setTool('extrude');
        else if (k === 'l') this.setTool('slab');
        else if (k === 'm') this.setTool('move');
        else if (k === 'r') this.setTool('rotate');
      }, true);

      window.addEventListener('resize', () => { if (this.active) this.resize(); });

      // Toolbar & Popover Bindings
      const byId = (id) => document.getElementById(id);
      byId('r3d-btn-single')?.addEventListener('click', () => this.setLayoutMode('single'));
      byId('r3d-btn-quad')?.addEventListener('click', () => this.setLayoutMode('quad'));
      byId('r3d-btn-zext')?.addEventListener('click', () => this.zoomExtents());
      byId('r3d-btn-automuros')?.addEventListener('click', (e) => { e.stopPropagation(); this.togglePopover('r3d-btn-automuros', 'r3d-auto3d-pop'); });
      byId('r3d-btn-make2d')?.addEventListener('click', (e) => { e.stopPropagation(); this.togglePopover('r3d-btn-make2d', 'r3d-make2d-pop'); });
      byId('r3d-a3d-run')?.addEventListener('click', () => {
        const opts = {
          scope: byId('r3d-a3d-scope')?.value || 'all',
          height: Math.max(0.05, parseFloat(byId('r3d-a3d-h')?.value) || 2.8),
          z: parseFloat(byId('r3d-a3d-z')?.value) || 0,
          linked: byId('r3d-a3d-link')?.checked !== false,
          skipExisting: byId('r3d-a3d-skip')?.checked !== false,
          detectHoles: byId('r3d-a3d-holes')?.checked !== false
        };
        this.closeAllPopovers();
        this.autoExtrudeFrom2D(opts);
      });
      byId('r3d-m2d-run')?.addEventListener('click', () => {
        const oxRaw = byId('r3d-m2d-ox')?.value, oyRaw = byId('r3d-m2d-oy')?.value;
        const opts = {
          view: byId('r3d-m2d-view')?.value || 'current',
          separateHidden: byId('r3d-m2d-hidden')?.checked !== false,
          deduplicate: byId('r3d-m2d-dedup')?.checked !== false,
          originX: oxRaw !== '' ? parseFloat(oxRaw) : null,
          originY: oyRaw !== '' ? parseFloat(oyRaw) : null
        };
        this.closeAllPopovers();
        this.runMake2D(opts);
      });
      byId('r3d-btn-section2d')?.addEventListener('click', () => this.generateSection2D());
      byId('r3d-btn-undo')?.addEventListener('click', () => { this.bridge.undo(); this.invalidateCache(); this.syncInspector(); this.requestRender(); });
      byId('r3d-btn-redo')?.addEventListener('click', () => { this.bridge.redo(); this.invalidateCache(); this.syncInspector(); this.requestRender(); });

      byId('r3d-gb-inp')?.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.closeGumballNumericPopup(); return; }
        if (e.key === 'Enter') {
          e.preventDefault(); e.stopPropagation();
          const axis = byId('r3d-gb-popup')?.dataset.axis;
          const val = parseFloat(e.target.value.replace(',', '.'));
          this.closeGumballNumericPopup();
          this.applyGumballNumeric(axis, val);
        }
      });

      byId('r3d-btn-insp')?.addEventListener('click', (e) => {
        const insp = byId('r3d-inspector');
        insp.classList.toggle('collapsed');
        e.currentTarget.classList.toggle('active', !insp.classList.contains('collapsed'));
      });
      byId('r3d-tool-delete')?.addEventListener('click', () => this.deleteSelected());
      document.querySelectorAll('[data-r3d-cam]').forEach(btn => btn.addEventListener('click', () => this.focusCamera(btn.dataset.r3dCam)));
      document.querySelectorAll('[data-r3d-disp]').forEach(btn => btn.addEventListener('click', () => this.setDisplayMode(btn.dataset.r3dDisp)));
      document.querySelectorAll('[data-r3d-tool]').forEach(btn => btn.addEventListener('click', () => this.setTool(btn.dataset.r3dTool)));

      const setCP = (val) => {
        this.cplaneZ = parseFloat(val) || 0;
        const inp = byId('r3d-cplane-z'); if (inp) inp.value = this.cplaneZ;
        const lbl = byId('r3d-cplane-lbl'); if (lbl) lbl.textContent = `Z = ${this.cplaneZ.toFixed(2)} m`;
        this.requestRender();
      };
      byId('r3d-cplane-z')?.addEventListener('change', (e) => setCP(e.target.value));
      byId('r3d-cp-0')?.addEventListener('click', () => setCP(0));
      byId('r3d-cp-28')?.addEventListener('click', () => setCP(2.8));
      byId('r3d-cp-56')?.addEventListener('click', () => setCP(5.6));

      byId('r3d-clip-on')?.addEventListener('change', (e) => { this.clip.enabled = !!e.target.checked; this.requestRender(); });
      byId('r3d-clip-axis')?.addEventListener('change', (e) => { this.clip.axis = e.target.value; this.requestRender(); });
      byId('r3d-clip-slider')?.addEventListener('input', (e) => {
        this.clip.pos = parseFloat(e.target.value) || 0;
        const lbl = byId('r3d-clip-val'); if (lbl) lbl.textContent = `${this.clip.pos.toFixed(2)} m`;
        if (!this.clip.enabled) { this.clip.enabled = true; const cb = byId('r3d-clip-on'); if (cb) cb.checked = true; }
        this.requestRender();
      });

      byId('r3d-tog-grid')?.addEventListener('click', (e) => { this.showGrid = !this.showGrid; e.currentTarget.classList.toggle('active', this.showGrid); this.requestRender(); });
      byId('r3d-tog-gumball')?.addEventListener('click', (e) => { this.showGumball = !this.showGumball; e.currentTarget.classList.toggle('active', this.showGumball); this.requestRender(); });
      byId('r3d-tog-osnap')?.addEventListener('click', (e) => { this.osnap3d = !this.osnap3d; e.currentTarget.classList.toggle('active', this.osnap3d); this.requestRender(); });
      byId('r3d-tog-ortho')?.addEventListener('click', (e) => { this.ortho3d = !this.ortho3d; e.currentTarget.classList.toggle('active', this.ortho3d); this.requestRender(); });
    },

    panCameraDelta(vp, startCam, dx, dy) {
      const cam = this.cameras[vp.id];
      const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);
      const right = [mats.view[0], mats.view[4], mats.view[8]];
      const up    = [mats.view[1], mats.view[5], mats.view[9]];
      const scale = cam.type === 'persp' ? (startCam.dist * 0.0018) : ((startCam.size || 12) * 2 / Math.max(1, vp.h));
      cam.target = [
        startCam.target[0] - right[0] * dx * scale + up[0] * dy * scale,
        startCam.target[1] - right[1] * dx * scale + up[1] * dy * scale,
        startCam.target[2] - right[2] * dx * scale + up[2] * dy * scale
      ];
    },

    setLayoutMode(mode) { this.layoutMode = mode; this.syncUI(); this.requestRender(); },
    focusCamera(camId) { this.activeViewport = camId; if (this.layoutMode === 'quad') this.layoutMode = 'single'; this.syncUI(); this.requestRender(); },
    setDisplayMode(mode) { this.displayMode = mode; this.syncUI(); this.requestRender(); },

    syncUI() {
      document.getElementById('r3d-btn-single')?.classList.toggle('active', this.layoutMode === 'single');
      document.getElementById('r3d-btn-quad')?.classList.toggle('active', this.layoutMode === 'quad');
      document.querySelectorAll('[data-r3d-cam]').forEach(b => b.classList.toggle('active', b.dataset.r3dCam === this.activeViewport));
      document.querySelectorAll('[data-r3d-disp]').forEach(b => b.classList.toggle('active', b.dataset.r3dDisp === this.displayMode));
    },

    syncInspector() {
      const badge = document.getElementById('r3d-sel-badge');
      const box = document.getElementById('r3d-obj-props');
      const layersEl = document.getElementById('r3d-layers-list');
      if (!box || !layersEl) return;

      const totalSel = this.selected3dIds.size + this.selected2dIds.size;
      if (badge) badge.textContent = `${totalSel} sel.`;

      if (this.selected3dIds.size === 1) {
        const id = Array.from(this.selected3dIds)[0];
        const s = this.ensure3dArray().find(x => x.id === id);
        if (s) {
          const isLinked = Boolean(s.source2dId && s.linked !== false);
          const locked = this.isLayerLocked(s.layerId);
          box.innerHTML = `
            <div class="r3d-row">
              <span style="color:#cbd5e1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${s.name || s.type.toUpperCase()}${locked ? ' 🔒' : ''}</span>
              <input type="color" id="r3d-prop-col" value="${s.color || (this.bridge.getLayer(s.layerId)?.color || '#38bdf8')}" style="width:24px;height:20px;border:none;background:transparent;cursor:pointer;" ${locked ? 'disabled' : ''} />
            </div>
            ${isLinked ? `
              <div class="r3d-row">
                <span class="r3d-link-pill">🔗 Vinculado 2D</span>
                <span style="display:flex;gap:4px;">
                  <button class="r3d-btn" id="r3d-loc-2d" style="height:22px;padding:0 6px;font-size:10px;background:rgba(56,189,248,0.16);color:#7dd3fc;">↗ 2D</button>
                  <button class="r3d-btn" id="r3d-unlink-btn" style="height:22px;padding:0 6px;font-size:10px;background:rgba(255,255,255,0.08);" title="Desvincular del 2D">✕</button>
                </span>
              </div>
              <label class="r3d-check"><input type="checkbox" id="r3d-sync-xy" ${this.syncMoveTo2D ? 'checked' : ''} /> Mover origen 2D al arrastrar XY</label>
            ` : ''}
            ${s.invalidReason ? `<div class="r3d-warn-pill">⚠ ${s.invalidReason}</div>` : ''}
            ${s.sourceMissing ? `<div class="r3d-warn-pill">⚠ Origen 2D eliminado (conservando malla)</div>` : ''}
            <div class="r3d-field-grid">
              <div class="r3d-field"><label>Base Z</label><input type="number" id="r3d-p-z" class="r3d-input" step="0.1" value="${(s.z || 0).toFixed(2)}" ${locked ? 'disabled' : ''} /></div>
              ${s.h !== undefined ? `<div class="r3d-field"><label>Altura H</label><input type="number" id="r3d-p-h" class="r3d-input" step="0.1" value="${(s.h || 1).toFixed(2)}" ${locked ? 'disabled' : ''} /></div>` : ''}
              <div class="r3d-field"><label>Rot Z°</label><input type="number" id="r3d-p-rot" class="r3d-input" step="15" value="${(s.rotZ || 0).toFixed(0)}" ${locked ? 'disabled' : ''} /></div>
            </div>
            ${s.type === 'box' ? `
              <div class="r3d-field-grid">
                <div class="r3d-field"><label>Ancho X</label><input type="number" id="r3d-p-w" class="r3d-input" step="0.1" value="${(s.w || 1).toFixed(2)}" ${locked ? 'disabled' : ''} /></div>
                <div class="r3d-field"><label>Fondo Y</label><input type="number" id="r3d-p-d" class="r3d-input" step="0.1" value="${(s.d || 1).toFixed(2)}" ${locked ? 'disabled' : ''} /></div>
              </div>
            ` : ''}
            ${s.type === 'cylinder' ? `
              <div class="r3d-field"><label>Radio R</label><input type="number" id="r3d-p-r" class="r3d-input" step="0.05" value="${(s.radius || 1).toFixed(2)}" ${locked ? 'disabled' : ''} /></div>
            ` : ''}
          `;
          const bindProp = (elId, key, minVal = -9999) => {
            document.getElementById(elId)?.addEventListener('change', (e) => {
              if (this.isLayerLocked(s.layerId)) return this.bridge.showToast('Capa bloqueada');
              this.bridge.pushUndo();
              s[key] = Math.max(minVal, parseFloat(e.target.value) || 0);
              if (key === 'h' || key === 'z') this.syncSolidParamsTo2D(s);
              this.invalidateCache(s.id); this.bridge.autoSave(); this.requestRender();
            });
          };
          bindProp('r3d-p-z', 'z'); bindProp('r3d-p-h', 'h', 0.05);
          bindProp('r3d-p-rot', 'rotZ'); bindProp('r3d-p-w', 'w', 0.05);
          bindProp('r3d-p-d', 'd', 0.05); bindProp('r3d-p-r', 'radius', 0.05);
          document.getElementById('r3d-prop-col')?.addEventListener('input', (e) => {
            if (this.isLayerLocked(s.layerId)) return;
            s.color = e.target.value; this.bridge.autoSave(); this.requestRender();
          });
          document.getElementById('r3d-loc-2d')?.addEventListener('click', () => this.locateIn2D(s));
          document.getElementById('r3d-unlink-btn')?.addEventListener('click', () => this.unlinkSolid(s));
          document.getElementById('r3d-sync-xy')?.addEventListener('change', (e) => { this.syncMoveTo2D = !!e.target.checked; });
        }
      } else if (this.selected2dIds.size > 0) {
        const firstId = Array.from(this.selected2dIds)[0];
        const linkedSolid = this.ensure3dArray().find(s => s.source2dId === firstId);
        box.innerHTML = `
          <div style="color:#cbd5e1;font-size:11px;">Curva 2D seleccionada (${this.selected2dIds.size}).</div>
          ${linkedSolid
            ? `<button class="r3d-btn" id="r3d-sel-linked" style="justify-content:center;width:100%;background:rgba(56,189,248,0.18);color:#7dd3fc;">Seleccionar sólido vinculado</button>`
            : `<button class="r3d-btn accent" id="r3d-quick-ext" style="justify-content:center;width:100%;">Extruir vinculado (2.80 m)</button>`}
        `;
        document.getElementById('r3d-sel-linked')?.addEventListener('click', () => {
          this.selected2dIds.clear(); this.selected3dIds = new Set([linkedSolid.id]);
          this.syncInspector(); this.requestRender();
        });
        document.getElementById('r3d-quick-ext')?.addEventListener('click', () => {
          const e2 = (this.state.entities || []).find(x => x.id === firstId);
          const res = this.extrude2DEntity(e2, 2.8, { linked: true });
          if (!res.ok) this.bridge.showToast(res.reason);
        });
      } else {
        box.innerHTML = `<div style="color:#64748b;font-size:11px;">Selecciona un sólido o curva 2D para editar sus dimensiones o usar el Gumball.</div>`;
      }

      layersEl.innerHTML = '';
      for (const lay of (this.state.layers || [])) {
        const row = document.createElement('div');
        row.className = 'r3d-layer-item';
        row.innerHTML = `
          <span style="display:flex;align-items:center;gap:6px;overflow:hidden;">
            <span class="r3d-swatch" style="background:${lay.color || '#fff'};opacity:${lay.visible ? 1 : 0.25};"></span>
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:${lay.visible ? 1 : 0.45};">${lay.name}${lay.locked ? ' 🔒' : ''}</span>
          </span>
          <span style="font-size:11px;opacity:${lay.visible ? 0.9 : 0.35};">${lay.visible ? '👁' : '✕'}</span>
        `;
        row.addEventListener('click', () => {
          lay.visible = !lay.visible;
          this.bridge.autoSave();
          this.syncInspector();
          this.requestRender();
        });
        layersEl.appendChild(row);
      }
    }
  };

  // Expose math & geometry helpers for Rhino3D extension module and tests
  Rhino3D._geom = {
    v3, m4, hexToRgb01, closestParamOnAxis,
    polySignedArea, cleanPolygonPoints, validateContour2D, pointInPoly2D,
    triangulate2D, groupContoursWithHoles, triArea3D, aabbOverlap,
    runCSG, buildSolidMesh, extract2DCurvePoints,
    rayIntersectsTri, rayPlaneZ, rayPlanePointNormal,
    intersectPlaneTriangle, chainSegments2D, hashPointsList
  };
  window.SOBRECOTA_3D = Rhino3D;

  // ==================== MASTER 28-TEST AUTOMATED AUDIT SUITE ====================
  window.runMasterAuditTests = function () {
    const b = window.SOBRECOTA_BRIDGE;
    const r3 = window.SOBRECOTA_3D;
    if (!b || !r3) return { error: 'Bridge or 3D engine not loaded' };
    if (!r3.initialized) r3.init(b);

    const st = b.state;
    const snap = {
      entities: JSON.stringify(st.entities),
      entities3d: JSON.stringify(st.entities3d || []),
      layers: JSON.stringify(st.layers),
      textStyles: JSON.stringify(st.textStyles),
      textPrefs: JSON.stringify(st.textPrefs),
      activeTextStyle: st.activeTextStyle,
      activeSpace: st.activeSpace,
      undoStack: st.undoStack.slice(),
      redoStack: st.redoStack.slice(),
      zoom: st.zoom, panX: st.panX, panY: st.panY, viewRotation: st.viewRotation,
      suppress: !!st._suppressAutoSave
    };

    const results = [];
    const check = (num, name, pass, detail = '') => results.push({ num, name, pass: Boolean(pass), detail });
    st._suppressAutoSave = true;

    try {
      st.entities = [];
      st.entities3d = [];
      st.undoStack = [];
      st.redoStack = [];
      r3.invalidateCache();

      // Prueba 1: Dibujar rectángulo 2D y extruirlo (vinculado)
      const rect1 = { id: 'p1_rect', type: 'rect', layerId: 'muros', p1: { x: 0, y: 0 }, p2: { x: 5, y: 4 } };
      st.entities.push(rect1);
      const ex1 = r3.extrude2DEntity(rect1, 2.80, { linked: true });
      const m1 = ex1.ok ? r3.getMesh(ex1.solid) : null;
      check(1, 'Dibujar rectángulo 2D y extruirlo (5×4×2.80)', ex1.ok && m1 && Math.abs((m1.bbox.max[0]-m1.bbox.min[0]) - 5) < 1e-3 && Math.abs((m1.bbox.max[2]-m1.bbox.min[2]) - 2.8) < 1e-3);

      // Prueba 2: Modificar contorno original (5->6m) y comprobar sólido vinculado sin duplicados
      rect1.p2.x = 6;
      r3.syncLinkedSolidsFrom2D(true);
      const m2 = r3.getMesh(ex1.solid);
      check(2, 'Modificar contorno 2D (6m) actualiza sólido vinculado sin duplicar', st.entities3d.length === 1 && Math.abs((m2.bbox.max[0]-m2.bbox.min[0]) - 6) < 1e-3 && Math.abs(ex1.solid.h - 2.8) < 1e-3);

      // Prueba 3: Modificar altura 3D conservando planta 2D
      ex1.solid.h = 3.40;
      r3.syncSolidParamsTo2D(ex1.solid);
      check(3, 'Modificar altura 3D (3.40m) conserva planta 2D y actualiza extrudeHeight', rect1.p2.x === 6 && rect1.p2.y === 4 && Math.abs(rect1.extrudeHeight - 3.40) < 1e-3);

      // Prueba 4: Repetir extrusión automática sin duplicar
      const ae1 = r3.autoExtrudeFrom2D({ scope: 'all', height: 2.8, linked: true, skipExisting: true });
      const ae2 = r3.autoExtrudeFrom2D({ scope: 'all', height: 2.8, linked: true, skipExisting: true });
      check(4, 'Repetir Auto-3D no genera duplicados', ae1.created === 0 && ae2.created === 0 && st.entities3d.length === 1);

      // Prueba 5: Intentar extruir polilínea abierta (debe rechazar)
      const openPl = { id: 'p5_open', type: 'polyline', layerId: 'muros', closed: false, points: [{ x: 0, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 2 }] };
      const exOpen = r3.extrude2DEntity(openPl, 2.8);
      check(5, 'Rechaza extrusión de polilínea abierta', !exOpen.ok && /abierto/i.test(exOpen.reason));

      // Prueba 6: Extruir figura cóncava (en L)
      const lPoly = { id: 'p6_L', type: 'polyline', layerId: 'muros', closed: true, points: [{x:10,y:0},{x:14,y:0},{x:14,y:1},{x:11,y:1},{x:11,y:4},{x:10,y:4}] };
      st.entities.push(lPoly);
      const exL = r3.extrude2DEntity(lPoly, 2.8);
      const mL = exL.ok ? r3.getMesh(exL.solid) : null;
      check(6, 'Extruir figura cóncava (L) triangula tapas y muros correctamente', exL.ok && mL && mL.tris.length >= 20);

      // Prueba 7: Extruir recinto con hueco interior
      const outer = [{x:20,y:0},{x:26,y:0},{x:26,y:6},{x:20,y:6}];
      const hole  = [{x:22,y:2},{x:24,y:2},{x:24,y:4},{x:22,y:4}];
      const exH = r3.commitSolid({ type: 'extrusion', name: 'RecintoHueco', layerId: 'muros', points: outer, holes: [hole], z: 0, h: 2.8 });
      const mH = r3.getMesh(exH);
      // Area of top cap triangles should equal 6*6 - 2*2 = 32 m² (not 36 m²!)
      const topArea = mH.tris.filter(t => Math.abs(t[0][2]-2.8)<1e-3 && Math.abs(t[1][2]-2.8)<1e-3 && Math.abs(t[2][2]-2.8)<1e-3).reduce((acc, t) => acc + triArea3D(t[0], t[1], t[2]), 0);
      check(7, 'Extruir recinto con hueco interior (área tapa = 32 m²)', Math.abs(topArea - 32.0) < 0.05, `topArea=${topArea.toFixed(2)}`);

      // Prueba 8: Abertura de puerta mediante diferencia booleana
      const wall = r3.commitSolid({ type: 'box', name: 'Muro', layerId: 'muros', x: 0, y: 12, z: 0, w: 5.0, d: 0.15, h: 2.8 });
      const doorCut = r3.commitSolid({ type: 'box', name: 'Vano', layerId: 'muros', x: 0, y: 12, z: 0, w: 0.90, d: 0.60, h: 2.10 });
      const boolRes = r3.runBooleanOp(wall, doorCut, 'subtract');
      check(8, 'Diferencia booleana genera vano de puerta en muro', boolRes.ok && boolRes.solid && boolRes.solid.tris.length > 12);

      // Prueba 9: Mover sólido con Gumball a distancia exacta
      const boxG = r3.commitSolid({ type: 'box', name: 'BoxGumball', layerId: 'muros', x: 0, y: -5, z: 0, w: 2, d: 2, h: 2 });
      r3.selected3dIds = new Set([boxG.id]);
      r3.applyGumballNumeric('z', 2.80);
      r3.applyGumballNumeric('x', 1.50);
      check(9, 'Gumball numérico mueve distancia exacta (ΔZ=2.80, ΔX=1.50)', Math.abs(boxG.z - 2.80) < 1e-5 && Math.abs(boxG.x - 1.50) < 1e-5);

      // Prueba 10: Cambiar de perspectiva a planta sin perder geometría
      const countBeforeCam = st.entities3d.length;
      r3.focusCamera('top');
      r3.focusCamera('persp');
      check(10, 'Cambio Perspectiva ↔ Planta conserva geometría intacta', st.entities3d.length === countBeforeCam && r3.activeViewport === 'persp');

      // Prueba 11: Ocultar capa en 2D oculta sólidos en 3D
      const murosLay = b.getLayer('muros');
      murosLay.visible = false;
      const visSolids = st.entities3d.filter(s => { const l = b.getLayer(s.layerId); return !l || (l.visible && !l.frozen); });
      murosLay.visible = true;
      check(11, 'Ocultar capa en 2D oculta sólidos en 3D', visSolids.length === 0);

      // Prueba 12: Guardar y recuperar modelo con múltiples extrusiones vinculadas
      st._suppressAutoSave = false;
      b.autoSave();
      const savedRaw = localStorage.getItem('sobrecota_cad_model_v1');
      const savedObj = savedRaw ? JSON.parse(savedRaw) : null;
      st._suppressAutoSave = true;
      check(12, 'Persistencia conserva entities3d + vínculos source2dId', savedObj && Array.isArray(savedObj.entities3d) && savedObj.entities3d.some(s => s.source2dId === 'p1_rect'));

      // Prueba 13, 14, 15: Make2D Elevación Frontal, Planta y separación Visible/Ocultas
      st.entities3d = [
        { id: 'm2d_b1', type: 'box', layerId: 'muros', x: 0, y: 0, z: 0, w: 4, d: 2, h: 3 },
        { id: 'm2d_b2', type: 'box', layerId: 'muros', x: 0, y: 3, z: 0, w: 2, d: 2, h: 2 } // behind b1 in front view!
      ];
      r3.invalidateCache();
      const mkFront = r3.runMake2D({ view: 'front', separateHidden: true, deduplicate: true, originX: 30, originY: 0 });
      const mkTop = r3.runMake2D({ view: 'top', separateHidden: true, deduplicate: true, originX: 40, originY: 0 });
      const hasVisLay = st.entities.some(e => e.layerId === 'make2d_visible');
      const hasHidLay = st.entities.some(e => e.layerId === 'make2d_ocultas');
      check(13, 'Make2D Elevación Frontal genera líneas válidas', mkFront.visible > 0, `vis=${mkFront.visible}, hid=${mkFront.hidden}`);
      check(14, 'Make2D Planta genera líneas válidas', mkTop.visible > 0, `vis=${mkTop.visible}, hid=${mkTop.hidden}`);
      check(15, 'Make2D separa líneas visibles y ocultas en capas dedicadas', hasVisLay && hasHidLay && mkFront.hidden > 0);

      // Extra: Corte real con Hatch (Sección 2D)
      const secRes = r3.generateSection2D({ axis: 'z', pos: 1.5, includeHatch: true, includeProjection: true });
      const hasCutHatch = st.entities.some(e => e.layerId === 'make2d_cortes' && e.type === 'hatch');
      check('15b', 'Corte 2D intersecta sólidos y genera polilínea + Hatch', secRes.closedLoops >= 2 && hasCutHatch);

      // Pruebas 16-25: Sistema completo de TEXTO / MTEXT
      st.entities = [];
      b.startInlineTextEditor({ pos: { x: 10, y: 5 }, kind: 'text', boxWidth: 0 });
      const ed = document.getElementById('cad-inline-text-editor');
      ed.innerText = 'LIVING COMEDOR';
      b.commitInlineTextEditor();
      const tx1 = st.entities.find(e => e.type === 'text' && e.kind === 'text');
      check(16, 'Insertar texto simple (TEXT)', Boolean(tx1 && tx1.text === 'LIVING COMEDOR' && tx1.pos.x === 10 && tx1.pos.y === 5));

      b.startInlineTextEditor({ pos: { x: 10, y: 8 }, kind: 'mtext', boxWidth: 3.5 });
      ed.innerText = 'PLANTA NIVEL 1\nESCALA 1:50';
      b.commitInlineTextEditor();
      const mt1 = st.entities.find(e => e.type === 'text' && e.kind === 'mtext');
      check(17, 'Insertar MTEXT multilínea', Boolean(mt1 && mt1.text.includes('\n') && mt1.boxWidth === 3.5));

      // Prueba 18: Editar mediante doble clic sin duplicar
      const countPreEdit = st.entities.length;
      b.startInlineTextEditor({ entity: tx1, pos: tx1.pos, kind: tx1.kind, boxWidth: 0 });
      ed.innerText = 'ESTAR PRINCIPAL';
      b.commitInlineTextEditor();
      const tx1After = st.entities.find(e => e.id === tx1.id);
      check(18, 'Editar texto (doble clic) actualiza sin duplicar', st.entities.length === countPreEdit && tx1After.text === 'ESTAR PRINCIPAL');

      // Prueba 19: Modificar fuente y altura SIN pisar rotación/negrita
      tx1After.rotation = 45; tx1After.bold = true;
      st.selectedIds = new Set([tx1After.id]);
      b.applyTextPanelToActiveOrSelected({ font: 'Georgia' });
      b.applyTextPanelToActiveOrSelected({ height: 0.35 });
      check(19, 'Modificar fuente y altura conserva rotación y negrita intactas', tx1After.font === 'Georgia' && Math.abs(tx1After.height - 0.35) < 1e-6 && tx1After.rotation === 45 && tx1After.bold === true);

      // Prueba 20: Zoom mientras se edita texto mantiene editor anclado exactamente a worldToScreen(pos)
      const prevSp20 = st.activeSpace;
      st.activeSpace = 'model';
      b.startInlineTextEditor({ entity: tx1After, pos: tx1After.pos, kind: 'text', boxWidth: 0 });
      st.zoom = 120;
      b.render();
      const scrZ = b.worldToScreen(tx1After.pos.x, tx1After.pos.y);
      const edLeft = parseFloat(ed.style.left), edTop = parseFloat(ed.style.top);
      b.cancelInlineTextEditor();
      st.activeSpace = prevSp20;
      check(20, 'Zoom durante edición mantiene anclaje exacto en worldToScreen(pos)', Math.abs(edLeft - scrZ.x) < 0.5 && Math.abs(edTop - scrZ.y) < 0.5, `ed=(${edLeft.toFixed(1)},${edTop.toFixed(1)}) vs scr=(${scrZ.x.toFixed(1)},${scrZ.y.toFixed(1)})`);

      // Prueba 21: Rotar texto mantiene punto de inserción y transform-origin 0 0
      tx1After.rotation = 90; tx1After.align = 'mc';
      b.startInlineTextEditor({ entity: tx1After, pos: tx1After.pos, kind: 'text', boxWidth: 0 });
      const rotTf = ed.style.transform;
      b.cancelInlineTextEditor();
      check(21, 'Rotar texto conserva pos (10,5) y aplica transform-origin + translate(-50%,-50%)', tx1After.pos.x === 10 && tx1After.pos.y === 5 && ed.style.transformOrigin.startsWith('0') && rotTf.includes('rotate(-90deg)') && rotTf.includes('translate(-50%, -50%)'));

      // Prueba 22: Espacio, Enter y ESC durante edición (ESC no crea entidad vacía ni borra existente)
      const countPreEsc = st.entities.length;
      b.startInlineTextEditor({ pos: { x: 0, y: 0 }, kind: 'text', boxWidth: 0 });
      ed.innerText = 'TEXTO CON ESPACIOS';
      b.cancelInlineTextEditor();
      check(22, 'Espacios y ESC durante edición cancela sin crear entidad vacía', st.entities.length === countPreEsc && !ed.classList.contains('open'));

      // Prueba 23: Guardar y recuperar estilos de texto
      st.textStyles.push({ name: 'AUDIT_STYLE', font: 'Georgia', height: 0.42, widthFactor: 1.0, oblique: 0, bold: true, italic: false });
      st._suppressAutoSave = false; b.autoSave(); st._suppressAutoSave = true;
      const savedSt = JSON.parse(localStorage.getItem('sobrecota_cad_model_v1') || '{}');
      check(23, 'Estilos de texto se guardan y recuperan en almacenamiento', Array.isArray(savedSt.textStyles) && savedSt.textStyles.some(s => s.name === 'AUDIT_STYLE'));

      // Prueba 24: Exportar TEXT y MTEXT a DXF AC1015 con estilos y alineación
      const dxfStr = window.buildDXFString ? window.buildDXFString({}) : '';
      check(24, 'Exportar DXF emite entidades TEXT, MTEXT y tabla STYLE con fuentes', dxfStr.includes('\nTEXT\n') && dxfStr.includes('\nMTEXT\n') && dxfStr.includes('AUDIT_STYLE') && dxfStr.includes('georgia.ttf'));

      // Prueba 25: Texto anotativo en Layout mantiene altura física (mm * pxPerMm)
      const annTxt = { id: 'p25_ann', type: 'text', kind: 'text', layerId: '0', pos: { x: 0, y: 0 }, text: 'ANOTATIVO', annotative: true, paperHeightMm: 3.0, annotScale: 100, height: 0.30 };
      const effH100 = b.getEffectiveTextHeight(annTxt);
      annTxt.annotScale = 50;
      const effH50 = b.getEffectiveTextHeight(annTxt);
      check(25, 'Texto anotativo ajusta altura modelo según escala (3mm@1:100=0.30m, @1:50=0.15m)', Math.abs(effH100 - 0.30) < 1e-4 && Math.abs(effH50 - 0.15) < 1e-4);

      // Prueba 26: UNDO / REDO compartido alternando 2D y 3D
      st.entities = [{ id: 'u_r', type: 'rect', layerId: 'muros', p1: { x: 0, y: 0 }, p2: { x: 4, y: 3 } }];
      st.entities3d = []; st.undoStack = []; st.redoStack = [];
      const uEx = r3.extrude2DEntity(st.entities[0], 2.8, { linked: true });
      b.pushUndo(); uEx.solid.h = 4.0;
      b.undo(); // h back to 2.8
      const hAfterUndo1 = st.entities3d[0]?.h;
      b.undo(); // extrusion removed
      const lenAfterUndo2 = st.entities3d.length;
      b.redo(); // extrusion back
      b.redo(); // h back to 4.0
      const hAfterRedo2 = st.entities3d[0]?.h;
      check(26, 'UNDO/REDO compartido alternando 2D y 3D es predecible', Math.abs(hAfterUndo1 - 2.8) < 1e-4 && lenAfterUndo2 === 0 && Math.abs(hAfterRedo2 - 4.0) < 1e-4);

      // Prueba 27: Invalidación de caché de mallas al editar vértice (mismo número de puntos!)
      const sCache = r3.commitSolid({ type: 'extrusion', name: 'CacheTest', layerId: 'muros', points: [{x:0,y:0},{x:2,y:0},{x:2,y:2},{x:0,y:2}], z: 0, h: 2 });
      const bboxBefore = r3.getMesh(sCache).bbox.max[0];
      sCache.points[1].x = 7; sCache.points[2].x = 7; // same 4 points, modified X!
      const bboxAfter = r3.getMesh(sCache).bbox.max[0];
      check(27, 'Caché getMesh() se invalida automáticamente al cambiar coordenadas (mismos vértices)', Math.abs(bboxBefore - 2) < 1e-4 && Math.abs(bboxAfter - 7) < 1e-4);

      // Prueba 28: Regresión visual — interfaz original intacta, sin logo RHINO 3D ni barras extra permanentes
      const noRhinoLogo = !document.querySelector('.r3d-brand');
      const hasCoreUI = Boolean(document.getElementById('space-tabs') && document.getElementById('text-studio-panel') && document.getElementById('home-screen'));
      const popoversCollapsed = !document.getElementById('r3d-auto3d-pop')?.classList.contains('open') && !document.getElementById('r3d-make2d-pop')?.classList.contains('open');
      check(28, 'Interfaz SOBRECOTA original intacta (sin rediseño, popovers colapsados)', noRhinoLogo && hasCoreUI && popoversCollapsed);

    } finally {
      st.entities = JSON.parse(snap.entities);
      st.entities3d = JSON.parse(snap.entities3d);
      st.layers = JSON.parse(snap.layers);
      st.textStyles = JSON.parse(snap.textStyles);
      if (snap.textPrefs) st.textPrefs = JSON.parse(snap.textPrefs);
      st.activeTextStyle = snap.activeTextStyle;
      st.undoStack = snap.undoStack;
      st.redoStack = snap.redoStack;
      st.zoom = snap.zoom; st.panX = snap.panX; st.panY = snap.panY; st.viewRotation = snap.viewRotation;
      st._suppressAutoSave = snap.suppress;
      r3.invalidateCache();
      b.rebuildSpatialIndex();
      b.autoSave();
      b.render();
    }
    const passed = results.filter(r => r.pass).length;
    return { total: results.length, passed, failed: results.length - passed, results };
  };
})();
