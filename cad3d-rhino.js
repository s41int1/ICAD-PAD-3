/* ============================================================================
   SOBRECOTA CAD — MÓDULO DE MODELADO PROGRESIVO ESTILO RHINOCEROS 3D
   Curvas 2D/3D · B-Spline & InterpCrv · CPlane Orientado 3D · Superficies
   PlanarSrf · ExtrudeCrv/Srf · Loft · Sweep1 · Revolve · Pipe · Cap · OffsetSrf
   Primitivas · Booleanas · Subobjetos (Cara/Arista/Vértice/Control) · Arquitectura
   100% Offline · Sin dependencias externas · Identidad visual SOBRECOTA intacta
   ============================================================================ */
(function () {
  'use strict';

  const R3 = window.SOBRECOTA_3D;
  if (!R3 || !R3._geom) {
    console.warn('SOBRECOTA_3D base engine not found for cad3d-rhino.js');
    return;
  }

  const G = R3._geom;
  const v3 = G.v3;
  const m4 = G.m4;

  // ==================== 3D GEOMETRY & CURVE MATHEMATICS ====================
  function makeBasisFromNormal(nRaw, hintX = null) {
    const n = v3.norm(nRaw);
    let x;
    if (hintX) {
      const proj = v3.sub(hintX, v3.scale(n, v3.dot(hintX, n)));
      if (v3.len(proj) > 1e-5) x = v3.norm(proj);
    }
    if (!x) {
      const ref = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      x = v3.norm(v3.cross(ref, n));
      if (Math.abs(n[2]) >= 0.9) x = [1, 0, 0];
    }
    const y = v3.norm(v3.cross(n, x));
    return { xAxis: x, yAxis: y, normal: n };
  }

  function fitPlane3D(pts3d) {
    if (!pts3d || pts3d.length < 3) return null;
    let cx = 0, cy = 0, cz = 0;
    for (const p of pts3d) { cx += p[0]; cy += p[1]; cz += p[2]; }
    const nPts = pts3d.length;
    const origin = [cx / nPts, cy / nPts, cz / nPts];
    // Newell's normal computation (robust for concave & 3D polygons)
    let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < nPts; i++) {
      const a = pts3d[i], b = pts3d[(i + 1) % nPts];
      nx += (a[1] - b[1]) * (a[2] + b[2]);
      ny += (a[2] - b[2]) * (a[0] + b[0]);
      nz += (a[0] - b[0]) * (a[1] + b[1]);
    }
    if (Math.hypot(nx, ny, nz) < 1e-7) {
      // Fallback via 3 non-collinear points
      for (let i = 1; i < nPts - 1; i++) {
        const cr = v3.cross(v3.sub(pts3d[i], pts3d[0]), v3.sub(pts3d[i + 1], pts3d[0]));
        if (v3.len(cr) > 1e-7) { nx = cr[0]; ny = cr[1]; nz = cr[2]; break; }
      }
    }
    if (Math.hypot(nx, ny, nz) < 1e-7) return null;
    const hintX = v3.sub(pts3d[1], pts3d[0]);
    const basis = makeBasisFromNormal([nx, ny, nz], hintX);
    if (basis.normal[2] < -0.9) {
      basis.normal = v3.scale(basis.normal, -1);
      basis.yAxis = v3.norm(v3.cross(basis.normal, basis.xAxis));
    }
    let maxDev = 0;
    for (const p of pts3d) {
      maxDev = Math.max(maxDev, Math.abs(v3.dot(v3.sub(p, origin), basis.normal)));
    }
    return { origin, xAxis: basis.xAxis, yAxis: basis.yAxis, normal: basis.normal, isPlanar: maxDev < 0.02, maxDev };
  }

  function projectToPlane2D(pts3d, pl) {
    return pts3d.map(p => {
      const d = v3.sub(p, pl.origin);
      return { x: v3.dot(d, pl.xAxis), y: v3.dot(d, pl.yAxis) };
    });
  }

  function unprojectFromPlane2D(pt2, pl, offsetN = 0) {
    return [
      pl.origin[0] + pl.xAxis[0] * pt2.x + pl.yAxis[0] * pt2.y + pl.normal[0] * offsetN,
      pl.origin[1] + pl.xAxis[1] * pt2.x + pl.yAxis[1] * pt2.y + pl.normal[1] * offsetN,
      pl.origin[2] + pl.xAxis[2] * pt2.x + pl.yAxis[2] * pt2.y + pl.normal[2] * offsetN
    ];
  }

  // Clamped Uniform B-Spline (Cox-de Boor evaluation)
  function buildClampedKnots(nCtrl, degree) {
    const p = Math.min(degree, nCtrl - 1);
    const m = nCtrl + p + 1;
    const knots = [];
    for (let i = 0; i < m; i++) {
      if (i <= p) knots.push(0);
      else if (i >= m - p - 1) knots.push(1);
      else knots.push((i - p) / (nCtrl - p));
    }
    return { knots, p };
  }

  function evalBSpline3D(ctrlPts, degree = 3, closed = false, samples = 48) {
    if (!ctrlPts || ctrlPts.length < 2) return ctrlPts ? ctrlPts.slice() : [];
    const n = ctrlPts.length;
    if (n === 2) return [ctrlPts[0].slice(), ctrlPts[1].slice()];
    const pts = closed ? ctrlPts.concat(ctrlPts.slice(0, Math.min(degree, n))) : ctrlPts;
    const nc = pts.length;
    const p = Math.min(degree, nc - 1);
    const knots = [];
    if (closed) {
      for (let i = 0; i < nc + p + 1; i++) knots.push(i);
    } else {
      const built = buildClampedKnots(nc, p);
      for (const k of built.knots) knots.push(k);
    }
    const uMin = knots[p], uMax = knots[nc];
    const out = [];
    const total = Math.max(12, samples);
    const basis = (i, k, u) => {
      if (k === 0) return (u >= knots[i] && u < knots[i + 1]) ? 1 : 0;
      const d1 = knots[i + k] - knots[i];
      const d2 = knots[i + k + 1] - knots[i + 1];
      let res = 0;
      if (d1 > 1e-12) res += ((u - knots[i]) / d1) * basis(i, k - 1, u);
      if (d2 > 1e-12) res += ((knots[i + k + 1] - u) / d2) * basis(i + 1, k - 1, u);
      return res;
    };
    for (let s = 0; s <= total; s++) {
      if (closed && s === total) break;
      let u = uMin + (uMax - uMin) * (s / total);
      if (!closed && s === total) { out.push(pts[nc - 1].slice()); continue; }
      if (u >= uMax) u = uMax - 1e-9;
      let x = 0, y = 0, z = 0, wSum = 0;
      for (let i = 0; i < nc; i++) {
        const b = basis(i, p, u);
        if (b > 1e-12) { x += pts[i][0] * b; y += pts[i][1] * b; z += pts[i][2] * b; wSum += b; }
      }
      if (wSum > 1e-9) out.push([x / wSum, y / wSum, z / wSum]);
    }
    return out;
  }

  // Centripetal Catmull-Rom Interpolated Curve (passes strictly through every point!)
  function evalInterpCrv3D(pts, closed = false, segsPerSpan = 12) {
    if (!pts || pts.length < 2) return pts ? pts.slice() : [];
    if (pts.length === 2) return [pts[0].slice(), pts[1].slice()];
    const n = pts.length;
    const out = [];
    const spans = closed ? n : (n - 1);
    const getP = (idx) => {
      if (closed) return pts[((idx % n) + n) % n];
      if (idx < 0) return v3.sub(v3.scale(pts[0], 2), pts[1]);
      if (idx >= n) return v3.sub(v3.scale(pts[n - 1], 2), pts[n - 2]);
      return pts[idx];
    };
    const lerpV = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    for (let i = 0; i < spans; i++) {
      const p0 = getP(i - 1), p1 = getP(i), p2 = getP(i + 1), p3 = getP(i + 2);
      const t0 = 0;
      const t1 = t0 + Math.pow(Math.max(1e-5, v3.dist(p0, p1)), 0.5);
      const t2 = t1 + Math.pow(Math.max(1e-5, v3.dist(p1, p2)), 0.5);
      const t3 = t2 + Math.pow(Math.max(1e-5, v3.dist(p2, p3)), 0.5);
      const steps = segsPerSpan;
      for (let s = 0; s < steps; s++) {
        const t = t1 + (t2 - t1) * (s / steps);
        const A1 = lerpV(p0, p1, (t - t0) / (t1 - t0));
        const A2 = lerpV(p1, p2, (t - t1) / (t2 - t1));
        const A3 = lerpV(p2, p3, (t - t2) / (t3 - t2));
        const B1 = lerpV(A1, A2, (t - t0) / (t2 - t0));
        const B2 = lerpV(A2, A3, (t - t1) / (t3 - t1));
        out.push(lerpV(B1, B2, (t - t1) / (t2 - t1)));
      }
    }
    if (!closed) out.push(pts[n - 1].slice());
    return out;
  }

  function evalArc3Pts3D(p1, p2, p3, segs = 28) {
    const pl = fitPlane3D([p1, p2, p3]);
    if (!pl) return [p1.slice(), p2.slice(), p3.slice()];
    const [a, b, c] = projectToPlane2D([p1, p2, p3], pl);
    const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
    if (Math.abs(d) < 1e-8) return [p1.slice(), p2.slice(), p3.slice()];
    const a2 = a.x * a.x + a.y * a.y, b2 = b.x * b.x + b.y * b.y, c2 = c.x * c.x + c.y * c.y;
    const ux = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
    const uy = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
    const r = Math.hypot(a.x - ux, a.y - uy);
    const a1 = Math.atan2(a.y - uy, a.x - ux);
    const aMid = Math.atan2(b.y - uy, b.x - ux);
    const a3 = Math.atan2(c.y - uy, c.x - ux);
    const normAng = (ang) => ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const d12 = normAng(aMid - a1), d13 = normAng(a3 - a1);
    const sweep = d12 < d13 ? d13 : -(Math.PI * 2 - d13);
    const out = [];
    for (let i = 0; i <= segs; i++) {
      const ang = a1 + sweep * (i / segs);
      out.push(unprojectFromPlane2D({ x: ux + Math.cos(ang) * r, y: uy + Math.sin(ang) * r }, pl));
    }
    return out;
  }

  function applyEntityTransform3D(pt, ent) {
    let p = [pt[0], pt[1], pt[2]];
    const sx = ent.sx || 1, sy = ent.sy || 1, sz = ent.sz || 1;
    const rot = (ent.rotZ || 0) * Math.PI / 180;
    if (ent._pivot && (sx !== 1 || sy !== 1 || sz !== 1 || rot)) {
      const pv = ent._pivot;
      p = [(p[0] - pv[0]) * sx + pv[0], (p[1] - pv[1]) * sy + pv[1], (p[2] - pv[2]) * sz + pv[2]];
      if (rot) {
        const c = Math.cos(rot), s = Math.sin(rot);
        const dx = p[0] - pv[0], dy = p[1] - pv[1];
        p[0] = pv[0] + dx * c - dy * s;
        p[1] = pv[1] + dx * s + dy * c;
      }
    }
    return [p[0] + (ent.dx || 0), p[1] + (ent.dy || 0), p[2] + (ent.dz || 0)];
  }

  function sampleCurve3D(ent, maxSegs = 40) {
    if (!ent) return null;
    if (ent.type === 'curve3d') {
      const kind = ent.kind || 'polyline';
      let raw = [];
      let closed = Boolean(ent.closed);
      if (kind === 'point') {
        raw = ent.points && ent.points.length ? [ent.points[0].slice()] : [[0, 0, 0]];
        closed = false;
      } else if (kind === 'circle' && ent.center && ent.radius > 0) {
        const cp = ent.cplane || { xAxis: [1, 0, 0], yAxis: [0, 1, 0], normal: [0, 0, 1] };
        const segs = Math.max(24, maxSegs);
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const ca = Math.cos(a) * ent.radius, sa = Math.sin(a) * ent.radius;
          raw.push([
            ent.center[0] + cp.xAxis[0] * ca + cp.yAxis[0] * sa,
            ent.center[1] + cp.xAxis[1] * ca + cp.yAxis[1] * sa,
            ent.center[2] + cp.xAxis[2] * ca + cp.yAxis[2] * sa
          ]);
        }
        closed = true;
      } else if (kind === 'arc' && ent.points && ent.points.length >= 3) {
        raw = evalArc3Pts3D(ent.points[0], ent.points[1], ent.points[2], Math.max(20, Math.round(maxSegs * 0.75)));
        closed = false;
      } else if (kind === 'controlpt' && ent.points && ent.points.length >= 2) {
        raw = evalBSpline3D(ent.points, ent.degree || 3, closed, Math.max(32, maxSegs));
      } else if (kind === 'interpcrv' && ent.points && ent.points.length >= 2) {
        raw = evalInterpCrv3D(ent.points, closed, Math.max(8, Math.round(maxSegs / Math.max(2, ent.points.length))));
      } else if (ent.points && ent.points.length >= 2) {
        raw = ent.points.map(p => [p[0], p[1], p[2]]);
        if (kind === 'rect') closed = true;
      }
      if (!raw.length) return null;
      // Apply optional entity-level transform
      if (ent.dx || ent.dy || ent.dz || ent.rotZ || (ent.sx && ent.sx !== 1) || (ent.sy && ent.sy !== 1) || (ent.sz && ent.sz !== 1)) {
        let cx = 0, cy = 0, cz = 0;
        raw.forEach(p => { cx += p[0]; cy += p[1]; cz += p[2]; });
        ent._pivot = [cx / raw.length, cy / raw.length, cz / raw.length];
        raw = raw.map(p => applyEntityTransform3D(p, ent));
      }
      return { pts: raw, closed, kind, is3d: true, ent };
    }
    // Fallback for 2D entities from state.entities
    const c2 = G.extract2DCurvePoints(ent);
    if (!c2 || !c2.pts.length) return null;
    const z = ent.elevation || 0;
    return {
      pts: c2.pts.map(p => [p.x, p.y, z]),
      closed: c2.closed,
      kind: ent.type,
      is3d: false,
      ent
    };
  }

  function resamplePolyline3D(pts, closed, count) {
    if (!pts || pts.length < 2) return pts ? pts.slice() : [];
    const loop = closed ? pts.concat([pts[0]]) : pts;
    const cum = [0];
    for (let i = 1; i < loop.length; i++) {
      cum.push(cum[i - 1] + v3.dist(loop[i - 1], loop[i]));
    }
    const total = cum[cum.length - 1];
    if (total < 1e-7) return pts.slice();
    const out = [];
    const nOut = Math.max(3, count);
    const denom = closed ? nOut : (nOut - 1);
    for (let k = 0; k < nOut; k++) {
      const target = (k / denom) * total;
      let idx = 0;
      while (idx < cum.length - 2 && cum[idx + 1] < target) idx++;
      const span = Math.max(1e-9, cum[idx + 1] - cum[idx]);
      const t = Math.max(0, Math.min(1, (target - cum[idx]) / span));
      const a = loop[idx], b = loop[idx + 1];
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
    }
    return out;
  }

  function alignSectionCurves(prevPts, curPts, closed) {
    const n = prevPts.length;
    if (!closed) {
      let dFwd = 0, dRev = 0;
      for (let i = 0; i < n; i++) {
        dFwd += v3.dist(prevPts[i], curPts[i]);
        dRev += v3.dist(prevPts[i], curPts[n - 1 - i]);
      }
      return dRev < dFwd ? curPts.slice().reverse() : curPts;
    }
    let bestPts = curPts, bestCost = Infinity;
    for (const dir of [0, 1]) {
      const arr = dir === 0 ? curPts : curPts.slice().reverse();
      for (let shift = 0; shift < n; shift++) {
        let cost = 0;
        for (let i = 0; i < n; i++) cost += v3.dist(prevPts[i], arr[(i + shift) % n]);
        if (cost < bestCost) {
          bestCost = cost;
          bestPts = arr.map((_, i) => arr[(i + shift) % n]);
        }
      }
    }
    return bestPts;
  }

  // Rotation-minimizing Bishop (parallel-transport) frames along a 3D curve
  function computeBishopFrames(pts, closed = false) {
    const n = pts.length;
    if (n < 2) return [];
    const tangents = [];
    for (let i = 0; i < n; i++) {
      let t;
      if (closed) {
        t = v3.sub(pts[(i + 1) % n], pts[(i - 1 + n) % n]);
      } else if (i === 0) {
        t = v3.sub(pts[1], pts[0]);
      } else if (i === n - 1) {
        t = v3.sub(pts[n - 1], pts[n - 2]);
      } else {
        t = v3.sub(pts[i + 1], pts[i - 1]);
      }
      if (v3.len(t) < 1e-8) t = i > 0 ? tangents[i - 1] : [1, 0, 0];
      tangents.push(v3.norm(t));
    }
    const frames = [];
    const t0 = tangents[0];
    const ref = Math.abs(t0[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let N = v3.norm(v3.cross(ref, t0));
    let B = v3.norm(v3.cross(t0, N));
    frames.push({ p: pts[0], T: t0, N, B });

    for (let i = 1; i < n; i++) {
      const tPrev = tangents[i - 1], tCur = tangents[i];
      const axis = v3.cross(tPrev, tCur);
      const axLen = v3.len(axis);
      if (axLen > 1e-7) {
        const k = v3.scale(axis, 1 / axLen);
        const cosA = Math.max(-1, Math.min(1, v3.dot(tPrev, tCur)));
        const ang = Math.acos(cosA);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const rotVec = (v) => {
          const kv = v3.cross(k, v);
          const dk = v3.dot(k, v);
          return [
            v[0] * ca + kv[0] * sa + k[0] * dk * (1 - ca),
            v[1] * ca + kv[1] * sa + k[1] * dk * (1 - ca),
            v[2] * ca + kv[2] * sa + k[2] * dk * (1 - ca)
          ];
        };
        N = v3.norm(rotVec(N));
      }
      N = v3.norm(v3.sub(N, v3.scale(tCur, v3.dot(N, tCur))));
      B = v3.norm(v3.cross(tCur, N));
      frames.push({ p: pts[i], T: tCur, N, B });
    }
    return frames;
  }

  function offsetPlanarPoints2D(pts2, closed, dist) {
    if (!pts2 || pts2.length < 2) return [];
    const n = pts2.length;
    const segNorm = (a, b) => {
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
      return { x: -dy / l, y: dx / l };
    };
    const out = [];
    for (let i = 0; i < n; i++) {
      if (!closed && (i === 0 || i === n - 1)) {
        const nrm = i === 0 ? segNorm(pts2[0], pts2[1]) : segNorm(pts2[n - 2], pts2[n - 1]);
        out.push({ x: pts2[i].x + nrm.x * dist, y: pts2[i].y + nrm.y * dist });
      } else {
        const pPrev = pts2[(i - 1 + n) % n], pCur = pts2[i], pNext = pts2[(i + 1) % n];
        const n1 = segNorm(pPrev, pCur), n2 = segNorm(pCur, pNext);
        let bx = n1.x + n2.x, by = n1.y + n2.y;
        const bl = Math.hypot(bx, by);
        if (bl < 1e-5) {
          out.push({ x: pCur.x + n1.x * dist, y: pCur.y + n1.y * dist });
        } else {
          bx /= bl; by /= bl;
          const denom = Math.max(0.25, bx * n1.x + by * n1.y);
          const scale = dist / denom;
          out.push({ x: pCur.x + bx * scale, y: pCur.y + by * scale });
        }
      }
    }
    return out;
  }

  function computeBBoxFromPoints(pts, tris) {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    const addP = (p) => {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      if (p[2] < minZ) minZ = p[2]; if (p[2] > maxZ) maxZ = p[2];
    };
    if (tris && tris.length) {
      for (const t of tris) { addP(t[0]); addP(t[1]); addP(t[2]); }
    }
    if (pts && pts.length) {
      for (const p of pts) addP(p);
    }
    if (!isFinite(minX)) { minX = minY = minZ = 0; maxX = maxY = maxZ = 0; }
    return {
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
      center: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2]
    };
  }

  function extractSharpEdges(tris, cosThreshold = 0.94) {
    const edges = [];
    const edgeMap = new Map();
    const keyPt = (p) => `${Math.round(p[0] * 1000)},${Math.round(p[1] * 1000)},${Math.round(p[2] * 1000)}`;
    for (const t of tris) {
      if (G.triArea3D(t[0], t[1], t[2]) < 1e-8) continue;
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
      if (e.normals.length === 1 || v3.dot(e.normals[0], e.normals[1]) < cosThreshold) {
        edges.push([e.a, e.b]);
      }
    }
    return edges;
  }

  function transformMeshTris(tris, ent) {
    const dx = ent.dx || 0, dy = ent.dy || 0, dz = ent.dz || 0;
    const rot = (ent.rotZ || 0) * Math.PI / 180;
    const sx = ent.sx || 1, sy = ent.sy || 1, sz = ent.sz || 1;
    if (!dx && !dy && !dz && !rot && sx === 1 && sy === 1 && sz === 1) return tris;
    let cx = 0, cy = 0, cz = 0, cnt = 0;
    for (const t of tris) for (const p of t) { cx += p[0]; cy += p[1]; cz += p[2]; cnt++; }
    if (cnt) { cx /= cnt; cy /= cnt; cz /= cnt; }
    const c = Math.cos(rot), s = Math.sin(rot);
    const xf = (p) => {
      let x = (p[0] - cx) * sx + cx, y = (p[1] - cy) * sy + cy, z = (p[2] - cz) * sz + cz;
      if (rot) {
        const ddx = x - cx, ddy = y - cy;
        x = cx + ddx * c - ddy * s;
        y = cy + ddx * s + ddy * c;
      }
      return [x + dx, y + dy, z + dz];
    };
    return tris.map(t => [xf(t[0]), xf(t[1]), xf(t[2])]);
  }

  // ==================== CUSTOM PARAMETRIC MESH BUILDERS ====================
  function buildCustomRhinoMesh(ent) {
    if (!ent) return null;
    const t = ent.type;

    // 1. 3D Curves
    if (t === 'curve3d') {
      const sampled = sampleCurve3D(ent, 48);
      if (!sampled) return { tris: [], edges: [], bbox: computeBBoxFromPoints([], []), isCurve: true, sampledPts: [] };
      const pts = sampled.pts;
      const edges = [];
      if (ent.kind === 'point') {
        const p = pts[0], s = 0.14;
        edges.push(
          [[p[0] - s, p[1], p[2]], [p[0] + s, p[1], p[2]]],
          [[p[0], p[1] - s, p[2]], [p[0], p[1] + s, p[2]]],
          [[p[0], p[1], p[2] - s], [p[0], p[1], p[2] + s]]
        );
      } else {
        for (let i = 0; i < pts.length - 1; i++) edges.push([pts[i], pts[i + 1]]);
        if (sampled.closed && pts.length >= 3) edges.push([pts[pts.length - 1], pts[0]]);
      }
      return { tris: [], edges, bbox: computeBBoxFromPoints(pts, []), isCurve: true, sampledPts: pts, closed: sampled.closed };
    }

    // 2. Planar Surface (PlanarSrf)
    if (t === 'surface' && ent.surfKind === 'planar') {
      const outer3 = ent.outerPts3d || [];
      if (outer3.length < 3) return { tris: [], edges: [], bbox: computeBBoxFromPoints(outer3, []) };
      const pl = ent.cplane || fitPlane3D(outer3);
      if (!pl) return { tris: [], edges: [], bbox: computeBBoxFromPoints(outer3, []) };
      const outer2 = projectToPlane2D(outer3, pl);
      const holes2 = (ent.holePts3d || []).map(h => projectToPlane2D(h, pl));
      const cap2 = G.triangulate2D(outer2, holes2);
      let tris = cap2.map(([a, b, c]) => [
        unprojectFromPlane2D(a, pl),
        unprojectFromPlane2D(b, pl),
        unprojectFromPlane2D(c, pl)
      ]);
      tris = transformMeshTris(tris, ent);
      const edges = extractSharpEdges(tris, 0.99);
      return { tris, edges, bbox: computeBBoxFromPoints([], tris), isSurface: true };
    }

    // 3. Generalized 3D Extrusion (open surface or closed solid, any 3D plane & direction, BothSides)
    if (t === 'extrusion3d') {
      const base3 = ent.points3d || [];
      if (base3.length < 2) return { tris: [], edges: [], bbox: computeBBoxFromPoints(base3, []) };
      const closed = Boolean(ent.closed && base3.length >= 3);
      const solid = Boolean(ent.solid && closed);
      const h = ent.h !== undefined ? ent.h : 2.8;
      if (Math.abs(h) < 1e-5) return { tris: [], edges: [], bbox: computeBBoxFromPoints(base3, []) };
      const dir = v3.norm(ent.dir || [0, 0, 1]);
      const d0 = ent.bothSides ? -h : 0;
      const d1 = h;
      const pBot = base3.map(p => v3.add(p, v3.scale(dir, d0)));
      const pTop = base3.map(p => v3.add(p, v3.scale(dir, d1)));
      let tris = [];

      // Side walls
      const segCount = closed ? base3.length : (base3.length - 1);
      const pl = closed ? (ent.cplane || fitPlane3D(base3)) : null;
      let orderedBot = pBot, orderedTop = pTop;
      if (closed && pl) {
        const p2 = projectToPlane2D(base3, pl);
        const flipWinding = (G.polySignedArea(p2) < 0) !== (v3.dot(pl.normal, dir) < 0) !== (h < 0);
        if (flipWinding) {
          orderedBot = pBot.slice().reverse();
          orderedTop = pTop.slice().reverse();
        }
      }
      for (let i = 0; i < segCount; i++) {
        const j = (i + 1) % orderedBot.length;
        const a0 = orderedBot[i], b0 = orderedBot[j], a1 = orderedTop[i], b1 = orderedTop[j];
        tris.push([a0, b0, b1], [a0, b1, a1]);
      }

      // Interior hole side walls
      const cleanHoles3 = (ent.holePts3d || []).filter(h3 => h3 && h3.length >= 3);
      for (const h3 of cleanHoles3) {
        const hb = h3.map(p => v3.add(p, v3.scale(dir, d0)));
        const ht = h3.map(p => v3.add(p, v3.scale(dir, d1)));
        for (let i = 0; i < hb.length; i++) {
          const j = (i + 1) % hb.length;
          tris.push([hb[i], ht[j], hb[j]], [hb[i], ht[i], ht[j]]);
        }
      }

      // Caps if solid
      if (solid && pl) {
        const outer2 = projectToPlane2D(base3, pl);
        const holes2 = cleanHoles3.map(h3 => projectToPlane2D(h3, pl));
        const cap2 = G.triangulate2D(outer2, holes2);
        const flipTop = (v3.dot(pl.normal, dir) * (d1 - d0)) < 0;
        for (const [a, b, c] of cap2) {
          const t0 = v3.add(unprojectFromPlane2D(a, pl), v3.scale(dir, d1));
          const t1 = v3.add(unprojectFromPlane2D(b, pl), v3.scale(dir, d1));
          const t2 = v3.add(unprojectFromPlane2D(c, pl), v3.scale(dir, d1));
          const b0 = v3.add(unprojectFromPlane2D(a, pl), v3.scale(dir, d0));
          const b1 = v3.add(unprojectFromPlane2D(b, pl), v3.scale(dir, d0));
          const b2 = v3.add(unprojectFromPlane2D(c, pl), v3.scale(dir, d0));
          if (!flipTop) {
            tris.push([t0, t1, t2], [b0, b2, b1]);
          } else {
            tris.push([t0, t2, t1], [b0, b1, b2]);
          }
        }
      }
      tris = transformMeshTris(tris, ent);
      const edges = extractSharpEdges(tris, 0.94);
      return { tris, edges, bbox: computeBBoxFromPoints([], tris), isSurface: !solid };
    }

    // 4. Sphere Primitive
    if (t === 'sphere') {
      const cx = ent.x || 0, cy = ent.y || 0, cz = ent.z || 0;
      const r = Math.max(0.05, ent.radius || 1);
      const segU = Math.max(12, ent.segsU || 24), segV = Math.max(8, ent.segsV || 16);
      const grid = [];
      for (let iv = 0; iv <= segV; iv++) {
        const phi = -Math.PI / 2 + (iv / segV) * Math.PI;
        const row = [];
        for (let iu = 0; iu <= segU; iu++) {
          const theta = (iu / segU) * Math.PI * 2;
          row.push([cx + r * Math.cos(phi) * Math.cos(theta), cy + r * Math.cos(phi) * Math.sin(theta), cz + r * Math.sin(phi)]);
        }
        grid.push(row);
      }
      let tris = [];
      const edges = [];
      for (let iv = 0; iv < segV; iv++) {
        for (let iu = 0; iu < segU; iu++) {
          const a = grid[iv][iu], b = grid[iv][iu + 1], c = grid[iv + 1][iu + 1], d = grid[iv + 1][iu];
          if (iv > 0) tris.push([a, b, c]);
          if (iv < segV - 1) tris.push([a, c, d]);
        }
      }
      // Clean Rhino-style isocurves (equator + 4 meridians)
      const eq = Math.floor(segV / 2);
      for (let iu = 0; iu < segU; iu++) edges.push([grid[eq][iu], grid[eq][iu + 1]]);
      for (let m = 0; m < 4; m++) {
        const iu = Math.floor((m / 4) * segU);
        for (let iv = 0; iv < segV; iv++) edges.push([grid[iv][iu], grid[iv + 1][iu]]);
      }
      tris = transformMeshTris(tris, ent);
      const tEdges = (ent.dx || ent.dy || ent.dz || ent.rotZ || ent.sx || ent.sy || ent.sz)
        ? edges.map(([a, b]) => { const tt = transformMeshTris([[a, b, a]], ent)[0]; return [tt[0], tt[1]]; })
        : edges;
      return { tris, edges: tEdges, bbox: computeBBoxFromPoints([], tris) };
    }

    // 5. Cone / Frustum Primitive
    if (t === 'cone') {
      const cx = ent.x || 0, cy = ent.y || 0, z0 = ent.z || 0;
      const rBot = Math.max(0.05, ent.radius || 1), rTop = Math.max(0, ent.topRadius || 0);
      const h = ent.h || 2.4;
      const segs = Math.max(12, ent.segments || 28);
      const botPts = [], topPts = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        botPts.push([cx + Math.cos(a) * rBot, cy + Math.sin(a) * rBot, z0]);
        topPts.push([cx + Math.cos(a) * rTop, cy + Math.sin(a) * rTop, z0 + h]);
      }
      const apex = [cx, cy, z0 + h], baseC = [cx, cy, z0];
      let tris = [];
      const edges = [];
      for (let i = 0; i < segs; i++) {
        const j = (i + 1) % segs;
        tris.push([baseC, botPts[j], botPts[i]]);
        edges.push([botPts[i], botPts[j]]);
        if (rTop > 1e-4) {
          tris.push([botPts[i], botPts[j], topPts[j]], [botPts[i], topPts[j], topPts[i]]);
          tris.push([apex, topPts[i], topPts[j]]);
          edges.push([topPts[i], topPts[j]]);
        } else {
          tris.push([botPts[i], botPts[j], apex]);
        }
        if (i % Math.max(1, Math.floor(segs / 4)) === 0) edges.push([botPts[i], rTop > 1e-4 ? topPts[i] : apex]);
      }
      tris = transformMeshTris(tris, ent);
      const tEdges = (ent.dx || ent.dy || ent.dz || ent.rotZ || ent.sx || ent.sy || ent.sz)
        ? edges.map(([a, b]) => { const tt = transformMeshTris([[a, b, a]], ent)[0]; return [tt[0], tt[1]]; })
        : edges;
      return { tris, edges: tEdges, bbox: computeBBoxFromPoints([], tris) };
    }

    // 6. Torus Primitive
    if (t === 'torus') {
      const cx = ent.x || 0, cy = ent.y || 0, cz = ent.z || 0;
      const R = Math.max(0.2, ent.majorR || 1.5), r = Math.max(0.05, Math.min(R * 0.9, ent.minorR || 0.35));
      const segU = Math.max(16, ent.segsU || 28), segV = Math.max(10, ent.segsV || 16);
      const grid = [];
      for (let iu = 0; iu <= segU; iu++) {
        const u = (iu / segU) * Math.PI * 2;
        const cu = Math.cos(u), su = Math.sin(u);
        const ring = [];
        for (let iv = 0; iv <= segV; iv++) {
          const v = (iv / segV) * Math.PI * 2;
          const cv = Math.cos(v), sv = Math.sin(v);
          ring.push([cx + (R + r * cv) * cu, cy + (R + r * cv) * su, cz + r * sv]);
        }
        grid.push(ring);
      }
      let tris = [];
      const edges = [];
      for (let iu = 0; iu < segU; iu++) {
        for (let iv = 0; iv < segV; iv++) {
          const a = grid[iu][iv], b = grid[iu + 1][iv], c = grid[iu + 1][iv + 1], d = grid[iu][iv + 1];
          tris.push([a, b, c], [a, c, d]);
        }
        edges.push([grid[iu][0], grid[iu + 1][0]]);
        edges.push([grid[iu][Math.floor(segV / 2)], grid[iu + 1][Math.floor(segV / 2)]]);
      }
      for (let m = 0; m < 4; m++) {
        const iu = Math.floor((m / 4) * segU);
        for (let iv = 0; iv < segV; iv++) edges.push([grid[iu][iv], grid[iu][iv + 1]]);
      }
      tris = transformMeshTris(tris, ent);
      const tEdges = (ent.dx || ent.dy || ent.dz || ent.rotZ || ent.sx || ent.sy || ent.sz)
        ? edges.map(([a, b]) => { const tt = transformMeshTris([[a, b, a]], ent)[0]; return [tt[0], tt[1]]; })
        : edges;
      return { tris, edges: tEdges, bbox: computeBBoxFromPoints([], tris) };
    }

    // 7. Pipe along 3D Curve (Bishop rotation-minimizing frames, optional hollow wall)
    if (t === 'pipe') {
      const rail = ent.railPts3d || [];
      if (rail.length < 2) return { tris: [], edges: [], bbox: computeBBoxFromPoints(rail, []) };
      const closed = Boolean(ent.closed && rail.length >= 3);
      const R = Math.max(0.02, ent.radius || 0.15);
      const rIn = Math.max(0, Math.min(R * 0.92, ent.innerRadius || 0));
      const segs = Math.max(8, ent.segments || 18);
      const frames = computeBishopFrames(rail, closed);
      const makeRings = (rad) => frames.map(f => {
        const ring = [];
        for (let j = 0; j < segs; j++) {
          const a = (j / segs) * Math.PI * 2;
          const ca = Math.cos(a) * rad, sa = Math.sin(a) * rad;
          ring.push([
            f.p[0] + f.N[0] * ca + f.B[0] * sa,
            f.p[1] + f.N[1] * ca + f.B[1] * sa,
            f.p[2] + f.N[2] * ca + f.B[2] * sa
          ]);
        }
        return ring;
      });
      const outerRings = makeRings(R);
      const innerRings = rIn > 1e-4 ? makeRings(rIn) : null;
      let tris = [];
      const edges = [];
      const nRings = outerRings.length;
      const spanCount = closed ? nRings : (nRings - 1);
      for (let i = 0; i < spanCount; i++) {
        const r0 = outerRings[i], r1 = outerRings[(i + 1) % nRings];
        for (let j = 0; j < segs; j++) {
          const jn = (j + 1) % segs;
          tris.push([r0[j], r1[j], r1[jn]], [r0[j], r1[jn], r0[jn]]);
          if (j % Math.max(1, Math.floor(segs / 4)) === 0) edges.push([r0[j], r1[j]]);
        }
        if (innerRings) {
          const ir0 = innerRings[i], ir1 = innerRings[(i + 1) % nRings];
          for (let j = 0; j < segs; j++) {
            const jn = (j + 1) % segs;
            tris.push([ir0[j], ir1[jn], ir1[j]], [ir0[j], ir0[jn], ir1[jn]]);
          }
        }
      }
      // End caps if open and cap enabled
      if (!closed && ent.cap !== false) {
        const firstO = outerRings[0], lastO = outerRings[nRings - 1];
        for (let j = 0; j < segs; j++) {
          const jn = (j + 1) % segs;
          edges.push([firstO[j], firstO[jn]], [lastO[j], lastO[jn]]);
          if (innerRings) {
            const firstI = innerRings[0], lastI = innerRings[nRings - 1];
            tris.push([firstO[j], firstO[jn], firstI[jn]], [firstO[j], firstI[jn], firstI[j]]);
            tris.push([lastO[j], lastI[jn], lastO[jn]], [lastO[j], lastI[j], lastI[jn]]);
          } else {
            tris.push([frames[0].p, firstO[jn], firstO[j]]);
            tris.push([frames[nRings - 1].p, lastO[j], lastO[jn]]);
          }
        }
      }
      tris = transformMeshTris(tris, ent);
      const tEdges = (ent.dx || ent.dy || ent.dz || ent.rotZ || ent.sx || ent.sy || ent.sz)
        ? edges.map(([a, b]) => { const tt = transformMeshTris([[a, b, a]], ent)[0]; return [tt[0], tt[1]]; })
        : edges;
      return { tris, edges: tEdges, bbox: computeBBoxFromPoints([], tris) };
    }

    // 8. Revolve Surface / Solid
    if (t === 'revolve') {
      const prof = ent.profilePts3d || [];
      if (prof.length < 2) return { tris: [], edges: [], bbox: computeBBoxFromPoints(prof, []) };
      const axisO = ent.axisOrigin || [0, 0, 0];
      const axisD = v3.norm(ent.axisDir || [0, 0, 1]);
      const angleDeg = Math.max(5, Math.min(360, ent.angleDeg || 360));
      const full = Math.abs(angleDeg - 360) < 0.1;
      const segs = Math.max(8, Math.round((angleDeg / 360) * (ent.segments || 32)));
      const rotAroundAxis = (p, rad) => {
        const rel = v3.sub(p, axisO);
        const ca = Math.cos(rad), sa = Math.sin(rad);
        const cr = v3.cross(axisD, rel);
        const dt = v3.dot(axisD, rel);
        return [
          axisO[0] + rel[0] * ca + cr[0] * sa + axisD[0] * dt * (1 - ca),
          axisO[1] + rel[1] * ca + cr[1] * sa + axisD[1] * dt * (1 - ca),
          axisO[2] + rel[2] * ca + cr[2] * sa + axisD[2] * dt * (1 - ca)
        ];
      };
      const rings = [];
      for (let i = 0; i <= segs; i++) {
        if (full && i === segs) break;
        const rad = (i / segs) * (angleDeg * Math.PI / 180);
        rings.push(prof.map(p => rotAroundAxis(p, rad)));
      }
      let tris = [];
      const edges = [];
      const nR = rings.length;
      const spans = full ? nR : (nR - 1);
      const profClosed = Boolean(ent.profileClosed);
      const pSpans = profClosed ? prof.length : (prof.length - 1);
      for (let i = 0; i < spans; i++) {
        const r0 = rings[i], r1 = rings[(i + 1) % nR];
        for (let j = 0; j < pSpans; j++) {
          const jn = (j + 1) % prof.length;
          if (G.triArea3D(r0[j], r1[j], r1[jn]) > 1e-8) tris.push([r0[j], r1[j], r1[jn]]);
          if (G.triArea3D(r0[j], r1[jn], r0[jn]) > 1e-8) tris.push([r0[j], r1[jn], r0[jn]]);
        }
        edges.push([r0[0], r1[0]], [r0[prof.length - 1], r1[prof.length - 1]]);
        if (i % Math.max(1, Math.floor(nR / 4)) === 0) {
          for (let j = 0; j < pSpans; j++) edges.push([r0[j], r0[(j + 1) % prof.length]]);
        }
      }
      tris = transformMeshTris(tris, ent);
      const tEdges = (ent.dx || ent.dy || ent.dz || ent.rotZ || ent.sx || ent.sy || ent.sz)
        ? edges.map(([a, b]) => { const tt = transformMeshTris([[a, b, a]], ent)[0]; return [tt[0], tt[1]]; })
        : edges;
      return { tris, edges: tEdges, bbox: computeBBoxFromPoints([], tris), isSurface: !profClosed };
    }

    // 9. Loft Surface (2+ Section Curves)
    if (t === 'loft') {
      const sections = ent.sections3d || [];
      if (sections.length < 2) return { tris: [], edges: [], bbox: computeBBoxFromPoints([], []) };
      const closedU = Boolean(ent.closedU);
      const uSegs = Math.max(8, ent.uSegs || 28);
      const resampled = [resamplePolyline3D(sections[0], closedU, uSegs)];
      for (let i = 1; i < sections.length; i++) {
        const r = resamplePolyline3D(sections[i], closedU, uSegs);
        resampled.push(alignSectionCurves(resampled[i - 1], r, closedU));
      }
      let tris = [];
      const edges = [];
      const nSec = resampled.length;
      const uSpans = closedU ? uSegs : (uSegs - 1);
      for (let s = 0; s < nSec - 1; s++) {
        const a = resampled[s], b = resampled[s + 1];
        for (let u = 0; u < uSpans; u++) {
          const un = (u + 1) % uSegs;
          tris.push([a[u], a[un], b[un]], [a[u], b[un], b[u]]);
        }
      }
      for (let s = 0; s < nSec; s++) {
        const sec = resampled[s];
        for (let u = 0; u < uSpans; u++) edges.push([sec[u], sec[(u + 1) % uSegs]]);
      }
      // Optional planar end caps when closedU && cap
      if (closedU && ent.cap) {
        for (const endIdx of [0, nSec - 1]) {
          const pl = fitPlane3D(resampled[endIdx]);
          if (pl && pl.isPlanar) {
            const p2 = projectToPlane2D(resampled[endIdx], pl);
            const cTris = G.triangulate2D(p2);
            for (const [a, b, c] of cTris) {
              const t0 = unprojectFromPlane2D(a, pl), t1 = unprojectFromPlane2D(b, pl), t2 = unprojectFromPlane2D(c, pl);
              tris.push(endIdx === 0 ? [t0, t2, t1] : [t0, t1, t2]);
            }
          }
        }
      }
      tris = transformMeshTris(tris, ent);
      const tEdges = (ent.dx || ent.dy || ent.dz || ent.rotZ || ent.sx || ent.sy || ent.sz)
        ? edges.map(([a, b]) => { const tt = transformMeshTris([[a, b, a]], ent)[0]; return [tt[0], tt[1]]; })
        : edges;
      return { tris, edges: tEdges, bbox: computeBBoxFromPoints([], tris), isSurface: !(closedU && ent.cap) };
    }

    // 10. Sweep1 Surface (Profile along Rail via Bishop frames)
    if (t === 'sweep1') {
      const rail = ent.railPts3d || [];
      const prof = ent.profilePts3d || [];
      if (rail.length < 2 || prof.length < 2) return { tris: [], edges: [], bbox: computeBBoxFromPoints([], []) };
      const railClosed = Boolean(ent.railClosed);
      const profClosed = Boolean(ent.profClosed);
      const frames = computeBishopFrames(rail, railClosed);
      // Express profile points in frame[0]'s local (N, B, T) coordinates relative to frame[0].p
      const f0 = frames[0];
      const localProf = prof.map(p => {
        const d = v3.sub(p, f0.p);
        return [v3.dot(d, f0.N), v3.dot(d, f0.B), v3.dot(d, f0.T)];
      });
      const rings = frames.map(f => localProf.map(([ln, lb, lt]) => [
        f.p[0] + f.N[0] * ln + f.B[0] * lb + f.T[0] * lt,
        f.p[1] + f.N[1] * ln + f.B[1] * lb + f.T[1] * lt,
        f.p[2] + f.N[2] * ln + f.B[2] * lb + f.T[2] * lt
      ]));
      let tris = [];
      const edges = [];
      const nR = rings.length, rSpans = railClosed ? nR : (nR - 1);
      const nP = prof.length, pSpans = profClosed ? nP : (nP - 1);
      for (let i = 0; i < rSpans; i++) {
        const r0 = rings[i], r1 = rings[(i + 1) % nR];
        for (let j = 0; j < pSpans; j++) {
          const jn = (j + 1) % nP;
          tris.push([r0[j], r1[j], r1[jn]], [r0[j], r1[jn], r0[jn]]);
        }
        edges.push([r0[0], r1[0]], [r0[nP - 1], r1[nP - 1]]);
      }
      for (let j = 0; j < pSpans; j++) {
        const jn = (j + 1) % nP;
        edges.push([rings[0][j], rings[0][jn]], [rings[nR - 1][j], rings[nR - 1][jn]]);
      }
      if (!railClosed && profClosed && ent.cap) {
        for (const endIdx of [0, nR - 1]) {
          const pl = fitPlane3D(rings[endIdx]);
          if (pl && pl.isPlanar) {
            const p2 = projectToPlane2D(rings[endIdx], pl);
            for (const [a, b, c] of G.triangulate2D(p2)) {
              const t0 = unprojectFromPlane2D(a, pl), t1 = unprojectFromPlane2D(b, pl), t2 = unprojectFromPlane2D(c, pl);
              tris.push(endIdx === 0 ? [t0, t2, t1] : [t0, t1, t2]);
            }
          }
        }
      }
      tris = transformMeshTris(tris, ent);
      const tEdges = (ent.dx || ent.dy || ent.dz || ent.rotZ || ent.sx || ent.sy || ent.sz)
        ? edges.map(([a, b]) => { const tt = transformMeshTris([[a, b, a]], ent)[0]; return [tt[0], tt[1]]; })
        : edges;
      return { tris, edges: tEdges, bbox: computeBBoxFromPoints([], tris), isSurface: !(profClosed && ent.cap) };
    }

    return null;
  }

  function customMeshKey(ent) {
    if (!ent) return '';
    const t = ent.type;
    if (t === 'curve3d') return 'c3:' + ent.kind + ':' + ent.closed + ':' + ent.degree + ':' + JSON.stringify(ent.points || []) + ':' + JSON.stringify(ent.center || []);
    if (t === 'surface') return 'sf:' + ent.surfKind + ':' + JSON.stringify(ent.outerPts3d || []) + ':' + JSON.stringify(ent.holePts3d || []);
    if (t === 'extrusion3d') return 'ex3:' + ent.solid + ':' + ent.bothSides + ':' + JSON.stringify(ent.dir || []) + ':' + JSON.stringify(ent.points3d || []);
    if (t === 'sphere' || t === 'cone' || t === 'torus') return 'pr:' + JSON.stringify([ent.radius, ent.topRadius, ent.majorR, ent.minorR, ent.segments, ent.segsU, ent.segsV]);
    if (t === 'pipe') return 'pp:' + ent.radius + ':' + ent.innerRadius + ':' + ent.cap + ':' + ent.closed + ':' + JSON.stringify(ent.railPts3d || []);
    if (t === 'revolve') return 'rv:' + ent.angleDeg + ':' + ent.segments + ':' + JSON.stringify(ent.axisOrigin) + ':' + JSON.stringify(ent.axisDir) + ':' + JSON.stringify(ent.profilePts3d || []);
    if (t === 'loft') return 'lf:' + ent.closedU + ':' + ent.cap + ':' + ent.uSegs + ':' + JSON.stringify(ent.sections3d || []);
    if (t === 'sweep1') return 'sw:' + ent.cap + ':' + JSON.stringify(ent.railPts3d || []) + ':' + JSON.stringify(ent.profilePts3d || []);
    return '';
  }

  R3._customMeshBuilder = buildCustomRhinoMesh;
  R3._customMeshKey = customMeshKey;

  // ==================== EXTENDED STATE ON SOBRECOTA_3D ====================
  R3.cplane = {
    name: 'World Top',
    origin: [0, 0, 0],
    xAxis: [1, 0, 0],
    yAxis: [0, 1, 0],
    normal: [0, 0, 1],
    custom: false
  };
  R3.levels = [
    { name: 'Nivel 1', z: 0.0 },
    { name: 'Nivel 2', z: 2.80 },
    { name: 'Nivel 3', z: 5.60 }
  ];
  R3.subMode = 'object'; // 'object' | 'face' | 'edge' | 'vertex' | 'control'
  R3.selectedSub = null; // { kind, entId, faceTriIndices, normal, center, edgePts, vertexKey, cpIndex }
  R3.gumballAlign = 'world'; // 'world' | 'cplane'
  R3.smartTrack = true;
  R3.smartTrackPts = [];
  R3._stHoverPt = null;
  R3._stHoverAt = 0;
  R3.smartTrackLines = [];
  R3.cmdOpts = { solid: true, bothSides: false, keepOriginal: true, pipeRadius: 0.12, wallThickness: 0.15, wallHeight: 2.80, wallJustify: 'center', revolveAngle: 360, offsetDist: 0.20, cap: true };
  R3.savedViews = [];

  // ==================== FULL 3D CPLANE ENGINE ====================
  R3.getActiveCPlane = function (vpId) {
    if (this.cplane && this.cplane.custom) return this.cplane;
    const vid = vpId || this.activeViewport;
    if (vid === 'front') return { name: 'World Front', origin: [0, 0, 0], xAxis: [1, 0, 0], yAxis: [0, 0, 1], normal: [0, -1, 0], custom: false };
    if (vid === 'right') return { name: 'World Right', origin: [0, 0, 0], xAxis: [0, 1, 0], yAxis: [0, 0, 1], normal: [1, 0, 0], custom: false };
    return { name: `World Top (Z=${(this.cplaneZ || 0).toFixed(2)})`, origin: [0, 0, this.cplaneZ || 0], xAxis: [1, 0, 0], yAxis: [0, 1, 0], normal: [0, 0, 1], custom: false };
  };

  R3.cplaneToWorld = function (u, v, w = 0, cp = null) {
    const c = cp || this.getActiveCPlane();
    return [
      c.origin[0] + c.xAxis[0] * u + c.yAxis[0] * v + c.normal[0] * w,
      c.origin[1] + c.xAxis[1] * u + c.yAxis[1] * v + c.normal[1] * w,
      c.origin[2] + c.xAxis[2] * u + c.yAxis[2] * v + c.normal[2] * w
    ];
  };

  R3.worldToCPlane = function (pt, cp = null) {
    const c = cp || this.getActiveCPlane();
    const d = v3.sub(pt, c.origin);
    return [v3.dot(d, c.xAxis), v3.dot(d, c.yAxis), v3.dot(d, c.normal)];
  };

  R3.setCPlanePreset = function (mode, zVal = null) {
    if (mode === 'top' || mode === 'world') {
      const z = zVal !== null ? zVal : (this.cplaneZ || 0);
      this.cplaneZ = z;
      this.cplane = { name: 'World Top', origin: [0, 0, z], xAxis: [1, 0, 0], yAxis: [0, 1, 0], normal: [0, 0, 1], custom: false };
    } else if (mode === 'front') {
      this.cplane = { name: 'World Front (XZ)', origin: [0, 0, 0], xAxis: [1, 0, 0], yAxis: [0, 0, 1], normal: [0, -1, 0], custom: true };
    } else if (mode === 'right') {
      this.cplane = { name: 'World Right (YZ)', origin: [0, 0, 0], xAxis: [0, 1, 0], yAxis: [0, 0, 1], normal: [1, 0, 0], custom: true };
    }
    this.updateCPlaneUI();
    this.requestRender();
    this.bridge?.showToast(`CPlane: ${this.cplane.name}`);
  };

  R3.setCPlaneFrom3Points = function (p0, p1, p2, name = 'CPlane 3Pts') {
    const xRaw = v3.sub(p1, p0);
    if (v3.len(xRaw) < 1e-6) return false;
    const xAxis = v3.norm(xRaw);
    const vRaw = v3.sub(p2, p0);
    const nRaw = v3.cross(xAxis, vRaw);
    if (v3.len(nRaw) < 1e-6) return false;
    const normal = v3.norm(nRaw);
    const yAxis = v3.norm(v3.cross(normal, xAxis));
    this.cplane = { name, origin: p0.slice(), xAxis, yAxis, normal, custom: true };
    this.updateCPlaneUI();
    this.requestRender();
    this.bridge?.showToast(`CPlane alineado: ${name}`);
    return true;
  };

  R3.setCPlaneToFace = function (tri, hitPt = null, name = 'Cara de Sólido') {
    if (!tri || tri.length < 3) return false;
    const nRaw = v3.cross(v3.sub(tri[1], tri[0]), v3.sub(tri[2], tri[0]));
    if (v3.len(nRaw) < 1e-7) return false;
    const normal = v3.norm(nRaw);
    // Align X axis horizontally when face is vertical (architectural facades!)
    let hintX = Math.abs(normal[2]) < 0.85 ? v3.cross([0, 0, 1], normal) : [1, 0, 0];
    if (v3.len(hintX) < 1e-5) hintX = v3.sub(tri[1], tri[0]);
    const basis = makeBasisFromNormal(normal, hintX);
    const origin = hitPt ? hitPt.slice() : [
      (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
      (tri[0][1] + tri[1][1] + tri[2][1]) / 3,
      (tri[0][2] + tri[1][2] + tri[2][2]) / 3
    ];
    this.cplane = { name, origin, xAxis: basis.xAxis, yAxis: basis.yAxis, normal: basis.normal, custom: true };
    this.updateCPlaneUI();
    this.requestRender();
    this.bridge?.showToast(`CPlane alineado a cara`);
    return true;
  };

  R3.setCPlaneToObject = function (ent) {
    if (!ent) return false;
    if (ent.type === 'curve3d' && ent.cplane) {
      const c = ent.cplane;
      this.cplane = { name: 'CPlane Objeto', origin: (ent.points?.[0] || c.origin || [0,0,0]).slice(), xAxis: c.xAxis.slice(), yAxis: c.yAxis.slice(), normal: c.normal.slice(), custom: true };
      this.updateCPlaneUI(); this.requestRender();
      this.bridge?.showToast('CPlane alineado a curva');
      return true;
    }
    const m = this.getMesh(ent);
    const topCenter = [m.bbox.center[0], m.bbox.center[1], m.bbox.max[2]];
    this.cplane = { name: `Objeto (Z=${topCenter[2].toFixed(2)})`, origin: topCenter, xAxis: [1, 0, 0], yAxis: [0, 1, 0], normal: [0, 0, 1], custom: true };
    this.updateCPlaneUI(); this.requestRender();
    this.bridge?.showToast(`CPlane en cara superior Z=${topCenter[2].toFixed(2)}m`);
    return true;
  };

  R3.updateCPlaneUI = function () {
    const lbl = document.getElementById('r3d-cplane-lbl');
    if (lbl) lbl.textContent = this.cplane.custom ? this.cplane.name : `Z = ${(this.cplaneZ || 0).toFixed(2)} m`;
    const inp = document.getElementById('r3d-cplane-z');
    if (inp && !this.cplane.custom) inp.value = (this.cplaneZ || 0).toFixed(2);
  };

  // ==================== PARAMETRIC LINKING FOR 3D CURVES -> SURFACES / SOLIDS ====================
  R3.syncLinked3DEntities = function (changedCurveId) {
    if (!changedCurveId) return;
    const solids = this.ensure3dArray();
    const srcCurve = solids.find(e => e.id === changedCurveId);
    if (!srcCurve) return;
    const sampled = sampleCurve3D(srcCurve, 48);
    if (!sampled || sampled.pts.length < 2) return;
    let updated = 0;
    for (const s of solids) {
      if (s.linked === false) continue;
      if (s.sourceCurveId === changedCurveId) {
        if (s.type === 'surface' && s.surfKind === 'planar' && sampled.closed && sampled.pts.length >= 3) {
          s.outerPts3d = sampled.pts.map(p => p.slice());
          s.cplane = fitPlane3D(s.outerPts3d) || s.cplane;
          this.invalidateCache(s.id); updated++;
        } else if (s.type === 'extrusion3d') {
          s.points3d = sampled.pts.map(p => p.slice());
          s.closed = sampled.closed;
          const fp = fitPlane3D(s.points3d);
          if (fp && fp.isPlanar) s.cplane = fp;
          this.invalidateCache(s.id); updated++;
        } else if (s.type === 'pipe') {
          s.railPts3d = sampled.pts.map(p => p.slice());
          s.closed = sampled.closed;
          this.invalidateCache(s.id); updated++;
        } else if (s.type === 'revolve') {
          s.profilePts3d = sampled.pts.map(p => p.slice());
          s.profileClosed = sampled.closed;
          this.invalidateCache(s.id); updated++;
        }
      }
      if (s.type === 'loft' && Array.isArray(s.sourceCurveIds) && s.sourceCurveIds.includes(changedCurveId)) {
        const secs = s.sourceCurveIds.map(id => {
          const c = solids.find(x => x.id === id) || (this.state.entities || []).find(x => x.id === id);
          const sp = sampleCurve3D(c, 48);
          return sp ? sp.pts : null;
        }).filter(Boolean);
        if (secs.length >= 2) {
          s.sections3d = secs;
          this.invalidateCache(s.id); updated++;
        }
      }
    }
    return updated;
  };

  // ==================== CURVE & SURFACE CREATION API ====================
  R3.getSelectedCurves = function () {
    const out = [];
    for (const id of this.selected3dIds) {
      const e = this.ensure3dArray().find(x => x.id === id);
      if (e && e.type === 'curve3d') {
        const sp = sampleCurve3D(e, 48);
        if (sp) out.push({ id: e.id, ent: e, ...sp });
      }
    }
    for (const id of this.selected2dIds) {
      const e = (this.state.entities || []).find(x => x.id === id);
      const sp = sampleCurve3D(e, 48);
      if (sp) out.push({ id: e.id, ent: e, ...sp });
    }
    return out;
  };

  // PlanarSrf from 1+ coplanar closed curves (supports interior holes!)
  R3.createPlanarSrf = function (curvesInput = null) {
    const curves = curvesInput || this.getSelectedCurves();
    const closedCrvs = curves.filter(c => c.closed && c.pts.length >= 3);
    if (!closedCrvs.length) {
      this.bridge?.showToast('PlanarSrf: Selecciona una o más curvas cerradas planas');
      return { ok: false, reason: 'Sin curvas cerradas' };
    }
    const basePl = fitPlane3D(closedCrvs[0].pts);
    if (!basePl || !basePl.isPlanar) {
      this.bridge?.showToast('PlanarSrf: La curva no es plana');
      return { ok: false, reason: 'Curva no plana' };
    }
    const items = [];
    for (const c of closedCrvs) {
      // Check coplanarity with basePl
      let maxD = 0;
      for (const p of c.pts) maxD = Math.max(maxD, Math.abs(v3.dot(v3.sub(p, basePl.origin), basePl.normal)));
      if (maxD > 0.05) continue;
      const p2 = projectToPlane2D(c.pts, basePl);
      const v = G.validateContour2D(p2, true);
      if (v.ok) items.push({ id: c.id, ent: c.ent, pts: v.pts, pts3d: c.pts, area: v.area, is3d: c.is3d });
    }
    if (!items.length) {
      this.bridge?.showToast('PlanarSrf: Ningún contorno coplanar válido');
      return { ok: false, reason: 'Contornos inválidos' };
    }
    const groups = G.groupContoursWithHoles(items);
    this.bridge.pushUndo();
    const created = [];
    for (const grp of groups) {
      const outer3 = grp.outer.pts.map(p2 => unprojectFromPlane2D(p2, basePl));
      const holes3 = grp.holes.map(h2 => h2.map(p2 => unprojectFromPlane2D(p2, basePl)));
      const srf = this.commitSolid({
        type: 'surface',
        surfKind: 'planar',
        name: 'PlanarSrf',
        layerId: grp.outer.ent?.layerId || this.state.activeLayerId || 'muros',
        sourceCurveId: grp.outer.is3d ? grp.outer.id : undefined,
        source2dId: !grp.outer.is3d ? grp.outer.id : undefined,
        linked: true,
        cplane: { origin: basePl.origin.slice(), xAxis: basePl.xAxis.slice(), yAxis: basePl.yAxis.slice(), normal: basePl.normal.slice() },
        outerPts3d: outer3,
        holePts3d: holes3
      }, true);
      created.push(srf);
    }
    this.bridge?.showToast(`PlanarSrf creada (${created.length})`);
    return { ok: true, surfaces: created, surface: created[0] };
  };

  // Generalized ExtrudeCrv / ExtrudeSrf
  R3.extrudeCurveOrSurface = function (targetEnt, height = 2.8, opts = {}) {
    if (!targetEnt) return { ok: false, reason: 'Sin objeto origen' };
    const solidOpt = opts.solid !== undefined ? opts.solid : this.cmdOpts.solid;
    const bothSides = opts.bothSides !== undefined ? opts.bothSides : this.cmdOpts.bothSides;

    // ExtrudeSrf from PlanarSrf
    if (targetEnt.type === 'surface' && targetEnt.surfKind === 'planar') {
      const pl = targetEnt.cplane || fitPlane3D(targetEnt.outerPts3d);
      const dir = opts.dir || (pl ? pl.normal : [0, 0, 1]);
      const res = this.commitSolid({
        type: 'extrusion3d',
        name: 'ExtrudeSrf',
        layerId: targetEnt.layerId || this.state.activeLayerId,
        sourceSurfaceId: targetEnt.id,
        sourceCurveId: targetEnt.sourceCurveId,
        linked: true,
        points3d: targetEnt.outerPts3d.map(p => p.slice()),
        holePts3d: (targetEnt.holePts3d || []).map(h => h.map(p => p.slice())),
        closed: true,
        solid: true,
        bothSides,
        cplane: pl,
        dir,
        h: height
      }, !!opts.skipUndo);
      return { ok: true, solid: res };
    }

    // 2D closed entity in XY & solid => preserve full 2D<->3D linked 'extrusion' compatibility!
    if (targetEnt.type !== 'curve3d' && !bothSides && solidOpt && !opts.dir) {
      const c2 = G.extract2DCurvePoints(targetEnt);
      if (c2 && c2.closed) {
        return this.extrude2DEntity(targetEnt, height, opts);
      }
    }

    // Any 3D curve OR open 2D curve
    const sampled = sampleCurve3D(targetEnt, 48);
    if (!sampled || sampled.pts.length < 2) return { ok: false, reason: 'Curva inválida para extruir' };
    const acp = this.getActiveCPlane();
    const pl = (targetEnt.cplane) || fitPlane3D(sampled.pts) || acp;
    let dir = opts.dir ? opts.dir.slice() : (pl.normal ? pl.normal.slice() : [0, 0, 1]);
    if (!opts.dir && v3.dot(dir, acp.normal) < -0.5) dir = v3.scale(dir, -1);
    const isSolid = Boolean(solidOpt && sampled.closed && sampled.pts.length >= 3 && pl && (pl.isPlanar !== false));
    const s = this.commitSolid({
      type: 'extrusion3d',
      name: isSolid ? 'ExtrudeCrv (Sólido)' : 'ExtrudeCrv (Sup.)',
      layerId: targetEnt.layerId || this.state.activeLayerId,
      sourceCurveId: targetEnt.type === 'curve3d' ? targetEnt.id : undefined,
      linked: targetEnt.type === 'curve3d',
      points3d: sampled.pts.map(p => p.slice()),
      holePts3d: [],
      closed: sampled.closed,
      solid: isSolid,
      bothSides,
      cplane: pl ? { origin: pl.origin.slice(), xAxis: pl.xAxis.slice(), yAxis: pl.yAxis.slice(), normal: pl.normal.slice() } : null,
      dir,
      h: height
    }, !!opts.skipUndo);
    return { ok: true, solid: s };
  };

  // Cap open extrusion3d / loft / sweep1 / pipe
  R3.capSelected = function () {
    const ents = Array.from(this.selected3dIds).map(id => this.ensure3dArray().find(x => x.id === id)).filter(Boolean);
    if (!ents.length) return this.bridge?.showToast('Cap: Selecciona una superficie o extrusión abierta');
    let capped = 0;
    this.bridge.pushUndo();
    for (const e of ents) {
      if (this.isLayerLocked(e.layerId)) continue;
      if (e.type === 'extrusion3d' && e.closed && !e.solid) { e.solid = true; e.name = 'ExtrudeCrv (Cap)'; this.invalidateCache(e.id); capped++; }
      else if ((e.type === 'loft' && e.closedU && !e.cap) || (e.type === 'sweep1' && e.profClosed && !e.cap) || (e.type === 'pipe' && !e.cap)) {
        e.cap = true; this.invalidateCache(e.id); capped++;
      }
    }
    if (capped) {
      this.bridge.autoSave(); this.syncInspector(); this.requestRender();
      this.bridge?.showToast(`Cap aplicado a ${capped} objeto(s)`);
    } else {
      this.bridge?.showToast('Los objetos seleccionados ya están cerrados o no tienen tapas planas');
    }
    return { ok: capped > 0, count: capped };
  };

  // Pipe from curve
  R3.createPipe = function (curveEnt, radius = null, innerRadius = 0, cap = true) {
    const sampled = sampleCurve3D(curveEnt, 48);
    if (!sampled || sampled.pts.length < 2) {
      this.bridge?.showToast('Pipe: Selecciona una curva 2D o 3D válida');
      return { ok: false, reason: 'Curva inválida' };
    }
    const r = Math.max(0.02, radius !== null ? radius : this.cmdOpts.pipeRadius);
    const solid = this.commitSolid({
      type: 'pipe',
      name: `Pipe (R=${r.toFixed(2)})`,
      layerId: curveEnt.layerId || this.state.activeLayerId,
      sourceCurveId: curveEnt.type === 'curve3d' ? curveEnt.id : undefined,
      linked: curveEnt.type === 'curve3d',
      railPts3d: sampled.pts.map(p => p.slice()),
      closed: sampled.closed,
      radius: r,
      innerRadius: Math.max(0, innerRadius || 0),
      segments: 20,
      cap
    });
    this.bridge?.showToast(`Pipe creado (R=${r.toFixed(2)} m)`);
    return { ok: true, solid };
  };

  // Loft from 2+ curves
  R3.createLoft = function (curvesInput = null, cap = false) {
    const curves = curvesInput || this.getSelectedCurves();
    if (curves.length < 2) {
      this.bridge?.showToast('Loft: Selecciona al menos 2 curvas de sección');
      return { ok: false, reason: 'Se requieren ≥ 2 curvas' };
    }
    const allClosed = curves.every(c => c.closed);
    const sections = curves.map(c => c.pts.map(p => p.slice()));
    const srf = this.commitSolid({
      type: 'loft',
      name: `Loft (${curves.length} perfiles)`,
      layerId: curves[0].ent?.layerId || this.state.activeLayerId,
      sourceCurveIds: curves.map(c => c.id),
      linked: true,
      sections3d: sections,
      closedU: allClosed,
      uSegs: 28,
      cap: Boolean(cap && allClosed)
    });
    this.bridge?.showToast(`Loft generado (${curves.length} secciones)`);
    return { ok: true, surface: srf };
  };

  // Sweep1 (Rail + Profile)
  R3.createSweep1 = function (railEnt, profEnt, cap = false) {
    const rail = sampleCurve3D(railEnt, 44);
    const prof = sampleCurve3D(profEnt, 32);
    if (!rail || rail.pts.length < 2 || !prof || prof.pts.length < 2) {
      this.bridge?.showToast('Sweep1: Selecciona 1 trayectoria (rail) y 1 perfil');
      return { ok: false, reason: 'Curvas inválidas' };
    }
    const srf = this.commitSolid({
      type: 'sweep1',
      name: 'Sweep1',
      layerId: profEnt.layerId || this.state.activeLayerId,
      railPts3d: rail.pts.map(p => p.slice()),
      profilePts3d: prof.pts.map(p => p.slice()),
      railClosed: rail.closed,
      profClosed: prof.closed,
      cap: Boolean(cap && prof.closed)
    });
    this.bridge?.showToast('Sweep1 generado');
    return { ok: true, surface: srf };
  };

  // Revolve (Profile around 3D axis)
  R3.createRevolve = function (profEnt, axisOrigin, axisDir, angleDeg = 360) {
    const prof = sampleCurve3D(profEnt, 36);
    if (!prof || prof.pts.length < 2) {
      this.bridge?.showToast('Revolve: Selecciona una curva de perfil');
      return { ok: false, reason: 'Perfil inválido' };
    }
    const srf = this.commitSolid({
      type: 'revolve',
      name: `Revolve (${angleDeg}°)`,
      layerId: profEnt.layerId || this.state.activeLayerId,
      sourceCurveId: profEnt.type === 'curve3d' ? profEnt.id : undefined,
      linked: profEnt.type === 'curve3d',
      profilePts3d: prof.pts.map(p => p.slice()),
      profileClosed: prof.closed,
      axisOrigin: (axisOrigin || [0, 0, 0]).slice(),
      axisDir: v3.norm(axisDir || [0, 0, 1]),
      angleDeg,
      segments: 32
    });
    this.bridge?.showToast(`Revolve generado (${angleDeg}°)`);
    return { ok: true, surface: srf };
  };

  // OffsetSrf (thickens any surface along averaged vertex normals into a closed solid)
  R3.createOffsetSrf = function (srfEnt, thickness = 0.15) {
    if (!srfEnt) return { ok: false, reason: 'Selecciona una superficie' };
    if (srfEnt.type === 'surface' && srfEnt.surfKind === 'planar') {
      return this.extrudeCurveOrSurface(srfEnt, thickness, { solid: true });
    }
    const m = this.getMesh(srfEnt);
    if (!m.tris || !m.tris.length) return { ok: false, reason: 'Superficie vacía' };
    const keyP = (p) => `${Math.round(p[0] * 1000)},${Math.round(p[1] * 1000)},${Math.round(p[2] * 1000)}`;
    const vNorms = new Map();
    const edgeCount = new Map();
    for (const tri of m.tris) {
      const n = v3.norm(v3.cross(v3.sub(tri[1], tri[0]), v3.sub(tri[2], tri[0])));
      for (const p of tri) {
        const k = keyP(p);
        const acc = vNorms.get(k) || [0, 0, 0];
        acc[0] += n[0]; acc[1] += n[1]; acc[2] += n[2];
        vNorms.set(k, acc);
      }
      const pairs = [[tri[0], tri[1]], [tri[1], tri[2]], [tri[2], tri[0]]];
      for (const [a, b] of pairs) {
        const ka = keyP(a), kb = keyP(b);
        const ek = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
        const rec = edgeCount.get(ek) || { a, b, cnt: 0 };
        rec.cnt++; edgeCount.set(ek, rec);
      }
    }
    const offPt = (p) => {
      const n = v3.norm(vNorms.get(keyP(p)) || [0, 0, 1]);
      return v3.add(p, v3.scale(n, thickness));
    };
    const outTris = [];
    for (const tri of m.tris) {
      const o0 = offPt(tri[0]), o1 = offPt(tri[1]), o2 = offPt(tri[2]);
      outTris.push([o0, o1, o2], [tri[0].slice(), tri[2].slice(), tri[1].slice()]);
    }
    for (const rec of edgeCount.values()) {
      if (rec.cnt === 1) {
        const a0 = rec.a, b0 = rec.b, a1 = offPt(a0), b1 = offPt(b0);
        outTris.push([a0, b0, b1], [a0, b1, a1]);
      }
    }
    const solid = this.commitSolid({
      type: 'mesh3d',
      name: `OffsetSrf (${thickness.toFixed(2)}m)`,
      layerId: srfEnt.layerId || this.state.activeLayerId,
      tris: outTris
    });
    this.bridge?.showToast(`OffsetSrf aplicado (${thickness.toFixed(2)} m)`);
    return { ok: true, solid };
  };

  // Architectural Wall from Curve (Muro desde curva)
  R3.createWallFromCurve = function (curveEnt, thickness = null, height = null, justify = null) {
    const sampled = sampleCurve3D(curveEnt, 48);
    if (!sampled || sampled.pts.length < 2) {
      this.bridge?.showToast('Muro: Selecciona una línea o polilínea 2D/3D');
      return { ok: false, reason: 'Curva inválida' };
    }
    const th = Math.max(0.04, thickness !== null ? thickness : this.cmdOpts.wallThickness);
    const h = Math.max(0.1, height !== null ? height : this.cmdOpts.wallHeight);
    const just = justify || this.cmdOpts.wallJustify || 'center';
    const z0 = sampled.pts[0][2] || 0;
    const pts2 = sampled.pts.map(p => ({ x: p[0], y: p[1] }));
    let leftD = th / 2, rightD = -th / 2;
    if (just === 'left') { leftD = 0; rightD = -th; }
    else if (just === 'right') { leftD = th; rightD = 0; }
    const sideL = offsetPlanarPoints2D(pts2, sampled.closed, leftD);
    const sideR = offsetPlanarPoints2D(pts2, sampled.closed, rightD);

    let solid;
    if (sampled.closed && pts2.length >= 3) {
      const aL = Math.abs(G.polySignedArea(sideL)), aR = Math.abs(G.polySignedArea(sideR));
      const outer = aL >= aR ? sideL : sideR;
      const hole = aL >= aR ? sideR : sideL;
      solid = this.commitSolid({
        type: 'extrusion',
        name: `Muro (${(th * 100).toFixed(0)}cm × ${h.toFixed(2)}m)`,
        opType: 'wall',
        layerId: curveEnt.layerId || 'muros',
        points: outer,
        holes: [hole],
        z: z0,
        h,
        linked: false
      });
    } else {
      const poly = sideL.concat(sideR.slice().reverse());
      solid = this.commitSolid({
        type: 'extrusion',
        name: `Muro (${(th * 100).toFixed(0)}cm × ${h.toFixed(2)}m)`,
        opType: 'wall',
        layerId: curveEnt.layerId || 'muros',
        points: poly,
        holes: [],
        z: z0,
        h,
        linked: false
      });
    }
    this.bridge?.showToast(`Muro creado (e=${th.toFixed(2)}m · H=${h.toFixed(2)}m)`);
    return { ok: true, solid };
  };

  // Curve Editing Tools: Join, Explode, OffsetCrv, Rebuild
  R3.joinSelectedCurves3D = function () {
    const crvs = Array.from(this.selected3dIds)
      .map(id => this.ensure3dArray().find(x => x.id === id && x.type === 'curve3d'))
      .filter(Boolean);
    if (crvs.length < 2) {
      this.bridge?.showToast('Join: Selecciona al menos 2 curvas 3D');
      return { ok: false };
    }
    const chains = crvs.map(c => sampleCurve3D(c, 32)?.pts || []).filter(p => p.length >= 2);
    if (chains.length < 2) return { ok: false };
    const tol = 0.05;
    let cur = chains.shift().slice();
    let changed = true;
    while (changed && chains.length) {
      changed = false;
      for (let i = chains.length - 1; i >= 0; i--) {
        const ch = chains[i];
        const head = cur[0], tail = cur[cur.length - 1];
        if (v3.dist(tail, ch[0]) < tol) { cur = cur.concat(ch.slice(1)); chains.splice(i, 1); changed = true; break; }
        if (v3.dist(tail, ch[ch.length - 1]) < tol) { cur = cur.concat(ch.slice(0, -1).reverse()); chains.splice(i, 1); changed = true; break; }
        if (v3.dist(head, ch[ch.length - 1]) < tol) { cur = ch.slice(0, -1).concat(cur); chains.splice(i, 1); changed = true; break; }
        if (v3.dist(head, ch[0]) < tol) { cur = ch.slice(1).reverse().concat(cur); chains.splice(i, 1); changed = true; break; }
      }
    }
    const closed = cur.length >= 4 && v3.dist(cur[0], cur[cur.length - 1]) < tol;
    if (closed) cur.pop();
    const delIds = new Set(crvs.map(c => c.id));
    this.bridge.pushUndo();
    this.state.entities3d = this.ensure3dArray().filter(e => !delIds.has(e.id));
    const joined = this.commitSolid({
      type: 'curve3d', kind: 'polyline', name: closed ? 'Polilínea 3D (Cerrada)' : 'Polilínea 3D (Unida)',
      layerId: crvs[0].layerId || this.state.activeLayerId,
      points: cur, closed, cplane: fitPlane3D(cur) || crvs[0].cplane
    }, true);
    this.bridge?.showToast(`Join: ${crvs.length} curvas unidas${closed ? ' (cerrada)' : ''}`);
    return { ok: true, curve: joined };
  };

  R3.explodeSelectedCurve3D = function () {
    const crvs = Array.from(this.selected3dIds)
      .map(id => this.ensure3dArray().find(x => x.id === id && x.type === 'curve3d'))
      .filter(Boolean);
    if (!crvs.length) return this.bridge?.showToast('Explode: Selecciona una curva 3D');
    this.bridge.pushUndo();
    const created = [];
    for (const c of crvs) {
      if (this.isLayerLocked(c.layerId)) continue;
      const sp = sampleCurve3D(c, 32);
      if (!sp || sp.pts.length < 2) continue;
      this.state.entities3d = this.ensure3dArray().filter(e => e.id !== c.id);
      const n = sp.closed ? sp.pts.length : sp.pts.length - 1;
      for (let i = 0; i < n; i++) {
        const seg = this.commitSolid({
          type: 'curve3d', kind: 'line', name: 'Línea 3D',
          layerId: c.layerId, points: [sp.pts[i].slice(), sp.pts[(i + 1) % sp.pts.length].slice()],
          closed: false, cplane: c.cplane
        }, true);
        created.push(seg);
      }
    }
    this.selected3dIds = new Set(created.map(s => s.id));
    this.bridge.autoSave(); this.syncInspector(); this.requestRender();
    this.bridge?.showToast(`Explode: ${created.length} segmento(s)`);
    return { ok: created.length > 0, segments: created };
  };

  R3.offsetSelectedCurve3D = function (dist = null) {
    const d = dist !== null ? dist : this.cmdOpts.offsetDist;
    const curves = this.getSelectedCurves();
    if (!curves.length) return this.bridge?.showToast('OffsetCrv: Selecciona una curva plana');
    const c = curves[0];
    const pl = (c.ent && c.ent.cplane) || fitPlane3D(c.pts) || this.getActiveCPlane();
    const p2 = projectToPlane2D(c.pts, pl);
    const off2 = offsetPlanarPoints2D(p2, c.closed, d);
    const off3 = off2.map(p => unprojectFromPlane2D(p, pl));
    const created = this.commitSolid({
      type: 'curve3d', kind: 'polyline', name: `OffsetCrv (${d.toFixed(2)}m)`,
      layerId: c.ent?.layerId || this.state.activeLayerId,
      points: off3, closed: c.closed, cplane: pl
    });
    this.bridge?.showToast(`OffsetCrv aplicado (${d.toFixed(2)} m)`);
    return { ok: true, curve: created };
  };

  R3.rebuildSelectedCurve3D = function (ptCount = 8) {
    const crv = Array.from(this.selected3dIds)
      .map(id => this.ensure3dArray().find(x => x.id === id && x.type === 'curve3d'))
      .find(Boolean);
    if (!crv) return this.bridge?.showToast('Rebuild: Selecciona una curva 3D');
    if (this.isLayerLocked(crv.layerId)) return this.bridge?.showToast('Capa bloqueada');
    const sp = sampleCurve3D(crv, 64);
    if (!sp || sp.pts.length < 2) return { ok: false };
    const count = Math.max(4, Math.min(40, parseInt(ptCount, 10) || 8));
    this.bridge.pushUndo();
    crv.kind = 'controlpt';
    crv.degree = Math.min(3, count - 1);
    crv.points = resamplePolyline3D(sp.pts, sp.closed, count);
    crv.knots = buildClampedKnots(crv.points.length, crv.degree).knots;
    crv.pointsOn = true;
    this.invalidateCache(crv.id);
    this.syncLinked3DEntities(crv.id);
    this.bridge.autoSave(); this.syncInspector(); this.requestRender();
    this.bridge?.showToast(`Curva reconstruida (${count} puntos de control · grado ${crv.degree})`);
    return { ok: true, curve: crv };
  };

  // Split Solid (A split by B => A-B and A∩B)
  R3.splitSolidOp = function (a, b) {
    if (!a || !b) return { ok: false };
    if (this.isLayerLocked(a.layerId)) { this.bridge?.showToast('Capa bloqueada'); return { ok: false }; }
    const mA = this.getMesh(a), mB = this.getMesh(b);
    if (!G.aabbOverlap(mA.bbox, mB.bbox)) {
      this.bridge?.showToast('Los sólidos no se intersectan');
      return { ok: false };
    }
    const outSub = G.runCSG(mA.tris, mB.tris, 'subtract');
    const outInt = G.runCSG(mA.tris, mB.tris, 'intersect');
    if (!outSub.length || !outInt.length) {
      this.bridge?.showToast('Split no produjo dos volúmenes válidos');
      return { ok: false };
    }
    this.bridge.pushUndo();
    this.state.entities3d = this.ensure3dArray().filter(x => x.id !== a.id);
    const s1 = this.commitSolid({ type: 'mesh3d', name: 'Split (Parte 1)', layerId: a.layerId, color: a.color, tris: outSub }, true);
    const s2 = this.commitSolid({ type: 'mesh3d', name: 'Split (Parte 2)', layerId: a.layerId, color: a.color, tris: outInt }, true);
    this.selected3dIds = new Set([s1.id, s2.id]);
    this.invalidateCache(); this.bridge.autoSave(); this.syncInspector(); this.requestRender();
    this.bridge?.showToast('Sólido dividido en 2 partes');
    return { ok: true, parts: [s1, s2] };
  };

  // ==================== SUBOBJECT SELECTION (FACE / EDGE / VERTEX / CONTROL) ====================
  R3.setSubMode = function (mode) {
    this.subMode = mode || 'object';
    this.selectedSub = null;
    if (this.subMode === 'control') {
      for (const id of this.selected3dIds) {
        const e = this.ensure3dArray().find(x => x.id === id && x.type === 'curve3d');
        if (e) e.pointsOn = true;
      }
    }
    this.updateSubModeUI();
    this.requestRender();
    const names = { object: 'Objeto', face: 'Cara', edge: 'Arista', vertex: 'Vértice', control: 'Puntos de Control' };
    this.bridge?.showToast(`Selección: ${names[this.subMode] || this.subMode}`);
  };

  R3.pickSubobject = function (sx, sy, vp) {
    const { ro, rd } = this.screenToRay(sx, sy, vp);
    const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);

    // Control point picking
    if (this.subMode === 'control') {
      let best = null, bestD = 16;
      for (const e of this.ensure3dArray()) {
        if (e.type !== 'curve3d' || !e.points || !e.points.length) continue;
        if (!e.pointsOn && !this.selected3dIds.has(e.id)) continue;
        for (let i = 0; i < e.points.length; i++) {
          const p = e.points[i];
          const sp = this.projectToViewport(p, vp, mats.vp);
          if (sp.w <= 0) continue;
          const d = Math.hypot(sx - sp.x, sy - sp.y);
          if (d < bestD) { bestD = d; best = { kind: 'control', entId: e.id, cpIndex: i, center: p.slice() }; }
        }
      }
      return best;
    }

    // Face picking (ray-triangle + coplanar flood fill!)
    if (this.subMode === 'face') {
      let hitEnt = null, hitTriIdx = -1, bestT = Infinity, hitMesh = null;
      for (const ent of this.ensure3dArray()) {
        if (ent.type === 'curve3d' || this.hidden3dIds.has(ent.id)) continue;
        const lay = this.bridge.getLayer(ent.layerId);
        if (lay && (!lay.visible || lay.frozen)) continue;
        const m = this.getMesh(ent);
        for (let i = 0; i < m.tris.length; i++) {
          const tri = m.tris[i];
          const t = G.rayIntersectsTri(ro, rd, tri[0], tri[1], tri[2]);
          if (t !== null && t < bestT) { bestT = t; hitEnt = ent; hitTriIdx = i; hitMesh = m; }
        }
      }
      if (!hitEnt || hitTriIdx < 0) return null;
      const t0 = hitMesh.tris[hitTriIdx];
      const n0 = v3.norm(v3.cross(v3.sub(t0[1], t0[0]), v3.sub(t0[2], t0[0])));
      const d0 = v3.dot(n0, t0[0]);
      const faceTris = [];
      let cx = 0, cy = 0, cz = 0, cnt = 0;
      const vertKeys = new Set();
      const keyP = (p) => `${Math.round(p[0] * 1000)},${Math.round(p[1] * 1000)},${Math.round(p[2] * 1000)}`;
      for (let i = 0; i < hitMesh.tris.length; i++) {
        const tri = hitMesh.tris[i];
        const ni = v3.norm(v3.cross(v3.sub(tri[1], tri[0]), v3.sub(tri[2], tri[0])));
        if (v3.dot(n0, ni) > 0.992 && Math.abs(v3.dot(n0, tri[0]) - d0) < 0.01) {
          faceTris.push(i);
          for (const p of tri) { cx += p[0]; cy += p[1]; cz += p[2]; cnt++; vertKeys.add(keyP(p)); }
        }
      }
      return {
        kind: 'face', entId: hitEnt.id, faceTriIndices: faceTris,
        normal: n0, center: [cx / cnt, cy / cnt, cz / cnt], vertKeys,
        hitTri: t0, hitPt: v3.add(ro, v3.scale(rd, bestT))
      };
    }

    // Edge picking
    if (this.subMode === 'edge') {
      let best = null, bestD = 14;
      for (const ent of this.ensure3dArray()) {
        if (ent.type === 'curve3d' || this.hidden3dIds.has(ent.id)) continue;
        const m = this.getMesh(ent);
        for (const [a, b] of m.edges) {
          const sa = this.projectToViewport(a, vp, mats.vp), sb = this.projectToViewport(b, vp, mats.vp);
          if (sa.w <= 0 || sb.w <= 0) continue;
          const dx = sb.x - sa.x, dy = sb.y - sa.y, l2 = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((sx - sa.x) * dx + (sy - sa.y) * dy) / l2));
          const d = Math.hypot(sx - (sa.x + dx * t), sy - (sa.y + dy * t));
          if (d < bestD) {
            bestD = d;
            best = {
              kind: 'edge', entId: ent.id, edgePts: [a.slice(), b.slice()],
              center: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
            };
          }
        }
      }
      return best;
    }

    // Vertex picking
    if (this.subMode === 'vertex') {
      let best = null, bestD = 15;
      for (const ent of this.ensure3dArray()) {
        if (ent.type === 'curve3d' || this.hidden3dIds.has(ent.id)) continue;
        const m = this.getMesh(ent);
        for (const [a, b] of m.edges) {
          for (const p of [a, b]) {
            const sp = this.projectToViewport(p, vp, mats.vp);
            if (sp.w <= 0) continue;
            const d = Math.hypot(sx - sp.x, sy - sp.y);
            if (d < bestD) {
              bestD = d;
              best = { kind: 'vertex', entId: ent.id, vertexPt: p.slice(), center: p.slice() };
            }
          }
        }
      }
      return best;
    }
    return null;
  };

  // Apply real geometry delta to a selected Subobject (Face / Edge / Vertex / Control Point)
  R3.translateSubobject = function (sub, deltaVec, initEntSnap = null) {
    if (!sub) return false;
    const ent = this.ensure3dArray().find(e => e.id === sub.entId);
    if (!ent || this.isLayerLocked(ent.layerId)) return false;
    const [dx, dy, dz] = deltaVec;

    if (sub.kind === 'control' && ent.type === 'curve3d' && ent.points && ent.points[sub.cpIndex]) {
      const baseP = initEntSnap ? initEntSnap.points[sub.cpIndex] : ent.points[sub.cpIndex];
      ent.points[sub.cpIndex] = [baseP[0] + dx, baseP[1] + dy, baseP[2] + dz];
      sub.center = ent.points[sub.cpIndex].slice();
      this.invalidateCache(ent.id);
      this.syncLinked3DEntities(ent.id);
      return true;
    }

    // Parametric face push/pull on Box or Extrusion (clean, zero mesh degradation!)
    if (sub.kind === 'face' && (ent.type === 'box' || ent.type === 'extrusion') && initEntSnap) {
      const n = sub.normal;
      if (Math.abs(n[2]) > 0.9) {
        if (n[2] > 0) {
          ent.h = Math.max(0.05, (initEntSnap.h || 1) + dz);
        } else {
          const newZ = (initEntSnap.z || 0) + dz;
          const topZ = (initEntSnap.z || 0) + (initEntSnap.h || 1);
          ent.z = Math.min(topZ - 0.05, newZ);
          ent.h = Math.max(0.05, topZ - ent.z);
        }
        this.syncSolidParamsTo2D(ent);
        sub.center = [sub._initCenter[0] + dx, sub._initCenter[1] + dy, sub._initCenter[2] + dz];
        this.invalidateCache(ent.id);
        return true;
      }
      if (ent.type === 'box' && Math.abs(ent.rotZ || 0) < 0.01) {
        if (Math.abs(n[0]) > 0.9) {
          const sign = n[0] > 0 ? 1 : -1;
          const dw = dx * sign;
          ent.w = Math.max(0.05, (initEntSnap.w || 1) + dw);
          ent.x = (initEntSnap.x || 0) + (dw * sign) * 0.5;
          sub.center = [sub._initCenter[0] + dx, sub._initCenter[1], sub._initCenter[2]];
          this.invalidateCache(ent.id);
          return true;
        }
        if (Math.abs(n[1]) > 0.9) {
          const sign = n[1] > 0 ? 1 : -1;
          const dd = dy * sign;
          ent.d = Math.max(0.05, (initEntSnap.d || 1) + dd);
          ent.y = (initEntSnap.y || 0) + (dd * sign) * 0.5;
          sub.center = [sub._initCenter[0], sub._initCenter[1] + dy, sub._initCenter[2]];
          this.invalidateCache(ent.id);
          return true;
        }
      }
    }

    // General subobject (face / edge / vertex) vertex edit: promote to editable mesh3d preserving watertight topology!
    if (sub.kind === 'face' || sub.kind === 'edge' || sub.kind === 'vertex') {
      const keyP = (p) => `${Math.round(p[0] * 1000)},${Math.round(p[1] * 1000)},${Math.round(p[2] * 1000)}`;
      if (!sub._initTris) {
        const m = this.getMesh(ent);
        sub._initTris = m.tris.map(t => [t[0].slice(), t[1].slice(), t[2].slice()]);
        sub._targetKeys = new Set();
        if (sub.kind === 'face' && sub.vertKeys) sub.vertKeys.forEach(k => sub._targetKeys.add(k));
        else if (sub.kind === 'edge' && sub.edgePts) { sub._targetKeys.add(keyP(sub.edgePts[0])); sub._targetKeys.add(keyP(sub.edgePts[1])); }
        else if (sub.kind === 'vertex' && sub.vertexPt) { sub._targetKeys.add(keyP(sub.vertexPt)); }
      }
      ent.type = 'mesh3d';
      ent.linked = false; delete ent.source2dId; delete ent.dx; delete ent.dy; delete ent.dz; delete ent.rotZ; delete ent.sx; delete ent.sy; delete ent.sz;
      ent.tris = sub._initTris.map(t => t.map(p => sub._targetKeys.has(keyP(p)) ? [p[0] + dx, p[1] + dy, p[2] + dz] : p.slice()));
      if (sub._initCenter) sub.center = [sub._initCenter[0] + dx, sub._initCenter[1] + dy, sub._initCenter[2] + dz];
      this.invalidateCache(ent.id);
      return true;
    }
    return false;
  };

  // ==================== WRAP CORE METHODS WITH RHINO EXTENSIONS ====================
  const _origTranslateSolid = R3.translateSolid.bind(R3);
  R3.translateSolid = function (s, dx, dy, dz, syncTo2D = false) {
    if (s.type === 'sphere' || s.type === 'cone' || s.type === 'torus') {
      s.x = (s.x || 0) + dx; s.y = (s.y || 0) + dy; s.z = (s.z || 0) + dz;
      return;
    }
    if (s.type === 'curve3d') {
      if (s.points) s.points = s.points.map(p => [p[0] + dx, p[1] + dy, p[2] + dz]);
      if (s.center) s.center = [s.center[0] + dx, s.center[1] + dy, s.center[2] + dz];
      if (s.cplane && s.cplane.origin) s.cplane.origin = [s.cplane.origin[0] + dx, s.cplane.origin[1] + dy, s.cplane.origin[2] + dz];
      this.syncLinked3DEntities(s.id);
      return;
    }
    if (['surface', 'extrusion3d', 'pipe', 'revolve', 'loft', 'sweep1'].includes(s.type)) {
      s.dx = (s.dx || 0) + dx; s.dy = (s.dy || 0) + dy; s.dz = (s.dz || 0) + dz;
      return;
    }
    _origTranslateSolid(s, dx, dy, dz, syncTo2D);
  };

  const _origScaleSolidAxis = R3.scaleSolidAxis.bind(R3);
  R3.scaleSolidAxis = function (s, init, axis, factor) {
    const f = Math.max(0.05, factor);
    if (s.type === 'sphere') { s.radius = Math.max(0.05, (init.radius || 1) * f); return; }
    if (s.type === 'cone') {
      if (axis === 'scaleZ') s.h = Math.max(0.05, (init.h || 1) * f);
      else { s.radius = Math.max(0.05, (init.radius || 1) * f); if (init.topRadius) s.topRadius = init.topRadius * f; }
      return;
    }
    if (s.type === 'torus') { s.majorR = Math.max(0.1, (init.majorR || 1) * f); return; }
    if (s.type === 'extrusion3d' && axis === 'scaleZ') { s.h = Math.max(0.05, (init.h || 1) * f); return; }
    if (['curve3d', 'surface', 'extrusion3d', 'pipe', 'revolve', 'loft', 'sweep1'].includes(s.type)) {
      if (axis === 'scaleX') s.sx = (init.sx || 1) * f;
      else if (axis === 'scaleY') s.sy = (init.sy || 1) * f;
      else if (axis === 'scaleZ') s.sz = (init.sz || 1) * f;
      return;
    }
    _origScaleSolidAxis(s, init, axis, factor);
  };

  // Mirror 3D helper
  R3.mirrorSelected3D = function (p1, p2) {
    const cp = this.getActiveCPlane();
    const axis = v3.sub(p2, p1);
    if (v3.len(axis) < 1e-5) return;
    const planeN = v3.norm(v3.cross(axis, cp.normal));
    const mirrorPt = (p) => {
      const d = v3.dot(v3.sub(p, p1), planeN);
      return v3.sub(p, v3.scale(planeN, 2 * d));
    };
    this.bridge.pushUndo();
    const created = [];
    for (const id of this.selected3dIds) {
      const src = this.ensure3dArray().find(x => x.id === id);
      if (!src) continue;
      if (src.type === 'curve3d') {
        const copy = JSON.parse(JSON.stringify(src));
        copy.id = 's3d_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
        if (copy.points) copy.points = copy.points.map(mirrorPt);
        if (copy.center) copy.center = mirrorPt(copy.center);
        this.ensure3dArray().push(copy);
        created.push(copy.id);
      } else {
        const m = this.getMesh(src);
        const mTris = m.tris.map(t => [mirrorPt(t[0]), mirrorPt(t[2]), mirrorPt(t[1])]);
        const s = this.commitSolid({ type: 'mesh3d', name: `${src.name || src.type} (Espejo)`, layerId: src.layerId, color: src.color, tris: mTris }, true);
        created.push(s.id);
      }
    }
    if (created.length) {
      this.selected3dIds = new Set(created);
      this.invalidateCache(); this.bridge.autoSave(); this.syncInspector(); this.requestRender();
      this.bridge?.showToast(`Mirror 3D aplicado (${created.length})`);
    }
  };

  // Enhanced 3D Picking (supports curve3d + surfaces + solids!)
  const _origPick3DObject = R3.pick3DObject.bind(R3);
  R3.pick3DObject = function (sx, sy, vp) {
    const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);
    // Check 3D curves first when cursor is right on a curve (makes selecting curves on solid faces effortless!)
    let bestCurve = null, bestCrvPx = 11;
    for (const ent of this.ensure3dArray()) {
      if (ent.type !== 'curve3d' || this.hidden3dIds.has(ent.id)) continue;
      const lay = this.bridge.getLayer(ent.layerId);
      if (lay && (!lay.visible || lay.frozen)) continue;
      const m = this.getMesh(ent);
      if (ent.kind === 'point' && m.sampledPts && m.sampledPts.length) {
        const sp = this.projectToViewport(m.sampledPts[0], vp, mats.vp);
        const d = Math.hypot(sx - sp.x, sy - sp.y);
        if (d < bestCrvPx) { bestCrvPx = d; bestCurve = ent; }
        continue;
      }
      for (const [a, b] of m.edges) {
        const sa = this.projectToViewport(a, vp, mats.vp), sb = this.projectToViewport(b, vp, mats.vp);
        if (sa.w <= 0 || sb.w <= 0) continue;
        const dx = sb.x - sa.x, dy = sb.y - sa.y, l2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((sx - sa.x) * dx + (sy - sa.y) * dy) / l2));
        const d = Math.hypot(sx - (sa.x + dx * t), sy - (sa.y + dy * t));
        if (d < bestCrvPx) { bestCrvPx = d; bestCurve = ent; }
      }
    }
    if (bestCurve) return { kind: '3d', ent: bestCurve, isCurve: true };
    return _origPick3DObject(sx, sy, vp);
  };

  // Enhanced computeCursor3D (Full Oriented CPlane + Enhanced OSNAP + SmartTrack 3D!)
  R3.computeCursor3D = function (sx, sy, vp) {
    const { ro, rd } = this.screenToRay(sx, sy, vp);
    const cp = this.getActiveCPlane(vp.id);
    let pt = G.rayPlanePointNormal(ro, rd, cp.origin, cp.normal) || cp.origin.slice();
    this.activeSnap3d = null;
    this.smartTrackLines = [];

    if (this.osnap3d) {
      const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);
      let bestScore = 14, bestSnap = null;
      const checkPt = (p, type, priority = 0) => {
        const sp = this.projectToViewport(p, vp, mats.vp);
        if (sp.w <= 0) return;
        const d = Math.hypot(sx - sp.x, sy - sp.y);
        if (d >= 14) return;
        const score = d - priority;
        if (score < bestScore) { bestScore = score; bestSnap = { pt: p.slice(), type }; }
      };
      for (const e of this.ensure3dArray()) {
        if (this.hidden3dIds.has(e.id)) continue;
        const lay = this.bridge.getLayer(e.layerId);
        if (lay && (!lay.visible || lay.frozen)) continue;
        if (e.type === 'curve3d' && e.kind === 'point' && e.points?.[0]) { checkPt(e.points[0], 'PT', 4); continue; }
        if (e.type === 'curve3d' && e.kind === 'circle' && e.center) checkPt(e.center, 'CEN', 2);
        if (e.type === 'sphere' || e.type === 'cylinder' || e.type === 'cone' || e.type === 'torus') {
          checkPt([e.x || 0, e.y || 0, e.z || 0], 'CEN', 1.5);
        }
        const m = this.getMesh(e);
        const endPrio = e.type === 'curve3d' ? 3 : 0.5;
        for (const [a, b] of m.edges) {
          checkPt(a, 'END', endPrio); checkPt(b, 'END', endPrio);
          checkPt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], 'MID', 0);
        }
      }
      for (const e of (this.state.entities || [])) {
        const lay = this.bridge.getLayer(e.layerId);
        if (lay && (!lay.visible || lay.frozen)) continue;
        const c = G.extract2DCurvePoints(e);
        if (!c) continue;
        const z = e.elevation || 0;
        for (let i = 0; i < c.pts.length; i++) {
          const p = c.pts[i];
          checkPt([p.x, p.y, z], 'END');
          if (i < c.pts.length - 1 || c.closed) {
            const q = c.pts[(i + 1) % c.pts.length];
            checkPt([(p.x + q.x) / 2, (p.y + q.y) / 2, z], 'MID');
          }
        }
        if (e.type === 'circle' && e.center) checkPt([e.center.x, e.center.y, z], 'CEN');
      }
      if (bestSnap) {
        pt = bestSnap.pt;
        this.activeSnap3d = bestSnap;
        // Pin SmartTrack point on brief hover
        if (this.smartTrack) {
          const now = performance.now();
          if (!this._stHoverPt || v3.dist(this._stHoverPt, pt) > 1e-4) {
            this._stHoverPt = pt.slice(); this._stHoverAt = now;
          } else if (now - this._stHoverAt > 320) {
            if (!this.smartTrackPts.some(p => v3.dist(p, pt) < 1e-4)) {
              this.smartTrackPts = [pt.slice(), ...this.smartTrackPts].slice(0, 3);
            }
          }
        }
      }
    }

    // SmartTrack 3D alignment guides in active CPlane basis
    if (!this.activeSnap3d && this.smartTrack && this.smartTrackPts.length && this.tool !== 'select') {
      const localP = this.worldToCPlane(pt, cp);
      const tolW = 0.25;
      for (const stp of this.smartTrackPts) {
        const locS = this.worldToCPlane(stp, cp);
        if (Math.abs(localP[0] - locS[0]) < tolW) {
          localP[0] = locS[0];
          pt = this.cplaneToWorld(localP[0], localP[1], localP[2], cp);
          this.smartTrackLines.push([stp, pt.slice()]);
          this.activeSnap3d = { pt: pt.slice(), type: 'SMART' };
        } else if (Math.abs(localP[1] - locS[1]) < tolW) {
          localP[1] = locS[1];
          pt = this.cplaneToWorld(localP[0], localP[1], localP[2], cp);
          this.smartTrackLines.push([stp, pt.slice()]);
          this.activeSnap3d = { pt: pt.slice(), type: 'SMART' };
        }
      }
    }

    // Ortho 3D along active CPlane X/Y axes
    if (!this.activeSnap3d && this.ortho3d && (this.cmdData.p1 || (this.cmdData.pts && this.cmdData.pts.length))) {
      const refP = this.cmdData.p1 || this.cmdData.pts[this.cmdData.pts.length - 1];
      const lRef = this.worldToCPlane(refP, cp);
      const lCur = this.worldToCPlane(pt, cp);
      if (Math.abs(lCur[0] - lRef[0]) > Math.abs(lCur[1] - lRef[1])) lCur[1] = lRef[1];
      else lCur[0] = lRef[0];
      pt = this.cplaneToWorld(lCur[0], lCur[1], lCur[2], cp);
    }

    this.cursor3d = pt;
    const el = document.getElementById('r3d-coords');
    if (el) el.textContent = `X: ${pt[0].toFixed(2)}  Y: ${pt[1].toFixed(2)}  Z: ${pt[2].toFixed(2)}`;
    return pt;
  };

  // ==================== ENHANCED GUMBALL (SUBOBJECTS + PLANAR SQUARES + CPLANE ALIGN) ====================
  const _origGetGumballCenter = R3.getGumballCenter.bind(R3);
  R3.getGumballCenter = function () {
    if (this.selectedSub && this.selectedSub.center) return this.selectedSub.center.slice();
    return _origGetGumballCenter();
  };

  R3.getGumballAxes = function () {
    if (this.gumballAlign === 'cplane') {
      const cp = this.getActiveCPlane();
      return { x: cp.xAxis, y: cp.yAxis, z: cp.normal };
    }
    return { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  };

  R3.getGumballHandles = function (center, vp, mats) {
    const origin = this.projectToViewport(center, vp, mats.vp);
    if (origin.w <= 0) return null;
    const cam = this.cameras[vp.id];
    const worldLen = cam.type === 'persp' ? Math.max(0.5, v3.dist(mats.eye, center) * 0.14) : Math.max(0.5, (cam.size || 12) * 0.16);
    const ax = this.getGumballAxes();
    const at = (u, v, w) => this.projectToViewport([
      center[0] + ax.x[0] * u + ax.y[0] * v + ax.z[0] * w,
      center[1] + ax.x[1] * u + ax.y[1] * v + ax.z[1] * w,
      center[2] + ax.x[2] * u + ax.y[2] * v + ax.z[2] * w
    ], vp, mats.vp);
    return {
      origin, worldLen, axes: ax,
      x: at(worldLen, 0, 0), y: at(0, worldLen, 0), z: at(0, 0, worldLen),
      scaleX: at(worldLen * 1.24, 0, 0), scaleY: at(0, worldLen * 1.24, 0), scaleZ: at(0, 0, worldLen * 1.24),
      planeXY: at(worldLen * 0.34, worldLen * 0.34, 0),
      planeXZ: at(worldLen * 0.34, 0, worldLen * 0.34),
      planeYZ: at(0, worldLen * 0.34, worldLen * 0.34),
      extrude: at(0, 0, worldLen * 0.62),
      rotZ: at(worldLen * 0.68, worldLen * 0.68, 0)
    };
  };

  const _origDrawGumballHUD = R3.drawGumballHUD.bind(R3);
  R3.drawGumballHUD = function (ctx, center, vp, mats) {
    const h = this.getGumballHandles(center, vp, mats);
    if (!h) return;
    // Draw planar move squares (XY / XZ / YZ)
    const drawPlaneSq = (pt, col, id) => {
      const hot = this.hoveredGumball === id || (this.gumballDrag && this.gumballDrag.axis === id);
      ctx.save();
      ctx.fillStyle = hot ? 'rgba(253, 224, 71, 0.55)' : col;
      ctx.strokeStyle = hot ? '#fde047' : 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.1;
      ctx.fillRect(pt.x - 5, pt.y - 5, 10, 10);
      ctx.strokeRect(pt.x - 5, pt.y - 5, 10, 10);
      ctx.restore();
    };
    drawPlaneSq(h.planeXY, 'rgba(56, 189, 248, 0.35)', 'planeXY');
    drawPlaneSq(h.planeXZ, 'rgba(34, 197, 94, 0.30)', 'planeXZ');
    drawPlaneSq(h.planeYZ, 'rgba(239, 68, 68, 0.30)', 'planeYZ');
    _origDrawGumballHUD(ctx, center, vp, mats);
  };

  const _origHitTestGumball = R3.hitTestGumball.bind(R3);
  R3.hitTestGumball = function (sx, sy, vp) {
    if (!this.showGumball || this.tool !== 'select') return null;
    const center = this.getGumballCenter();
    if (!center) return null;
    const mats = this.getCameraMatrices(vp.id, vp.w, vp.h);
    const h = this.getGumballHandles(center, vp, mats);
    if (!h) return null;
    if (Math.hypot(sx - h.planeXY.x, sy - h.planeXY.y) < 9) return 'planeXY';
    if (Math.hypot(sx - h.planeXZ.x, sy - h.planeXZ.y) < 9) return 'planeXZ';
    if (Math.hypot(sx - h.planeYZ.x, sy - h.planeYZ.y) < 9) return 'planeYZ';
    return _origHitTestGumball(sx, sy, vp);
  };

  // ==================== ENHANCED WEBGL + HUD RENDERING ====================
  const _origRenderViewportGL = R3.renderViewportGL.bind(R3);
  R3.renderViewportGL = function (vp, mats) {
    // Temporarily disable default grid if custom 3D CPlane is active, then draw custom CPlane grid!
    const hadGrid = this.showGrid;
    const useCustomGrid = hadGrid && this.cplane && this.cplane.custom;
    if (useCustomGrid) this.showGrid = false;
    _origRenderViewportGL(vp, mats);
    if (useCustomGrid) {
      this.showGrid = hadGrid;
      const gl = this.gl;
      const cp = this.cplane;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const ext = 14, minor = [], major = [];
      for (let i = -ext; i <= ext; i++) {
        if (i === 0) continue;
        const arr = (i % 5 === 0) ? major : minor;
        const a1 = this.cplaneToWorld(i, -ext, 0, cp), b1 = this.cplaneToWorld(i, ext, 0, cp);
        const a2 = this.cplaneToWorld(-ext, i, 0, cp), b2 = this.cplaneToWorld(ext, i, 0, cp);
        arr.push(...a1, ...b1, ...a2, ...b2);
      }
      this.drawLinesGL(minor, [0.35, 0.75, 0.98, 0.12], mats.vp);
      this.drawLinesGL(major, [0.35, 0.75, 0.98, 0.25], mats.vp);
      const ox0 = this.cplaneToWorld(-ext, 0, 0, cp), ox1 = this.cplaneToWorld(ext, 0, 0, cp);
      const oy0 = this.cplaneToWorld(0, -ext, 0, cp), oy1 = this.cplaneToWorld(0, ext, 0, cp);
      const oz1 = this.cplaneToWorld(0, 0, 3, cp);
      this.drawLinesGL([...ox0, ...ox1], [0.95, 0.30, 0.30, 0.90], mats.vp, 0.0003);
      this.drawLinesGL([...oy0, ...oy1], [0.22, 0.85, 0.45, 0.90], mats.vp, 0.0003);
      this.drawLinesGL([...cp.origin, ...oz1], [0.25, 0.68, 1.0, 0.90], mats.vp, 0.0003);
      gl.disable(gl.BLEND);
    }

    // Draw SmartTrack 3D guide lines
    if (this.smartTrackLines && this.smartTrackLines.length) {
      const stv = [];
      for (const [a, b] of this.smartTrackLines) stv.push(...a, ...b);
      this.drawLinesGL(stv, [0.22, 0.82, 0.98, 0.85], mats.vp, 0.0012);
    }

    // Draw interactive 3D Curve Preview during drawing
    this.renderCurveToolPreviewGL(vp, mats);

    // Draw highlighted Subobject Face / Edge in WebGL
    if (this.selectedSub) {
      const ent = this.ensure3dArray().find(e => e.id === this.selectedSub.entId);
      if (ent) {
        if (this.selectedSub.kind === 'face' && this.selectedSub.faceTriIndices) {
          const m = this.getMesh(ent);
          const pos = [], norm = [];
          for (const ti of this.selectedSub.faceTriIndices) {
            const tri = m.tris[ti];
            if (!tri) continue;
            const n = v3.norm(v3.cross(v3.sub(tri[1], tri[0]), v3.sub(tri[2], tri[0])));
            for (const p of tri) {
              pos.push(p[0] + n[0] * 0.005, p[1] + n[1] * 0.005, p[2] + n[2] * 0.005);
              norm.push(...n);
            }
          }
          if (pos.length) {
            const gl = this.gl;
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            gl.depthMask(false);
            this.drawTrisGL(new Float32Array(pos), new Float32Array(norm), [0.98, 0.72, 0.22, 0.58], mats.vp, this.getClipUniform(), false);
            gl.depthMask(true);
            gl.disable(gl.BLEND);
          }
        } else if (this.selectedSub.kind === 'edge' && this.selectedSub.edgePts) {
          this.drawLinesGL([...this.selectedSub.edgePts[0], ...this.selectedSub.edgePts[1]], [1.0, 0.88, 0.22, 1.0], mats.vp, 0.0015);
        }
      }
    }
  };

  R3.renderCurveToolPreviewGL = function (vp, mats) {
    const t = this.tool, d = this.cmdData, cur = this.cursor3d;
    const lv = [];
    const pushLoop = (pts, closed = false) => {
      for (let i = 0; i < pts.length - 1; i++) lv.push(...pts[i], ...pts[i + 1]);
      if (closed && pts.length >= 3) lv.push(...pts[pts.length - 1], ...pts[0]);
    };
    if (t === 'line3d' && d.p1) {
      pushLoop([d.p1, cur], false);
    } else if ((t === 'polyline3d' || t === 'interpcrv' || t === 'controlpt') && d.pts && d.pts.length) {
      const previewPts = d.pts.concat([cur]);
      if (t === 'interpcrv' && previewPts.length >= 3) pushLoop(evalInterpCrv3D(previewPts, false, 10), false);
      else if (t === 'controlpt' && previewPts.length >= 3) pushLoop(evalBSpline3D(previewPts, 3, false, 36), false);
      else pushLoop(previewPts, false);
    } else if (t === 'rect3d' && d.p1) {
      const cp = d.cplane || this.getActiveCPlane(vp.id);
      const a = this.worldToCPlane(d.p1, cp), b = this.worldToCPlane(cur, cp);
      const c1 = this.cplaneToWorld(a[0], a[1], 0, cp), c2 = this.cplaneToWorld(b[0], a[1], 0, cp);
      const c3 = this.cplaneToWorld(b[0], b[1], 0, cp), c4 = this.cplaneToWorld(a[0], b[1], 0, cp);
      pushLoop([c1, c2, c3, c4], true);
    } else if (t === 'circle3d' && d.center) {
      const cp = d.cplane || this.getActiveCPlane(vp.id);
      const r = Math.max(0.05, v3.dist(d.center, cur));
      const pts = [];
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2;
        pts.push([
          d.center[0] + cp.xAxis[0] * Math.cos(ang) * r + cp.yAxis[0] * Math.sin(ang) * r,
          d.center[1] + cp.xAxis[1] * Math.cos(ang) * r + cp.yAxis[1] * Math.sin(ang) * r,
          d.center[2] + cp.xAxis[2] * Math.cos(ang) * r + cp.yAxis[2] * Math.sin(ang) * r
        ]);
      }
      pushLoop(pts, true);
    } else if (t === 'arc3d' && d.p1) {
      if (d.p2) pushLoop(evalArc3Pts3D(d.p1, d.p2, cur, 28), false);
      else pushLoop([d.p1, cur], false);
    } else if (t === 'cplane_3pt' && d.p0) {
      pushLoop([d.p0, d.p1 || cur], false);
      if (d.p1) pushLoop([d.p0, cur], false);
    } else if (t === 'mirror3d' && d.p1) {
      pushLoop([d.p1, cur], false);
    } else if (t === 'revolve' && d.axisP1) {
      pushLoop([d.axisP1, cur], false);
    }
    if (lv.length) this.drawLinesGL(lv, [0.98, 0.65, 0.35, 1.0], mats.vp, 0.0012);
  };

  // Draw Control Points & Subobject Vertex/SmartTrack dots on HUD canvas
  const _origRenderViewportHUD = R3.renderViewportHUD.bind(R3);
  R3.renderViewportHUD = function (vp, mats) {
    _origRenderViewportHUD(vp, mats);
    const ctx = this.hud;
    ctx.save();
    ctx.beginPath(); ctx.rect(vp.x, vp.y, vp.w, vp.h); ctx.clip();

    // Draw SmartTrack pinned points
    for (const sp3 of (this.smartTrackPts || [])) {
      const p = this.projectToViewport(sp3, vp, mats.vp);
      if (p.w > 0) {
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // Draw Control Points & Control Polygon for curve3d with pointsOn or in 'control' mode
    for (const e of this.ensure3dArray()) {
      if (e.type !== 'curve3d' || !e.points || !e.points.length) continue;
      if (!e.pointsOn && !(this.subMode === 'control' && this.selected3dIds.has(e.id))) continue;
      // Control polygon dashed line
      if (e.points.length >= 2) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
        ctx.beginPath();
        e.points.forEach((pt, idx) => {
          const sp = this.projectToViewport(pt, vp, mats.vp);
          if (idx === 0) ctx.moveTo(sp.x, sp.y); else ctx.lineTo(sp.x, sp.y);
        });
        ctx.stroke(); ctx.setLineDash([]);
      }
      e.points.forEach((pt, idx) => {
        const sp = this.projectToViewport(pt, vp, mats.vp);
        if (sp.w <= 0) return;
        const isSelCP = this.selectedSub && this.selectedSub.kind === 'control' && this.selectedSub.entId === e.id && this.selectedSub.cpIndex === idx;
        ctx.fillStyle = isSelCP ? '#ef4444' : '#38bdf8';
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3;
        const sz = isSelCP ? 5.5 : 4;
        ctx.fillRect(sp.x - sz, sp.y - sz, sz * 2, sz * 2);
        ctx.strokeRect(sp.x - sz, sp.y - sz, sz * 2, sz * 2);
      });
    }

    // Highlight selected vertex
    if (this.selectedSub && this.selectedSub.kind === 'vertex' && this.selectedSub.center) {
      const sp = this.projectToViewport(this.selectedSub.center, vp, mats.vp);
      if (sp.w > 0) {
        ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // Show Gumball when subobject is selected even if selected3dIds was cleared
    if (this.showGumball && this.tool === 'select' && this.selectedSub && this.selected3dIds.size === 0 && this.selected2dIds.size === 0) {
      this.drawGumballHUD(ctx, this.selectedSub.center, vp, mats);
    }

    ctx.restore();
  };

  // ==================== EXTENDED TOOL PREVIEW, CLICK & COMMAND DISPATCH ====================
  const _origGetToolPreview = R3.getToolPreviewEntity.bind(R3);
  R3.getToolPreviewEntity = function () {
    const t = this.tool, d = this.cmdData;
    if (t === 'sphere' && this.cmdStage === 'r' && d.center) {
      const r = Math.max(0.08, v3.dist(d.center, this.cursor3d));
      return { type: 'sphere', x: d.center[0], y: d.center[1], z: d.center[2], radius: r, segsU: 16, segsV: 12 };
    }
    if (t === 'cone' && d.center) {
      if (this.cmdStage === 'r') return { type: 'cone', x: d.center[0], y: d.center[1], z: d.center[2], radius: Math.max(0.08, v3.dist(d.center, this.cursor3d)), h: 0.15 };
      if (this.cmdStage === 'h') return { type: 'cone', x: d.center[0], y: d.center[1], z: d.center[2], radius: d.radius, h: d.height || 2.4 };
    }
    if (t === 'torus' && d.center) {
      if (this.cmdStage === 'r') return { type: 'torus', x: d.center[0], y: d.center[1], z: d.center[2], majorR: Math.max(0.2, v3.dist(d.center, this.cursor3d)), minorR: 0.25 };
      if (this.cmdStage === 'r2') return { type: 'torus', x: d.center[0], y: d.center[1], z: d.center[2], majorR: d.majorR, minorR: Math.max(0.05, Math.abs(v3.dist(d.center, this.cursor3d) - d.majorR)) };
    }
    if (t === 'extrude' && this.cmdStage === 'extrude3d_h' && d.targetEnt) {
      const sp = d.targetEnt.type === 'surface' ? { pts: d.targetEnt.outerPts3d, closed: true } : sampleCurve3D(d.targetEnt, 32);
      if (sp) return { type: 'extrusion3d', points3d: sp.pts, holePts3d: d.targetEnt.holePts3d || [], closed: sp.closed, solid: this.cmdOpts.solid && sp.closed, bothSides: this.cmdOpts.bothSides, dir: d.dir || [0, 0, 1], h: d.height || 2.8 };
    }
    if (t === 'pillar' && this.cmdStage === 'idle') {
      return { type: 'box', x: this.cursor3d[0], y: this.cursor3d[1], z: this.cursor3d[2], w: 0.30, d: 0.30, h: this.cmdOpts.wallHeight || 2.80 };
    }
    return _origGetToolPreview();
  };

  const _origSetTool = R3.setTool.bind(R3);
  R3.setTool = function (t) {
    this.closeAllFlyouts();
    _origSetTool(t);
    this.selectedSub = null;
    const prompts = {
      line3d: 'LINE 3D: Primer punto (o escribe longitud + Espacio) ›',
      polyline3d: 'POLYLINE 3D: Clic vértices · C cerrar · Enter/Espacio terminar ›',
      rect3d: 'RECTANGLE (CPlane): Esquina 1 ›',
      circle3d: 'CIRCLE (CPlane): Centro ›',
      arc3d: 'ARC 3P: Punto inicial ›',
      interpcrv: 'INTERPCRV: Clic puntos de paso · Enter/Espacio terminar ›',
      controlpt: 'CURVE (B-Spline): Clic puntos de control · Enter/Espacio terminar ›',
      point3d: 'POINT 3D: Clic ubicación del punto ›',
      sphere: 'SPHERE: Clic centro ›',
      cone: 'CONE: Clic centro base ›',
      torus: 'TORUS: Clic centro ›',
      pipe: 'PIPE: Clic curva 2D/3D o escribe radio (m) + Enter ›',
      revolve: 'REVOLVE: Clic punto 1 del eje de revolución ›',
      sweep1: 'SWEEP1: Clic curva trayectoria (Rail) ›',
      boolint: 'INTERSECCIÓN BOOLEANA: Clic primer sólido (A) ›',
      split3d: 'SPLIT SÓLIDO: Clic sólido a dividir (A) ›',
      scale3d: 'SCALE 3D: Escribe factor (ej. 1.5) + Enter ›',
      mirror3d: 'MIRROR 3D: Clic punto 1 del eje de simetría ›',
      cplane_3pt: 'CPLANE 3 PUNTOS: Clic Origen ›',
      cplane_face: 'CPLANE A CARA: Clic sobre la cara de cualquier sólido 3D ›',
      wall3d: 'MURO DESDE CURVA: Selecciona curva o escribe espesor (ej. 0.15) ›',
      pillar: 'PILAR: Clic ubicación (0.30×0.30×2.80m) ›',
      opening3d: 'VANO: Clic muro sólido (A) y luego volumen de vano (B) ›'
    };
    if (prompts[t]) this.setPrompt(prompts[t]);

    // Immediate pre-selection workflows (Rhino UX!)
    if (t === 'extrude' && this.cmdStage === 'idle') {
      const sel3 = Array.from(this.selected3dIds).map(id => this.ensure3dArray().find(x => x.id === id)).filter(Boolean);
      const cand = sel3.find(e => e.type === 'curve3d' || e.type === 'surface');
      if (cand) {
        const pl = cand.cplane || (cand.type === 'curve3d' ? fitPlane3D(sampleCurve3D(cand, 32)?.pts || []) : null) || this.getActiveCPlane();
        this.cmdStage = 'extrude3d_h';
        this.cmdData = { targetEnt: cand, dir: (pl && pl.normal) || [0, 0, 1], height: 2.8 };
        this.setPrompt('EXTRUIR: Arrastra altura o escribe valor (ej. 2.80) + Espacio/Enter ›');
      }
    } else if (t === 'pipe') {
      const crvs = this.getSelectedCurves();
      if (crvs.length) {
        this.cmdStage = 'pipe_r';
        this.cmdData = { curveEnt: crvs[0].ent };
        this.setPrompt(`PIPE: Escribe radio en metros (Enter = ${this.cmdOpts.pipeRadius}m) ›`);
      }
    } else if (t === 'revolve') {
      const crvs = this.getSelectedCurves();
      if (crvs.length) {
        this.cmdStage = 'rev_a1';
        this.cmdData = { profEnt: crvs[0].ent };
        this.setPrompt('REVOLVE: Clic punto 1 del eje (o escribe Z + Enter para eje Z) ›');
      } else {
        this.setPrompt('REVOLVE: Clic curva de perfil primero ›');
      }
    } else if (t === 'sweep1') {
      const crvs = this.getSelectedCurves();
      if (crvs.length >= 2) {
        this.createSweep1(crvs[0].ent, crvs[1].ent, false);
        this.cancelTool();
        return;
      }
    } else if (t === 'wall3d') {
      const crvs = this.getSelectedCurves();
      if (crvs.length) {
        this.createWallFromCurve(crvs[0].ent);
        this.cancelTool();
        return;
      }
    }
    this.renderCmdOptsStrip();
    this.requestRender();
  };

  R3.finishActiveCurve = function (forceClose = false) {
    const t = this.tool, d = this.cmdData;
    if ((t === 'polyline3d' || t === 'interpcrv' || t === 'controlpt') && d.pts && d.pts.length >= 2) {
      const closed = Boolean(forceClose || (d.pts.length >= 4 && v3.dist(d.pts[0], d.pts[d.pts.length - 1]) < 0.05));
      const pts = closed && d.pts.length >= 4 && v3.dist(d.pts[0], d.pts[d.pts.length - 1]) < 0.05 ? d.pts.slice(0, -1) : d.pts.slice();
      const kind = t === 'polyline3d' ? 'polyline' : t;
      const deg = kind === 'controlpt' ? Math.min(3, pts.length - 1) : 1;
      this.commitSolid({
        type: 'curve3d',
        kind,
        name: kind === 'controlpt' ? 'Curva B-Spline' : (kind === 'interpcrv' ? 'InterpCrv' : 'Polilínea 3D'),
        layerId: this.state.activeLayerId || 'muros',
        points: pts,
        degree: deg,
        knots: kind === 'controlpt' ? buildClampedKnots(pts.length, deg).knots : undefined,
        closed,
        cplane: fitPlane3D(pts) || { ...this.getActiveCPlane() }
      });
      this.cancelTool();
      return true;
    }
    return false;
  };

  const _origHandleCanvasClick = R3.handleCanvasClick.bind(R3);
  R3.handleCanvasClick = function (sx, sy, vp, shiftKey) {
    this.activeViewport = vp.id;
    const pt = this.computeCursor3D(sx, sy, vp);
    const cp = this.getActiveCPlane(vp.id);
    const t = this.tool;

    // Subobject selection in select mode
    if (t === 'select' && this.subMode !== 'object') {
      const sub = this.pickSubobject(sx, sy, vp);
      this.selectedSub = sub;
      if (sub) {
        this.selected3dIds.clear(); this.selected2dIds.clear();
        this.selected3dIds.add(sub.entId);
        this.syncInspector();
        this.requestRender();
        return;
      }
    }

    // 3D Curve Drawing Tools
    if (t === 'point3d') {
      this.commitSolid({ type: 'curve3d', kind: 'point', name: 'Punto 3D', layerId: this.state.activeLayerId, points: [pt.slice()], closed: false, cplane: { ...cp } });
      this.cancelTool(); return;
    }
    if (t === 'line3d') {
      if (!this.cmdData.p1) {
        this.cmdStage = 'p2'; this.cmdData = { p1: pt.slice(), cplane: { ...cp } };
        this.setPrompt('LINE 3D: Segundo punto (o escribe distancia + Espacio) ›');
      } else {
        if (v3.dist(this.cmdData.p1, pt) > 1e-5) {
          this.commitSolid({ type: 'curve3d', kind: 'line', name: 'Línea 3D', layerId: this.state.activeLayerId, points: [this.cmdData.p1.slice(), pt.slice()], closed: false, cplane: this.cmdData.cplane });
        }
        this.cancelTool();
      }
      this.requestRender(); return;
    }
    if (t === 'polyline3d' || t === 'interpcrv' || t === 'controlpt') {
      if (!this.cmdData.pts) this.cmdData.pts = [];
      if (this.cmdData.pts.length >= 3 && v3.dist(this.cmdData.pts[0], pt) < 0.12) {
        this.finishActiveCurve(true); return;
      }
      this.cmdData.pts.push(pt.slice());
      this.setPrompt(`${t.toUpperCase()}: ${this.cmdData.pts.length} pt(s) · C cerrar · Enter/Espacio terminar ›`);
      this.renderCmdOptsStrip();
      this.requestRender(); return;
    }
    if (t === 'rect3d') {
      if (!this.cmdData.p1) {
        this.cmdStage = 'p2'; this.cmdData = { p1: pt.slice(), cplane: { ...cp } };
        this.setPrompt('RECTANGLE (CPlane): Esquina opuesta ›');
      } else {
        const cpl = this.cmdData.cplane || cp;
        const a = this.worldToCPlane(this.cmdData.p1, cpl), b = this.worldToCPlane(pt, cpl);
        if (Math.abs(b[0] - a[0]) > 1e-4 && Math.abs(b[1] - a[1]) > 1e-4) {
          const pts = [
            this.cplaneToWorld(a[0], a[1], 0, cpl),
            this.cplaneToWorld(b[0], a[1], 0, cpl),
            this.cplaneToWorld(b[0], b[1], 0, cpl),
            this.cplaneToWorld(a[0], b[1], 0, cpl)
          ];
          this.commitSolid({ type: 'curve3d', kind: 'rect', name: 'Rectángulo 3D', layerId: this.state.activeLayerId, points: pts, closed: true, cplane: cpl });
        }
        this.cancelTool();
      }
      this.requestRender(); return;
    }
    if (t === 'circle3d') {
      if (!this.cmdData.center) {
        this.cmdStage = 'r'; this.cmdData = { center: pt.slice(), cplane: { ...cp } };
        this.setPrompt('CIRCLE: Clic radio o escribe valor + Espacio/Enter ›');
      } else {
        const r = Math.max(0.05, v3.dist(this.cmdData.center, pt));
        this.commitSolid({ type: 'curve3d', kind: 'circle', name: `Círculo 3D (R=${r.toFixed(2)})`, layerId: this.state.activeLayerId, center: this.cmdData.center.slice(), radius: r, closed: true, cplane: this.cmdData.cplane });
        this.cancelTool();
      }
      this.requestRender(); return;
    }
    if (t === 'arc3d') {
      if (!this.cmdData.p1) {
        this.cmdData.p1 = pt.slice(); this.setPrompt('ARC 3P: Punto intermedio ›');
      } else if (!this.cmdData.p2) {
        this.cmdData.p2 = pt.slice(); this.setPrompt('ARC 3P: Punto final ›');
      } else {
        this.commitSolid({ type: 'curve3d', kind: 'arc', name: 'Arco 3D', layerId: this.state.activeLayerId, points: [this.cmdData.p1, this.cmdData.p2, pt.slice()], closed: false, cplane: fitPlane3D([this.cmdData.p1, this.cmdData.p2, pt]) || { ...cp } });
        this.cancelTool();
      }
      this.requestRender(); return;
    }

    // New Solid Primitives
    if (t === 'sphere') {
      if (!this.cmdData.center) {
        this.cmdStage = 'r'; this.cmdData = { center: pt.slice() };
        this.setPrompt('SPHERE: Clic radio o escribe valor + Espacio/Enter ›');
      } else {
        const r = Math.max(0.05, v3.dist(this.cmdData.center, pt));
        this.commitSolid({ type: 'sphere', name: `Esfera (R=${r.toFixed(2)})`, x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], radius: r, segsU: 24, segsV: 16 });
        this.cancelTool();
      }
      this.requestRender(); return;
    }
    if (t === 'cone') {
      if (!this.cmdData.center) {
        this.cmdStage = 'r'; this.cmdData = { center: pt.slice() };
        this.setPrompt('CONE: Clic radio base o escribe valor + Enter ›');
      } else if (this.cmdStage === 'r') {
        this.cmdData.radius = Math.max(0.05, v3.dist(this.cmdData.center, pt));
        this.cmdStage = 'h'; this.cmdData.height = 2.4;
        this.setPrompt('CONE: Clic o escribe altura + Enter ›');
      } else if (this.cmdStage === 'h') {
        this.commitSolid({ type: 'cone', name: 'Cono', x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], radius: this.cmdData.radius, topRadius: 0, h: this.cmdData.height || 2.4 });
        this.cancelTool();
      }
      this.requestRender(); return;
    }
    if (t === 'torus') {
      if (!this.cmdData.center) {
        this.cmdStage = 'r'; this.cmdData = { center: pt.slice() };
        this.setPrompt('TORUS: Clic radio mayor o escribe valor + Enter ›');
      } else if (this.cmdStage === 'r') {
        this.cmdData.majorR = Math.max(0.2, v3.dist(this.cmdData.center, pt));
        this.cmdStage = 'r2';
        this.setPrompt('TORUS: Clic radio del tubo o escribe valor + Enter ›');
      } else if (this.cmdStage === 'r2') {
        const mr = Math.max(0.05, Math.min(this.cmdData.majorR * 0.9, Math.abs(v3.dist(this.cmdData.center, pt) - this.cmdData.majorR)));
        this.commitSolid({ type: 'torus', name: 'Toroide', x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], majorR: this.cmdData.majorR, minorR: mr });
        this.cancelTool();
      }
      this.requestRender(); return;
    }

    // Extrude supporting 3D curves & PlanarSrf
    if (t === 'extrude') {
      if (this.cmdStage === 'idle') {
        const hit = this.pick3DObject(sx, sy, vp);
        if (hit && hit.kind === '3d' && (hit.ent.type === 'curve3d' || hit.ent.type === 'surface')) {
          const pl = hit.ent.cplane || (hit.ent.type === 'curve3d' ? fitPlane3D(sampleCurve3D(hit.ent, 32)?.pts || []) : null) || cp;
          this.cmdStage = 'extrude3d_h';
          this.cmdData = { targetEnt: hit.ent, dir: (pl && pl.normal) || [0, 0, 1], height: 2.8 };
          this.setPrompt('EXTRUIR: Clic o escribe distancia (ej. 2.80) + Espacio/Enter ›');
          this.renderCmdOptsStrip();
          this.requestRender(); return;
        }
      } else if (this.cmdStage === 'extrude3d_h' && this.cmdData.targetEnt) {
        this.extrudeCurveOrSurface(this.cmdData.targetEnt, this.cmdData.height || 2.8, { dir: this.cmdData.dir });
        this.cancelTool(); return;
      }
    }

    // Pipe / Sweep1 / Revolve / Wall / Pillar / Opening / CPlane / Booleans
    if (t === 'pipe' && this.cmdStage === 'idle') {
      const hit = this.pick3DObject(sx, sy, vp);
      if (hit && (hit.kind === '2d' || hit.ent.type === 'curve3d')) {
        this.cmdStage = 'pipe_r'; this.cmdData = { curveEnt: hit.ent };
        this.setPrompt(`PIPE: Escribe radio (Enter = ${this.cmdOpts.pipeRadius}m) ›`);
      }
      return;
    }
    if (t === 'sweep1') {
      const hit = this.pick3DObject(sx, sy, vp);
      if (hit && (hit.kind === '2d' || hit.ent.type === 'curve3d')) {
        if (!this.cmdData.rail) {
          this.cmdData.rail = hit.ent; this.setPrompt('SWEEP1: Clic curva de perfil ›');
        } else if (hit.ent.id !== this.cmdData.rail.id) {
          this.createSweep1(this.cmdData.rail, hit.ent, false); this.cancelTool();
        }
      }
      return;
    }
    if (t === 'revolve') {
      if (this.cmdStage === 'idle') {
        const hit = this.pick3DObject(sx, sy, vp);
        if (hit && (hit.kind === '2d' || hit.ent.type === 'curve3d')) {
          this.cmdStage = 'rev_a1'; this.cmdData = { profEnt: hit.ent };
          this.setPrompt('REVOLVE: Clic punto 1 del eje (o escribe Z + Enter) ›');
        }
      } else if (this.cmdStage === 'rev_a1') {
        this.cmdData.axisP1 = pt.slice(); this.cmdStage = 'rev_a2';
        this.setPrompt('REVOLVE: Clic punto 2 del eje ›');
      } else if (this.cmdStage === 'rev_a2') {
        const dir = v3.sub(pt, this.cmdData.axisP1);
        if (v3.len(dir) > 1e-4) {
          this.createRevolve(this.cmdData.profEnt, this.cmdData.axisP1, dir, this.cmdOpts.revolveAngle || 360);
        }
        this.cancelTool();
      }
      this.requestRender(); return;
    }
    if (t === 'cplane_3pt') {
      if (!this.cmdData.p0) { this.cmdData.p0 = pt.slice(); this.setPrompt('CPLANE 3P: Clic punto eje X ›'); }
      else if (!this.cmdData.p1) { this.cmdData.p1 = pt.slice(); this.setPrompt('CPLANE 3P: Clic punto lado +Y ›'); }
      else { this.setCPlaneFrom3Points(this.cmdData.p0, this.cmdData.p1, pt); this.cancelTool(); }
      this.requestRender(); return;
    }
    if (t === 'cplane_face') {
      const prevSub = this.subMode;
      this.subMode = 'face';
      const sub = this.pickSubobject(sx, sy, vp);
      this.subMode = prevSub;
      if (sub && sub.hitTri) {
        this.setCPlaneToFace(sub.hitTri, sub.hitPt);
        this.cancelTool();
      } else {
        this.bridge?.showToast('Toca la cara de un sólido 3D');
      }
      return;
    }
    if (t === 'boolint' || t === 'split3d' || t === 'opening3d') {
      const hit = this.pick3DObject(sx, sy, vp);
      if (!hit || hit.kind !== '3d' || hit.ent.type === 'curve3d') return;
      if (this.cmdStage === 'idle') {
        this.cmdStage = 'pick_b'; this.cmdData = { a: hit.ent };
        this.selected3dIds = new Set([hit.ent.id]);
        this.setPrompt(t === 'boolint' ? 'INTERSECCIÓN: Clic segundo sólido (B) ›' : (t === 'split3d' ? 'SPLIT: Clic sólido cortante (B) ›' : 'VANO: Clic volumen de abertura (B) ›'));
        this.requestRender();
      } else if (this.cmdStage === 'pick_b' && hit.ent.id !== this.cmdData.a.id) {
        if (t === 'split3d') this.splitSolidOp(this.cmdData.a, hit.ent);
        else this.runBooleanOp(this.cmdData.a, hit.ent, t === 'boolint' ? 'intersect' : 'subtract');
        this.cancelTool();
      }
      return;
    }
    if (t === 'mirror3d') {
      if (!this.selected3dIds.size) { this.bridge?.showToast('Selecciona primero un objeto 3D'); this.cancelTool(); return; }
      if (!this.cmdData.p1) { this.cmdData.p1 = pt.slice(); this.setPrompt('MIRROR 3D: Clic punto 2 del eje ›'); }
      else { this.mirrorSelected3D(this.cmdData.p1, pt); this.cancelTool(); }
      this.requestRender(); return;
    }
    if (t === 'wall3d') {
      const hit = this.pick3DObject(sx, sy, vp);
      if (hit && (hit.kind === '2d' || hit.ent.type === 'curve3d')) {
        this.createWallFromCurve(hit.ent);
        this.cancelTool();
      }
      return;
    }
    if (t === 'pillar') {
      this.commitSolid({ type: 'box', name: 'Pilar 30×30', layerId: this.state.activeLayerId || 'muros', x: pt[0], y: pt[1], z: pt[2], w: 0.30, d: 0.30, h: this.cmdOpts.wallHeight || 2.80 });
      this.cancelTool(); return;
    }

    _origHandleCanvasClick(sx, sy, vp, shiftKey);
  };

  // ==================== EXTENDED COMMAND LINE (40+ RHINO COMMANDS) ====================
  const _origExecCmd = R3.executeCommandText.bind(R3);
  R3.executeCommandText = function (raw) {
    const txt = (raw || '').trim();
    if (!txt) {
      if (this.finishActiveCurve(false)) return;
      if (this.tool === 'pipe' && this.cmdStage === 'pipe_r' && this.cmdData.curveEnt) {
        this.createPipe(this.cmdData.curveEnt, this.cmdOpts.pipeRadius);
        this.cancelTool(); return;
      }
      return;
    }
    const num = parseFloat(txt.replace(',', '.'));
    const isNum = !isNaN(num) && isFinite(num) && /^[-+]?\d*\.?\d+$/.test(txt.replace(',', '.'));
    const lower = txt.toLowerCase();

    // Numeric input for active Rhino tools
    if (isNum) {
      if (this.tool === 'line3d' && this.cmdData.p1) {
        const dir = v3.sub(this.cursor3d, this.cmdData.p1);
        const uDir = v3.len(dir) > 1e-5 ? v3.norm(dir) : (this.cmdData.cplane?.xAxis || [1, 0, 0]);
        const p2 = v3.add(this.cmdData.p1, v3.scale(uDir, num));
        this.commitSolid({ type: 'curve3d', kind: 'line', name: 'Línea 3D', layerId: this.state.activeLayerId, points: [this.cmdData.p1.slice(), p2], closed: false, cplane: this.cmdData.cplane });
        this.cancelTool(); return;
      }
      if (this.tool === 'circle3d' && this.cmdStage === 'r' && this.cmdData.center) {
        this.commitSolid({ type: 'curve3d', kind: 'circle', name: `Círculo 3D (R=${Math.abs(num).toFixed(2)})`, layerId: this.state.activeLayerId, center: this.cmdData.center.slice(), radius: Math.max(0.02, Math.abs(num)), closed: true, cplane: this.cmdData.cplane });
        this.cancelTool(); return;
      }
      if (this.tool === 'sphere' && this.cmdStage === 'r' && this.cmdData.center) {
        this.commitSolid({ type: 'sphere', name: `Esfera (R=${Math.abs(num).toFixed(2)})`, x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], radius: Math.max(0.05, Math.abs(num)) });
        this.cancelTool(); return;
      }
      if (this.tool === 'cone' && this.cmdStage === 'r') {
        this.cmdData.radius = Math.max(0.05, Math.abs(num)); this.cmdStage = 'h'; this.cmdData.height = 2.4;
        this.setPrompt('CONE: Altura (o Enter = 2.4m) ›'); this.requestRender(); return;
      }
      if (this.tool === 'cone' && this.cmdStage === 'h') {
        this.commitSolid({ type: 'cone', name: 'Cono', x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], radius: this.cmdData.radius, topRadius: 0, h: num });
        this.cancelTool(); return;
      }
      if (this.tool === 'torus' && this.cmdStage === 'r') {
        this.cmdData.majorR = Math.max(0.15, Math.abs(num)); this.cmdStage = 'r2';
        this.setPrompt('TORUS: Radio del tubo (m) ›'); this.requestRender(); return;
      }
      if (this.tool === 'torus' && this.cmdStage === 'r2') {
        this.commitSolid({ type: 'torus', name: 'Toroide', x: this.cmdData.center[0], y: this.cmdData.center[1], z: this.cmdData.center[2], majorR: this.cmdData.majorR, minorR: Math.max(0.05, Math.abs(num)) });
        this.cancelTool(); return;
      }
      if (this.tool === 'extrude' && this.cmdStage === 'extrude3d_h' && this.cmdData.targetEnt) {
        this.extrudeCurveOrSurface(this.cmdData.targetEnt, num, { dir: this.cmdData.dir });
        this.cancelTool(); return;
      }
      if (this.tool === 'pipe' && this.cmdStage === 'pipe_r' && this.cmdData.curveEnt) {
        this.cmdOpts.pipeRadius = Math.max(0.02, Math.abs(num));
        this.createPipe(this.cmdData.curveEnt, this.cmdOpts.pipeRadius);
        this.cancelTool(); return;
      }
      if (this.tool === 'scale3d' && this.selected3dIds.size) {
        this.bridge.pushUndo();
        for (const id of this.selected3dIds) {
          const s = this.ensure3dArray().find(x => x.id === id);
          if (!s || this.isLayerLocked(s.layerId)) continue;
          const init = JSON.parse(JSON.stringify(s));
          this.scaleSolidAxis(s, init, 'scaleX', num);
          this.scaleSolidAxis(s, init, 'scaleY', num);
          this.scaleSolidAxis(s, init, 'scaleZ', num);
        }
        this.invalidateCache(); this.bridge.autoSave(); this.syncInspector(); this.cancelTool(); return;
      }
    }

    // Contextual sub-options while drawing
    if (lower === 'c' && (this.tool === 'polyline3d' || this.tool === 'interpcrv' || this.tool === 'controlpt') && this.cmdData.pts?.length >= 3) {
      this.finishActiveCurve(true); return;
    }
    if (lower === 'z' && this.tool === 'revolve' && this.cmdStage === 'rev_a1' && this.cmdData.profEnt) {
      this.createRevolve(this.cmdData.profEnt, [0, 0, 0], [0, 0, 1], this.cmdOpts.revolveAngle || 360);
      this.cancelTool(); return;
    }

    // Rhino & Architecture command dispatch
    if (lower === 'line' || lower === 'linea') this.setTool('line3d');
    else if (lower === 'polyline' || lower === 'pline' || lower === 'polilinea') this.setTool('polyline3d');
    else if (lower === 'rect' || lower === 'rectangle' || lower === 'rectangulo') this.setTool('rect3d');
    else if (lower === 'circle' || lower === 'circulo') this.setTool('circle3d');
    else if (lower === 'arc' || lower === 'arco') this.setTool('arc3d');
    else if (lower === 'interpcrv' || lower === 'spline') this.setTool('interpcrv');
    else if (lower === 'curve' || lower === 'controlpt' || lower === 'bspline') this.setTool('controlpt');
    else if (lower === 'point' || lower === 'punto') this.setTool('point3d');
    else if (lower === 'join' || lower === 'unircurvas') this.joinSelectedCurves3D();
    else if (lower === 'explode' || lower === 'explotar') this.explodeSelectedCurve3D();
    else if (lower === 'offsetcrv' || lower === 'offset') this.offsetSelectedCurve3D();
    else if (lower === 'rebuild') this.rebuildSelectedCurve3D(8);
    else if (lower === 'pointson' || lower === 'pton') { this.setSubMode('control'); }
    else if (lower === 'pointsoff' || lower === 'ptoff') {
      this.ensure3dArray().forEach(e => { if (e.type === 'curve3d') e.pointsOn = false; });
      this.setSubMode('object');
    }
    else if (lower === 'planarsrf' || lower === 'planar') this.createPlanarSrf();
    else if (lower === 'extrudesrf') this.setTool('extrude');
    else if (lower === 'offsetsrf') {
      const s = Array.from(this.selected3dIds).map(id => this.ensure3dArray().find(x => x.id === id)).find(Boolean);
      this.createOffsetSrf(s, 0.15);
    }
    else if (lower === 'cap') this.capSelected();
    else if (lower === 'pipe' || lower === 'tubo') this.setTool('pipe');
    else if (lower === 'loft') this.createLoft();
    else if (lower === 'sweep1' || lower === 'sweep') this.setTool('sweep1');
    else if (lower === 'revolve' || lower === 'revolucion') this.setTool('revolve');
    else if (lower === 'sphere' || lower === 'esfera') this.setTool('sphere');
    else if (lower === 'cone' || lower === 'cono') this.setTool('cone');
    else if (lower === 'torus' || lower === 'toroide') this.setTool('torus');
    else if (lower === 'boolint' || lower === 'booleanintersection') this.setTool('boolint');
    else if (lower === 'split') this.setTool('split3d');
    else if (lower === 'scale' || lower === 'escalar') this.setTool('scale3d');
    else if (lower === 'mirror' || lower === 'espejo') this.setTool('mirror3d');
    else if (lower === 'wall' || lower === 'muro') this.setTool('wall3d');
    else if (lower === 'pillar' || lower === 'pilar' || lower === 'column') this.setTool('pillar');
    else if (lower === 'opening' || lower === 'vano') this.setTool('opening3d');
    else if (lower === 'cplane' || lower === 'cplane3p') this.setTool('cplane_3pt');
    else if (lower === 'cplaneface' || lower === 'cplanecara') this.setTool('cplane_face');
    else if (lower === 'cplanetop' || lower === 'cplaneworld') this.setCPlanePreset('top');
    else if (lower === 'cplanefront') this.setCPlanePreset('front');
    else if (lower === 'cplaneright') this.setCPlanePreset('right');
    else if (lower === 'subface' || lower === 'cara') this.setSubMode('face');
    else if (lower === 'subedge' || lower === 'arista') this.setSubMode('edge');
    else if (lower === 'subvert' || lower === 'vertice') this.setSubMode('vertex');
    else if (lower === 'subobj' || lower === 'objeto') this.setSubMode('object');
    else if (lower === 'zs' || lower === 'zoomselected') this.zoomSelected();
    else if (lower === 'rhinotests') {
      const r = window.runRhino3DTests();
      this.bridge?.showToast(`RHINO 3D TESTS: ${r.passed}/${r.total}`);
    }
    else _origExecCmd(raw);
  };

  R3.zoomSelected = function () {
    const center = this.getGumballCenter();
    if (!center) return this.zoomExtents();
    const cam = this.cameras[this.activeViewport];
    cam.target = center.slice();
    if (cam.type === 'persp') cam.dist = 8; else cam.size = 6;
    this.requestRender();
  };

  // ==================== EXTENDED GUMBALL DRAG FOR SUBOBJECTS, PLANAR MOVES & CURVE EXTRUDE ====================
  R3._wireRhinoGumballAndEvents = function () {
    const hud = this.hudCanvas;
    if (!hud || hud._rhinoExtended) return;
    hud._rhinoExtended = true;

    // Intercept pointerdown for planar Gumball / subobject drag
    hud.addEventListener('pointerdown', (e) => {
      if (!this.active || e.button !== 0) return;
      const vp = this.getViewportAt(e.clientX, e.clientY);
      const gb = this.hitTestGumball(e.clientX, e.clientY, vp);
      if (gb && (this.selectedSub || gb.startsWith('plane') || this.gumballAlign === 'cplane')) {
        e.stopImmediatePropagation();
        this.closeAllPopovers();
        hud.setPointerCapture(e.pointerId);
        this.activeViewport = vp.id;
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
        const center = this.getGumballCenter();
        const ax = this.getGumballAxes();
        const ray = this.screenToRay(e.clientX, e.clientY, vp);
        const dir = (gb === 'x' || gb === 'scaleX') ? ax.x : ((gb === 'y' || gb === 'scaleY') ? ax.y : ax.z);
        const planeN = gb === 'planeXY' ? ax.z : (gb === 'planeXZ' ? ax.y : ax.x);
        const startPlanePt = gb.startsWith('plane') ? (G.rayPlanePointNormal(ray.ro, ray.rd, center, planeN) || center) : null;
        const t0 = G.closestParamOnAxis(ray.ro, ray.rd, center, dir);
        if (this.selectedSub) {
          this.selectedSub._initCenter = this.selectedSub.center.slice();
          delete this.selectedSub._initTris;
        }
        this.dragMode = 'rhino_gumball';
        this.gumballDrag = {
          axis: gb, vp, startX: e.clientX, startY: e.clientY,
          moved: false, altCopy: e.altKey,
          center: center.slice(), axisDir: dir, planeN, startPlanePt, t0: t0 ?? 0,
          subInitEnt: null, solids: null
        };
      }
    }, true);

    hud.addEventListener('pointermove', (e) => {
      if (!this.active) return;
      // Handle Rhino extended Gumball drag (subobjects, planar squares, CPlane-aligned axes)
      if (this.dragMode === 'rhino_gumball' && this.gumballDrag) {
        e.stopImmediatePropagation();
        const gd = this.gumballDrag;
        const dxPx = e.clientX - gd.startX, dyPx = e.clientY - gd.startY;
        if (!gd.moved) {
          if (Math.hypot(dxPx, dyPx) < 5) return;
          gd.moved = true;
          this.bridge.pushUndo();
          if (this.selectedSub) {
            const subEnt = this.ensure3dArray().find(x => x.id === this.selectedSub.entId);
            gd.subInitEnt = subEnt ? JSON.parse(JSON.stringify(subEnt)) : null;
          } else {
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
            if (gd.axis === 'extrude') {
              const sel3 = Array.from(this.selected3dIds).map(id => this.ensure3dArray().find(x => x.id === id)).filter(Boolean);
              const crvOrSrf = sel3.find(x => x.type === 'curve3d' || x.type === 'surface');
              if (crvOrSrf) {
                this.extrudeCurveOrSurface(crvOrSrf, 0.2, { skipUndo: true });
              }
            }
            gd.solids = Array.from(this.selected3dIds)
              .map(id => { const s = this.ensure3dArray().find(x => x.id === id); return (s && !this.isLayerLocked(s.layerId)) ? { ref: s, init: JSON.parse(JSON.stringify(s)) } : null; })
              .filter(Boolean);
          }
        }

        const ray = this.screenToRay(e.clientX, e.clientY, gd.vp);
        let deltaVec = [0, 0, 0], tagTxt = '';
        if (gd.axis.startsWith('plane')) {
          const curP = G.rayPlanePointNormal(ray.ro, ray.rd, gd.center, gd.planeN) || gd.startPlanePt;
          const rawV = v3.sub(curP, gd.startPlanePt);
          deltaVec = rawV.map(v => Math.round(v * 20) / 20);
          tagTxt = `Δ(${deltaVec[0].toFixed(2)}, ${deltaVec[1].toFixed(2)}, ${deltaVec[2].toFixed(2)}) m`;
        } else if (gd.axis === 'rotZ') {
          const deg = Math.round((dxPx * 0.5) / 5) * 5;
          for (const item of (gd.solids || [])) {
            Object.assign(item.ref, JSON.parse(JSON.stringify(item.init)));
            item.ref.rotZ = (item.init.rotZ || 0) + deg;
          }
          tagTxt = `∠ ${deg >= 0 ? '+' : ''}${deg}°`;
        } else {
          const t1 = G.closestParamOnAxis(ray.ro, ray.rd, gd.center, gd.axisDir);
          const d = Math.round(((t1 !== null ? t1 - gd.t0 : 0)) * 20) / 20;
          deltaVec = v3.scale(gd.axisDir, d);
          tagTxt = `${gd.axis === 'extrude' ? 'H' : 'Δ' + gd.axis.toUpperCase()}: ${d >= 0 ? '+' : ''}${d.toFixed(2)} m${gd.altCopy ? ' (Copia)' : ''}`;
        }

        if (this.selectedSub) {
          this.translateSubobject(this.selectedSub, deltaVec, gd.subInitEnt);
        } else if (gd.axis !== 'rotZ') {
          for (const item of (gd.solids || [])) {
            Object.assign(item.ref, JSON.parse(JSON.stringify(item.init)));
            if (gd.axis === 'extrude' && item.ref.h !== undefined) {
              const d = v3.dot(deltaVec, gd.axisDir);
              item.ref.h = Math.max(0.1, (item.init.h || 1) + d);
              this.syncSolidParamsTo2D(item.ref);
            } else if (gd.axis.startsWith('scale')) {
              const d = v3.dot(deltaVec, gd.axisDir);
              const factor = Math.max(0.1, Math.round((1 + d / 2.5) * 20) / 20);
              this.scaleSolidAxis(item.ref, item.init, gd.axis, factor);
              tagTxt = `Escala ×${factor.toFixed(2)}`;
            } else {
              this.translateSolid(item.ref, deltaVec[0], deltaVec[1], deltaVec[2], false);
            }
          }
        }
        this.liveHudTag = { x: e.clientX, y: e.clientY, text: tagTxt };
        this.invalidateCache(); this.syncInspector(); this.requestRender();
        return;
      }

      // Live vertical height drag for cone / extrude3d_h
      if ((this.tool === 'cone' && this.cmdStage === 'h') || (this.tool === 'extrude' && this.cmdStage === 'extrude3d_h')) {
        const vp = this.getViewportAt(e.clientX, e.clientY);
        const { ro, rd } = this.screenToRay(e.clientX, e.clientY, vp);
        const dir = this.cmdData.dir || [0, 0, 1];
        const refP = this.cmdData.center || (this.cmdData.targetEnt?.points?.[0]) || (this.cmdData.targetEnt?.outerPts3d?.[0]) || [0, 0, 0];
        const tH = G.closestParamOnAxis(ro, rd, refP, dir);
        if (tH !== null && Math.abs(tH) > 0.05) {
          this.cmdData.height = Math.round(tH * 20) / 20;
          this.setPrompt(`ALTURA: ${this.cmdData.height.toFixed(2)} m (Clic o escribe valor + Espacio/Enter) ›`);
          this.liveHudTag = { x: e.clientX, y: e.clientY, text: `H: ${this.cmdData.height.toFixed(2)} m` };
          this.requestRender();
        }
      }
    }, true);

    const endRhinoDrag = (e) => {
      if (!this.active || this.dragMode !== 'rhino_gumball') return;
      e.stopImmediatePropagation();
      this.pointers.delete(e.pointerId);
      if (this.gumballDrag && !this.gumballDrag.moved) {
        this.openGumballNumericPopup(this.gumballDrag.axis, this.gumballDrag.startX, this.gumballDrag.startY);
      } else {
        this.bridge.autoSave();
      }
      this.liveHudTag = null;
      this.dragMode = null; this.gumballDrag = null;
      this.requestRender();
    };
    hud.addEventListener('pointerup', endRhinoDrag, true);
    hud.addEventListener('pointercancel', endRhinoDrag, true);

    // Double-click finishes active polyline / interpcrv / controlpt
    hud.addEventListener('dblclick', (e) => {
      if (!this.active) return;
      if (this.finishActiveCurve(false)) e.stopImmediatePropagation();
    }, true);

    // Space = Enter inside #r3d-cmd-input (Rhino workflow!) & finish active curve with Space/Enter
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.target && e.target.id === 'r3d-cmd-input') {
        if (e.key === ' ' && !e.target.value.includes(' ')) {
          e.preventDefault(); e.stopImmediatePropagation();
          this.executeCommandText(e.target.value);
          e.target.value = ''; e.target.blur();
          return;
        }
      }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.key === 'Enter' || e.key === ' ') && (this.tool === 'polyline3d' || this.tool === 'interpcrv' || this.tool === 'controlpt')) {
        e.preventDefault(); e.stopImmediatePropagation();
        this.finishActiveCurve(false);
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && this.cmdStage === 'extrude3d_h' && this.cmdData.targetEnt) {
        e.preventDefault(); e.stopImmediatePropagation();
        this.extrudeCurveOrSurface(this.cmdData.targetEnt, this.cmdData.height || 2.8, { dir: this.cmdData.dir });
        this.cancelTool();
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && this.tool === 'pipe' && this.cmdStage === 'pipe_r' && this.cmdData.curveEnt) {
        e.preventDefault(); e.stopImmediatePropagation();
        this.createPipe(this.cmdData.curveEnt, this.cmdOpts.pipeRadius);
        this.cancelTool();
        return;
      }
    }, true);
  };

  // ==================== COMPACT CASCADING RHINO-STYLE FLYOUT PALETTE (ZERO UI REDESIGN) ====================
  const FLYOUT_GROUPS = [
    {
      id: 'select', label: 'Selec', defaultTool: 'select',
      icon: '<path d="M5 3l14 9-6 2-3 7-5-18z"/>',
      items: [
        { act: 'sub:object', label: 'Objeto', sub: 'Selección completa' },
        { act: 'sub:face', label: 'Cara (Face)', sub: 'Editar cara con Gumball' },
        { act: 'sub:edge', label: 'Arista (Edge)', sub: 'Mover arista' },
        { act: 'sub:vertex', label: 'Vértice', sub: 'Mover vértice' },
        { act: 'sub:control', label: 'Puntos Control', sub: 'PointsOn en curvas' },
        { act: 'cmd:pointsoff', label: 'PointsOff', sub: 'Ocultar puntos control' }
      ]
    },
    {
      id: 'curves', label: 'Curvas', defaultTool: 'line3d',
      icon: '<path d="M4 18C8 6 16 18 20 6"/><circle cx="4" cy="18" r="1.5" fill="currentColor"/><circle cx="20" cy="6" r="1.5" fill="currentColor"/>',
      items: [
        { act: 'tool:line3d', label: 'Line 3D', sub: 'Línea en CPlane' },
        { act: 'tool:polyline3d', label: 'Polyline 3D', sub: 'Polilínea 2D/3D' },
        { act: 'tool:rect3d', label: 'Rectangle', sub: 'Rectángulo en CPlane' },
        { act: 'tool:circle3d', label: 'Circle', sub: 'Círculo en CPlane' },
        { act: 'tool:arc3d', label: 'Arc 3P', sub: 'Arco 3 puntos 3D' },
        { act: 'tool:interpcrv', label: 'InterpCrv', sub: 'Curva por puntos' },
        { act: 'tool:controlpt', label: 'ControlPt Crv', sub: 'B-Spline puntos control' },
        { act: 'tool:point3d', label: 'Point 3D', sub: 'Punto de referencia' },
        { act: 'cmd:join', label: 'Join', sub: 'Unir curvas 3D' },
        { act: 'cmd:explode', label: 'Explode', sub: 'Separar segmentos' },
        { act: 'cmd:offsetcrv', label: 'OffsetCrv', sub: 'Desfase planar' },
        { act: 'cmd:rebuild', label: 'Rebuild', sub: 'Reconstruir B-Spline' }
      ]
    },
    {
      id: 'surfaces', label: 'Superf', defaultTool: 'extrude',
      icon: '<path d="M3 16c4-6 14-6 18 0"/><path d="M3 9c4-6 14-6 18 0"/><path d="M3 9v7M21 9v7"/>',
      items: [
        { act: 'cmd:planarsrf', label: 'PlanarSrf', sub: 'Superficie desde curva(s)' },
        { act: 'tool:extrude', label: 'ExtrudeCrv', sub: 'Extruir curva / superficie' },
        { act: 'cmd:loft', label: 'Loft', sub: 'Superficie entre perfiles' },
        { act: 'tool:sweep1', label: 'Sweep1', sub: 'Barrido por trayectoria' },
        { act: 'tool:revolve', label: 'Revolve', sub: 'Superficie de revolución' },
        { act: 'cmd:offsetsrf', label: 'OffsetSrf', sub: 'Dar espesor a superficie' },
        { act: 'cmd:cap', label: 'Cap', sub: 'Cerrar tapas planas' }
      ]
    },
    {
      id: 'solids', label: 'Sólidos', defaultTool: 'box',
      icon: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
      items: [
        { act: 'tool:box', label: 'Box (Caja)', sub: 'Paralelepípedo exacto' },
        { act: 'tool:cylinder', label: 'Cylinder', sub: 'Cilindro / Pilar' },
        { act: 'tool:sphere', label: 'Sphere', sub: 'Esfera paramétrica' },
        { act: 'tool:cone', label: 'Cone', sub: 'Cono / Tronco' },
        { act: 'tool:torus', label: 'Torus', sub: 'Toroide 3D' },
        { act: 'tool:pipe', label: 'Pipe (Tubo)', sub: 'Tubo sobre curva 3D' },
        { act: 'tool:slab', label: 'Slab (Losa)', sub: 'Polígono extruido' }
      ]
    },
    {
      id: 'booleans', label: 'Bool', defaultTool: 'booldiff',
      icon: '<rect x="3" y="3" width="11" height="11" rx="1"/><rect x="10" y="10" width="11" height="11" rx="1" stroke-dasharray="3 2"/>',
      items: [
        { act: 'tool:boolunion', label: 'BooleanUnion', sub: 'Unir sólidos (A + B)' },
        { act: 'tool:booldiff', label: 'BooleanDiff', sub: 'Restar sólido (A − B)' },
        { act: 'tool:boolint', label: 'BooleanIntersect', sub: 'Intersección (A ∩ B)' },
        { act: 'tool:split3d', label: 'Split Solid', sub: 'Dividir A con B' }
      ]
    },
    {
      id: 'transform', label: 'Transf', defaultTool: 'move',
      icon: '<path d="M12 2v20M2 12h20M12 2l-3 3m3-3l3 3M22 12l-3-3m3 3l-3 3"/>',
      items: [
        { act: 'tool:move', label: 'Move 3D', sub: 'Desplazar con OSNAP' },
        { act: 'tool:copy', label: 'Copy 3D', sub: 'Copiar (o Alt+Gumball)' },
        { act: 'tool:rotate', label: 'Rotate Z', sub: 'Rotar ángulo exacto' },
        { act: 'tool:scale3d', label: 'Scale 3D', sub: 'Escalar factor exacto' },
        { act: 'tool:mirror3d', label: 'Mirror 3D', sub: 'Simetría en CPlane' },
        { act: 'gb:toggle_align', label: 'Gumball: CPlane/World', sub: 'Alternar orientación' }
      ]
    },
    {
      id: 'arch', label: 'Arq', defaultTool: 'wall3d',
      icon: '<path d="M3 20V8l9-5 9 5v12"/><path d="M9 20v-7h6v7"/>',
      items: [
        { act: 'tool:wall3d', label: 'Muro desde curva', sub: 'Espesor + Altura' },
        { act: 'tool:slab', label: 'Losa', sub: 'Contorno a espesor' },
        { act: 'tool:pillar', label: 'Pilar 30×30', sub: 'Columna estructural' },
        { act: 'tool:opening3d', label: 'Vano (Abertura)', sub: 'Calar puerta/ventana' }
      ]
    },
    {
      id: 'cplane', label: 'CPlane', defaultTool: 'cplane_face',
      icon: '<polygon points="12,3 21,8 12,13 3,8"/><path d="M12 13v8M7 10.5l10-5"/>',
      items: [
        { act: 'cp:top', label: 'World Top (XY)', sub: 'Restaurar planta' },
        { act: 'cp:front', label: 'World Front (XZ)', sub: 'Alzado frontal' },
        { act: 'cp:right', label: 'World Right (YZ)', sub: 'Alzado lateral' },
        { act: 'tool:cplane_3pt', label: 'CPlane 3 Puntos', sub: 'Origen + X + Y' },
        { act: 'tool:cplane_face', label: 'Alinear a Cara', sub: 'Dibujar sobre muro/cara' },
        { act: 'cp:object', label: 'Alinear a Objeto', sub: 'Desde selección actual' }
      ]
    }
  ];

  R3.closeAllFlyouts = function () {
    document.getElementById('r3d-flyout')?.classList.remove('open');
  };

  R3.openFlyoutForGroup = function (grp, btnEl) {
    const fly = document.getElementById('r3d-flyout');
    if (!fly || !grp || !btnEl) return;
    if (fly.classList.contains('open') && fly.dataset.grp === grp.id) {
      fly.classList.remove('open');
      return;
    }
    fly.dataset.grp = grp.id;
    fly.innerHTML = `
      <div class="r3d-fly-hdr"><span>${grp.label}</span><button type="button" id="r3d-fly-close">✕</button></div>
      <div class="r3d-fly-grid">
        ${grp.items.map(it => `
          <button type="button" class="r3d-fly-item" data-fly-act="${it.act}">
            <span class="r3d-fly-name">${it.label}</span>
            <span class="r3d-fly-sub">${it.sub}</span>
          </button>
        `).join('')}
      </div>
    `;
    const r = btnEl.getBoundingClientRect();
    fly.classList.add('open');
    const fh = fly.offsetHeight || 220;
    fly.style.left = (r.right + 8) + 'px';
    fly.style.top = Math.max(58, Math.min(window.innerHeight - fh - 96, r.top)) + 'px';

    fly.querySelector('#r3d-fly-close')?.addEventListener('click', () => fly.classList.remove('open'));
    fly.querySelectorAll('[data-fly-act]').forEach(b => {
      b.addEventListener('click', () => {
        const [kind, val] = b.dataset.flyAct.split(':');
        fly.classList.remove('open');
        if (kind === 'tool') this.setTool(val);
        else if (kind === 'cmd') this.executeCommandText(val);
        else if (kind === 'sub') { this.setTool('select'); this.setSubMode(val); }
        else if (kind === 'cp') {
          if (val === 'object') {
            const s = Array.from(this.selected3dIds).map(id => this.ensure3dArray().find(x => x.id === id)).find(Boolean);
            if (s) this.setCPlaneToObject(s); else this.bridge?.showToast('Selecciona un objeto 3D primero');
          } else this.setCPlanePreset(val);
        } else if (kind === 'gb' && val === 'toggle_align') {
          this.gumballAlign = this.gumballAlign === 'cplane' ? 'world' : 'cplane';
          this.requestRender();
          this.bridge?.showToast(`Gumball alineado a: ${this.gumballAlign === 'cplane' ? 'CPlane' : 'World'}`);
        }
      });
    });
  };

  R3.updateSubModeUI = function () {
    const pill = document.getElementById('r3d-submode-pill');
    if (pill) {
      const lbls = { object: 'OBJ', face: 'CARA', edge: 'ARISTA', vertex: 'VÉRT', control: 'CTRL' };
      pill.textContent = lbls[this.subMode] || 'OBJ';
      pill.classList.toggle('active', this.subMode !== 'object');
    }
  };

  R3.renderCmdOptsStrip = function () {
    const strip = document.getElementById('r3d-cmd-opts');
    if (!strip) return;
    let html = '';
    if (this.tool === 'extrude') {
      html = `
        <button type="button" class="r3d-opt-chip ${this.cmdOpts.solid ? 'active' : ''}" data-ropt="solid">Solid: ${this.cmdOpts.solid ? 'Sí' : 'No'}</button>
        <button type="button" class="r3d-opt-chip ${this.cmdOpts.bothSides ? 'active' : ''}" data-ropt="bothSides">AmbosLados: ${this.cmdOpts.bothSides ? 'Sí' : 'No'}</button>
        <button type="button" class="r3d-opt-chip" data-ropt="ext28">H = 2.80m</button>
      `;
    } else if ((this.tool === 'polyline3d' || this.tool === 'interpcrv' || this.tool === 'controlpt') && this.cmdData.pts?.length >= 2) {
      html = `
        <button type="button" class="r3d-opt-chip active" data-ropt="finishCrv">✓ Terminar</button>
        ${this.cmdData.pts.length >= 3 ? `<button type="button" class="r3d-opt-chip" data-ropt="closeCrv">⬡ Cerrar</button>` : ''}
      `;
    } else if (this.tool === 'cplane_3pt' || this.tool === 'cplane_face') {
      html = `
        <button type="button" class="r3d-opt-chip" data-ropt="cpTop">World Top</button>
        <button type="button" class="r3d-opt-chip" data-ropt="cpFront">Front</button>
        <button type="button" class="r3d-opt-chip" data-ropt="cpRight">Right</button>
      `;
    }
    strip.innerHTML = html;
    strip.style.display = html ? 'inline-flex' : 'none';
    strip.querySelectorAll('[data-ropt]').forEach(b => {
      b.addEventListener('click', () => {
        const k = b.dataset.ropt;
        if (k === 'solid') { this.cmdOpts.solid = !this.cmdOpts.solid; this.renderCmdOptsStrip(); this.requestRender(); }
        else if (k === 'bothSides') { this.cmdOpts.bothSides = !this.cmdOpts.bothSides; this.renderCmdOptsStrip(); this.requestRender(); }
        else if (k === 'ext28') this.executeCommandText('2.80');
        else if (k === 'finishCrv') this.finishActiveCurve(false);
        else if (k === 'closeCrv') this.finishActiveCurve(true);
        else if (k === 'cpTop') { this.setCPlanePreset('top'); this.cancelTool(); }
        else if (k === 'cpFront') { this.setCPlanePreset('front'); this.cancelTool(); }
        else if (k === 'cpRight') { this.setCPlanePreset('right'); this.cancelTool(); }
      });
    });
  };

  R3._upgradeRhinoDOM = function () {
    if (!this.rootEl || this.rootEl._rhinoDomUpgraded) return;
    this.rootEl._rhinoDomUpgraded = true;

    // Add sleek flyout & options CSS in SOBRECOTA's exact palette
    if (!document.getElementById('sobrecota-rhino-styles')) {
      const st = document.createElement('style');
      st.id = 'sobrecota-rhino-styles';
      st.textContent = `
        .r3d-tool { position: relative; }
        .r3d-tool .r3d-tri {
          position: absolute; right: 4px; bottom: 3px;
          width: 0; height: 0;
          border-left: 5px solid transparent;
          border-bottom: 5px solid rgba(203, 213, 225, 0.55);
          pointer-events: none;
        }
        .r3d-tool.active .r3d-tri { border-bottom-color: #ffe4d6; }
        #r3d-flyout {
          position: fixed; z-index: 376; display: none; flex-direction: column; gap: 6px;
          width: 248px; max-height: calc(100vh - 160px); overflow-y: auto;
          background: rgba(24, 26, 32, 0.96); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.13); border-radius: 13px; padding: 8px;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.58); color: #f1f5f9;
        }
        #r3d-flyout.open { display: flex; animation: applePopIn 0.14s cubic-bezier(0.22, 1.35, 0.36, 1); }
        .r3d-fly-hdr {
          display: flex; align-items: center; justify-content: space-between;
          font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
          color: #c47b5e; padding: 2px 4px 5px; border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .r3d-fly-hdr button { background: transparent; border: none; color: #94a3b8; cursor: pointer; font-size: 12px; }
        .r3d-fly-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
        .r3d-fly-item {
          display: flex; flex-direction: column; align-items: flex-start; gap: 1px;
          padding: 6px 7px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.03); color: #f1f5f9; cursor: pointer; text-align: left;
          transition: background 0.12s, border-color 0.12s;
        }
        .r3d-fly-item:hover { background: rgba(196, 123, 94, 0.24); border-color: rgba(196, 123, 94, 0.65); }
        .r3d-fly-name { font-size: 11px; font-weight: 600; color: #f8fafc; }
        .r3d-fly-sub { font-size: 9.5px; color: #94a3b8; line-height: 1.2; }
        #r3d-cmd-opts {
          position: absolute; left: 12px; bottom: 92px; z-index: 312;
          display: none; align-items: center; gap: 5px;
          background: rgba(20, 22, 28, 0.92); backdrop-filter: blur(12px);
          border: 1px solid rgba(196, 123, 94, 0.45); border-radius: 9px; padding: 4px 7px;
          pointer-events: auto;
        }
        .r3d-opt-chip {
          height: 23px; padding: 0 8px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.06); color: #cbd5e1; font-size: 10.5px; font-weight: 600; cursor: pointer;
        }
        .r3d-opt-chip.active, .r3d-opt-chip:hover { background: rgba(196, 123, 94, 0.30); border-color: #c47b5e; color: #fff; }
      `;
      document.head.appendChild(st);
    }

    // Rebuild the left rail interior with clean compact cascading Rhino-style groups (same 68px rail!)
    const pal = this.rootEl.querySelector('.r3d-palette');
    if (pal) {
      pal.innerHTML = FLYOUT_GROUPS.map(g => `
        <button type="button" class="r3d-tool ${g.id === 'select' ? 'active' : ''}" data-r3d-grp="${g.id}" data-r3d-tool="${g.defaultTool}" title="${g.label} (clic para desplegar herramientas)">
          <svg viewBox="0 0 24 24">${g.icon}</svg>
          <span>${g.label}</span>
          <span class="r3d-tri"></span>
        </button>
      `).join('') + `
        <button type="button" class="r3d-tool" id="r3d-tool-delete" title="Borrar selección (Del)">
          <svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
          <span>Borrar</span>
        </button>
      `;
      pal.querySelectorAll('[data-r3d-grp]').forEach(btn => {
        const grp = FLYOUT_GROUPS.find(g => g.id === btn.dataset.r3dGrp);
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.openFlyoutForGroup(grp, btn);
        });
      });
      pal.querySelector('#r3d-tool-delete')?.addEventListener('click', () => this.deleteSelected());
    }

    // Add flyout container & command options strip
    const fly = document.createElement('div');
    fly.id = 'r3d-flyout';
    this.rootEl.appendChild(fly);

    const optStrip = document.createElement('div');
    optStrip.id = 'r3d-cmd-opts';
    this.rootEl.appendChild(optStrip);

    // Add compact Subobject mode pill & SmartTrack pill into existing bottom status-pills
    const pills = this.rootEl.querySelector('.r3d-status-pills');
    const coords = this.rootEl.querySelector('#r3d-coords');
    if (pills && coords) {
      const subBtn = document.createElement('button');
      subBtn.className = 'r3d-btn';
      subBtn.id = 'r3d-submode-pill';
      subBtn.style.cssText = 'height:24px;padding:0 7px;font-size:10.5px;';
      subBtn.title = 'Cambiar modo subobjeto (Objeto / Cara / Arista / Vértice / Control)';
      subBtn.textContent = 'OBJ';
      subBtn.addEventListener('click', () => {
        const order = ['object', 'face', 'edge', 'vertex', 'control'];
        this.setSubMode(order[(order.indexOf(this.subMode) + 1) % order.length]);
      });
      pills.insertBefore(subBtn, coords);

      const stBtn = document.createElement('button');
      stBtn.className = 'r3d-btn active';
      stBtn.id = 'r3d-tog-smarttrack';
      stBtn.style.cssText = 'height:24px;padding:0 7px;font-size:10.5px;';
      stBtn.title = 'SmartTrack 3D (guías temporales)';
      stBtn.textContent = 'SMART';
      stBtn.addEventListener('click', () => {
        this.smartTrack = !this.smartTrack;
        if (!this.smartTrack) this.smartTrackPts = [];
        stBtn.classList.toggle('active', this.smartTrack);
        this.requestRender();
      });
      pills.insertBefore(stBtn, coords);
    }

    // Update command placeholder to reflect new Rhino commands
    const cmdInp = document.getElementById('r3d-cmd-input');
    if (cmdInp) cmdInp.placeholder = 'Line, Polyline, PlanarSrf, ExtrudeCrv, Loft, Sweep1, Revolve, Pipe, Wall, Make2D...';

    // Close flyout on outside click
    document.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      if (!e.target.closest('#r3d-flyout') && !e.target.closest('[data-r3d-grp]')) {
        this.closeAllFlyouts();
      }
    });

    this._wireRhinoGumballAndEvents();
  };

  // Hook into init() and enter() so DOM upgrades automatically whether init() already ran or runs later!
  const _origInit = R3.init.bind(R3);
  R3.init = function (bridge) {
    _origInit(bridge);
    this._upgradeRhinoDOM();
  };
  const _origEnter = R3.enter.bind(R3);
  R3.enter = function () {
    _origEnter();
    this._upgradeRhinoDOM();
    this.updateCPlaneUI();
    this.updateSubModeUI();
  };
  const _origCloseAllPopovers = R3.closeAllPopovers.bind(R3);
  R3.closeAllPopovers = function () {
    _origCloseAllPopovers();
    this.closeAllFlyouts();
  };
  const _origCancelTool = R3.cancelTool.bind(R3);
  R3.cancelTool = function () {
    this.smartTrackLines = [];
    _origCancelTool();
    this.renderCmdOptsStrip();
  };

  // Enhanced Inspector for Curves, Surfaces, Pipe, Revolve, Loft, Sphere, Cone, Torus
  const _origSyncInspector = R3.syncInspector.bind(R3);
  R3.syncInspector = function () {
    _origSyncInspector();
    if (this.selected3dIds.size !== 1) return;
    const id = Array.from(this.selected3dIds)[0];
    const s = this.ensure3dArray().find(x => x.id === id);
    const box = document.getElementById('r3d-obj-props');
    if (!s || !box) return;
    const locked = this.isLayerLocked(s.layerId);

    if (s.type === 'curve3d') {
      box.innerHTML = `
        <div class="r3d-row">
          <span style="color:#7dd3fc;font-weight:600;">${s.name || 'Curva 3D'}</span>
          <span style="font-size:10px;color:#94a3b8;">${s.closed ? 'Cerrada' : 'Abierta'}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
          <button class="r3d-btn accent" id="r3d-crv-ext" style="justify-content:center;height:26px;font-size:10.5px;">Extruir</button>
          <button class="r3d-btn" id="r3d-crv-srf" style="justify-content:center;height:26px;font-size:10.5px;background:rgba(56,189,248,0.16);color:#7dd3fc;">PlanarSrf</button>
          <button class="r3d-btn" id="r3d-crv-pipe" style="justify-content:center;height:26px;font-size:10.5px;background:rgba(255,255,255,0.07);">Pipe</button>
          <button class="r3d-btn" id="r3d-crv-pts" style="justify-content:center;height:26px;font-size:10.5px;background:rgba(255,255,255,0.07);">${s.pointsOn ? 'PointsOff' : 'PointsOn'}</button>
        </div>
      `;
      document.getElementById('r3d-crv-ext')?.addEventListener('click', () => this.setTool('extrude'));
      document.getElementById('r3d-crv-srf')?.addEventListener('click', () => this.createPlanarSrf());
      document.getElementById('r3d-crv-pipe')?.addEventListener('click', () => this.createPipe(s));
      document.getElementById('r3d-crv-pts')?.addEventListener('click', () => {
        s.pointsOn = !s.pointsOn;
        if (s.pointsOn) this.setSubMode('control'); else this.setSubMode('object');
        this.syncInspector(); this.requestRender();
      });
    } else if (s.type === 'surface') {
      const extra = document.createElement('div');
      extra.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:4px;';
      extra.innerHTML = `
        <button class="r3d-btn accent" id="r3d-srf-ext" style="justify-content:center;height:26px;font-size:10.5px;">ExtrudeSrf</button>
        <button class="r3d-btn" id="r3d-srf-off" style="justify-content:center;height:26px;font-size:10.5px;background:rgba(56,189,248,0.16);color:#7dd3fc;">OffsetSrf</button>
      `;
      box.appendChild(extra);
      document.getElementById('r3d-srf-ext')?.addEventListener('click', () => this.setTool('extrude'));
      document.getElementById('r3d-srf-off')?.addEventListener('click', () => this.createOffsetSrf(s, 0.15));
    } else if (s.type === 'pipe' || s.type === 'sphere' || s.type === 'cone' || s.type === 'torus' || s.type === 'revolve') {
      const extra = document.createElement('div');
      extra.className = 'r3d-field-grid';
      extra.innerHTML = `
        ${s.radius !== undefined ? `<div class="r3d-field"><label>Radio R</label><input type="number" id="r3d-rh-r" class="r3d-input" step="0.05" min="0.02" value="${Number(s.radius).toFixed(2)}" ${locked ? 'disabled' : ''}/></div>` : ''}
        ${s.majorR !== undefined ? `<div class="r3d-field"><label>R Mayor</label><input type="number" id="r3d-rh-rmaj" class="r3d-input" step="0.1" min="0.1" value="${Number(s.majorR).toFixed(2)}" ${locked ? 'disabled' : ''}/></div>` : ''}
        ${s.minorR !== undefined ? `<div class="r3d-field"><label>R Tubo</label><input type="number" id="r3d-rh-rmin" class="r3d-input" step="0.05" min="0.02" value="${Number(s.minorR).toFixed(2)}" ${locked ? 'disabled' : ''}/></div>` : ''}
        ${s.angleDeg !== undefined ? `<div class="r3d-field"><label>Ángulo°</label><input type="number" id="r3d-rh-ang" class="r3d-input" step="15" min="5" max="360" value="${Number(s.angleDeg).toFixed(0)}" ${locked ? 'disabled' : ''}/></div>` : ''}
      `;
      box.appendChild(extra);
      const bindR = (elId, key, minV) => {
        document.getElementById(elId)?.addEventListener('change', (ev) => {
          if (locked) return;
          this.bridge.pushUndo();
          s[key] = Math.max(minV, parseFloat(ev.target.value) || minV);
          this.invalidateCache(s.id); this.bridge.autoSave(); this.requestRender();
        });
      };
      bindR('r3d-rh-r', 'radius', 0.02);
      bindR('r3d-rh-rmaj', 'majorR', 0.1);
      bindR('r3d-rh-rmin', 'minorR', 0.02);
      bindR('r3d-rh-ang', 'angleDeg', 5);
    }
  };

  if (R3.initialized) R3._upgradeRhinoDOM();

  // ==================== 30-TEST PROFESSIONAL RHINO 3D VERIFICATION SUITE ====================
  window.runRhino3DTests = function () {
    const b = window.SOBRECOTA_BRIDGE;
    const r3 = window.SOBRECOTA_3D;
    if (!b || !r3) return { total: 0, passed: 0, failed: 1, error: 'Engine missing' };
    if (!r3.initialized) r3.init(b);

    const st = b.state;
    const snap = {
      entities: JSON.stringify(st.entities),
      entities3d: JSON.stringify(st.entities3d || []),
      layers: JSON.stringify(st.layers),
      undoStack: st.undoStack.slice(),
      redoStack: st.redoStack.slice(),
      cplane: JSON.parse(JSON.stringify(r3.cplane)),
      cplaneZ: r3.cplaneZ,
      layoutMode: r3.layoutMode,
      activeViewport: r3.activeViewport,
      subMode: r3.subMode,
      osnap3d: r3.osnap3d,
      perspCam: JSON.parse(JSON.stringify(r3.cameras.persp)),
      suppress: !!st._suppressAutoSave
    };

    const results = [];
    const ok = (num, name, pass, detail = '') => results.push({ num, name, pass: Boolean(pass), detail });
    st._suppressAutoSave = true;

    try {
      st.entities = [];
      st.entities3d = [];
      st.undoStack = [];
      st.redoStack = [];
      r3.selected3dIds.clear();
      r3.selected2dIds.clear();
      r3.selectedSub = null;
      r3.setCPlanePreset('top', 0);
      r3.invalidateCache();

      // Prueba 1: Dibujar línea en vista Superior
      r3.focusCamera('top');
      const ln1 = r3.commitSolid({ type: 'curve3d', kind: 'line', name: 'L1', points: [[0, 0, 0], [5, 0, 0]], closed: false, cplane: r3.getActiveCPlane('top') });
      const mLn1 = r3.getMesh(ln1);
      ok(1, 'Dibujar línea en vista Superior (5m)', mLn1.edges.length === 1 && Math.abs(v3.dist(mLn1.edges[0][0], mLn1.edges[0][1]) - 5) < 1e-4);

      // Prueba 2: Dibujar polilínea 3D con Z variable
      const pl3 = r3.commitSolid({ type: 'curve3d', kind: 'polyline', name: 'PL3D', points: [[0, 0, 0], [3, 0, 1.5], [3, 4, 3.0]], closed: false });
      const mPl3 = r3.getMesh(pl3);
      ok(2, 'Polilínea 3D conserva Z distinto de 0', mPl3.bbox.max[2] === 3.0 && mPl3.edges.length === 2);

      // Prueba 3: Rectángulo sobre CPlane Frontal (XZ)
      r3.setCPlanePreset('front');
      const cpF = r3.getActiveCPlane();
      const rFpts = [r3.cplaneToWorld(0, 0, 0, cpF), r3.cplaneToWorld(4, 0, 0, cpF), r3.cplaneToWorld(4, 3, 0, cpF), r3.cplaneToWorld(0, 3, 0, cpF)];
      const rectF = r3.commitSolid({ type: 'curve3d', kind: 'rect', name: 'RectFront', points: rFpts, closed: true, cplane: { ...cpF } });
      const mRF = r3.getMesh(rectF);
      ok(3, 'Rectángulo sobre CPlane Frontal (4×3 en XZ)', Math.abs((mRF.bbox.max[0] - mRF.bbox.min[0]) - 4) < 1e-3 && Math.abs((mRF.bbox.max[2] - mRF.bbox.min[2]) - 3) < 1e-3 && Math.abs(mRF.bbox.max[1] - mRF.bbox.min[1]) < 1e-3);

      // Prueba 4: PlanarSrf desde curva cerrada (con hueco interior!)
      r3.setCPlanePreset('top', 0);
      const outerC = r3.commitSolid({ type: 'curve3d', kind: 'rect', points: [[0,0,0],[6,0,0],[6,6,0],[0,6,0]], closed: true });
      const holeC  = r3.commitSolid({ type: 'curve3d', kind: 'rect', points: [[2,2,0],[4,2,0],[4,4,0],[2,4,0]], closed: true });
      r3.selected3dIds = new Set([outerC.id, holeC.id]);
      const psRes = r3.createPlanarSrf();
      const mPS = psRes.ok ? r3.getMesh(psRes.surface) : null;
      const psArea = mPS ? mPS.tris.reduce((a, tr) => a + G.triArea3D(tr[0], tr[1], tr[2]), 0) : 0;
      ok(4, 'PlanarSrf con hueco interior (área = 32 m²)', psRes.ok && Math.abs(psArea - 32.0) < 0.05, `area=${psArea.toFixed(2)}`);

      // Prueba 5 & 6: ExtrudeSrf 2.80m y editar altura a 3.60m
      const exS = r3.extrudeCurveOrSurface(psRes.surface, 2.80, { solid: true });
      const mExS1 = exS.ok ? r3.getMesh(exS.solid) : null;
      ok(5, 'Extruir superficie 2.80 m', exS.ok && Math.abs((mExS1.bbox.max[2] - mExS1.bbox.min[2]) - 2.80) < 1e-3);
      exS.solid.h = 3.60;
      r3.invalidateCache(exS.solid.id);
      const mExS2 = r3.getMesh(exS.solid);
      ok(6, 'Editar altura de extrusión (2.80 → 3.60 m)', Math.abs((mExS2.bbox.max[2] - mExS2.bbox.min[2]) - 3.60) < 1e-3);

      // Prueba 7: Crear cilindro + Esfera + Cono + Toroide
      const cyl = r3.commitSolid({ type: 'cylinder', x: 10, y: 0, z: 0, radius: 0.5, h: 3.0 });
      const sph = r3.commitSolid({ type: 'sphere', x: 12, y: 0, z: 1, radius: 1.0 });
      const con = r3.commitSolid({ type: 'cone', x: 14, y: 0, z: 0, radius: 0.8, h: 2.0 });
      const tor = r3.commitSolid({ type: 'torus', x: 16, y: 0, z: 1, majorR: 1.2, minorR: 0.3 });
      ok(7, 'Primitivas Cilindro + Esfera + Cono + Toroide válidas',
        r3.getMesh(cyl).tris.length > 20 && r3.getMesh(sph).tris.length > 100 && r3.getMesh(con).tris.length > 30 && r3.getMesh(tor).tris.length > 100);

      // Prueba 8: Pipe desde curva 3D
      const pipeRes = r3.createPipe(pl3, 0.20, 0, true);
      const mPipe = pipeRes.ok ? r3.getMesh(pipeRes.solid) : null;
      ok(8, 'Pipe genera tubo cerrado sobre curva 3D', pipeRes.ok && mPipe && mPipe.tris.length > 60 && mPipe.bbox.max[2] > 3.0);

      // Prueba 9: Loft entre 3 perfiles a distintas alturas
      const s1 = r3.commitSolid({ type: 'curve3d', kind: 'rect', points: [[20,0,0],[24,0,0],[24,4,0],[20,4,0]], closed: true });
      const s2 = r3.commitSolid({ type: 'curve3d', kind: 'rect', points: [[20.5,0.5,2],[23.5,0.5,2],[23.5,3.5,2],[20.5,3.5,2]], closed: true });
      const s3 = r3.commitSolid({ type: 'curve3d', kind: 'rect', points: [[21,1,4],[23,1,4],[23,3,4],[21,3,4]], closed: true });
      r3.selected3dIds = new Set([s1.id, s2.id, s3.id]);
      const loftRes = r3.createLoft(null, true);
      const mLoft = loftRes.ok ? r3.getMesh(loftRes.surface) : null;
      ok(9, 'Loft conecta 3 perfiles en altura (0→4m)', loftRes.ok && mLoft && mLoft.tris.length > 80 && Math.abs(mLoft.bbox.max[2] - 4.0) < 1e-3);

      // Prueba 10: Sweep1 (perfil a lo largo de trayectoria)
      const railSw = r3.commitSolid({ type: 'curve3d', kind: 'polyline', points: [[30,0,0],[35,0,0],[35,5,0]], closed: false });
      const profSw = r3.commitSolid({ type: 'curve3d', kind: 'polyline', points: [[30,-0.3,0],[30,0.3,0],[30,0.3,0.4],[30,-0.3,0.4]], closed: true });
      const swRes = r3.createSweep1(railSw, profSw, true);
      const mSw = swRes.ok ? r3.getMesh(swRes.surface) : null;
      ok(10, 'Sweep1 barre perfil por trayectoria 3D', swRes.ok && mSw && mSw.tris.length >= 16);

      // Prueba 11: Revolve 360°
      const profRev = r3.commitSolid({ type: 'curve3d', kind: 'polyline', points: [[1,0,0],[2,0,1],[1.5,0,2.5],[1,0,3]], closed: false });
      const revRes = r3.createRevolve(profRev, [0, 0, 0], [0, 0, 1], 360);
      const mRev = revRes.ok ? r3.getMesh(revRes.surface) : null;
      ok(11, 'Revolve genera superficie de revolución 360°', revRes.ok && mRev && mRev.tris.length > 100 && Math.abs((mRev.bbox.max[0] - mRev.bbox.min[0]) - 4.0) < 0.15);

      // Prueba 12 & 13: BooleanDifference, BooleanUnion & BooleanIntersection
      const bA = r3.commitSolid({ type: 'box', x: 0, y: 20, z: 0, w: 4, d: 0.2, h: 2.8 });
      const bB = r3.commitSolid({ type: 'box', x: 0, y: 20, z: 0.5, w: 1.2, d: 0.6, h: 1.5 });
      const diffR = r3.runBooleanOp(bA, bB, 'subtract');
      ok(12, 'BooleanDifference genera vano limpio en muro', diffR.ok && diffR.solid.tris.length > 12);
      const uA = r3.commitSolid({ type: 'box', x: 10, y: 20, z: 0, w: 2, d: 2, h: 2 });
      const uB = r3.commitSolid({ type: 'box', x: 11, y: 20, z: 0, w: 2, d: 2, h: 2 });
      const uniR = r3.runBooleanOp(uA, uB, 'union');
      const iA = r3.commitSolid({ type: 'box', x: 15, y: 20, z: 0, w: 2, d: 2, h: 2 });
      const iB = r3.commitSolid({ type: 'box', x: 16, y: 20, z: 0, w: 2, d: 2, h: 2 });
      const intR = r3.runBooleanOp(iA, iB, 'intersect');
      ok(13, 'BooleanUnion y BooleanIntersection funcionan', uniR.ok && intR.ok && Math.abs((r3.getMesh(intR.solid).bbox.max[0] - r3.getMesh(intR.solid).bbox.min[0]) - 1.0) < 0.05);

      // Prueba 14 & 15: Mover sólido con Gumball y Copiar
      const gBox = r3.commitSolid({ type: 'box', x: 0, y: -10, z: 0, w: 2, d: 2, h: 2 });
      r3.selected3dIds = new Set([gBox.id]);
      r3.applyGumballNumeric('x', 2.50);
      ok(14, 'Gumball mueve distancia exacta (ΔX = 2.50 m)', Math.abs(gBox.x - 2.50) < 1e-4);
      const cntBeforeDup = st.entities3d.length;
      r3.duplicateSelected([0, 3.0, 0]);
      ok(15, 'Copiar/Duplicar sólido crea copia desplazada', st.entities3d.length === cntBeforeDup + 1);

      // Prueba 16 & 17: Selección de Cara (push/pull) y Selección de Arista
      const fBox = r3.commitSolid({ type: 'box', x: -10, y: 0, z: 0, w: 2, d: 2, h: 2 });
      const mFB = r3.getMesh(fBox);
      const topTriIdx = mFB.tris.findIndex(tr => Math.abs(tr[0][2] - 2) < 1e-3 && Math.abs(tr[1][2] - 2) < 1e-3 && Math.abs(tr[2][2] - 2) < 1e-3);
      const topSub = { kind: 'face', entId: fBox.id, faceTriIndices: [topTriIdx], normal: [0, 0, 1], center: [-10, 0, 2], _initCenter: [-10, 0, 2] };
      const fSnap = JSON.parse(JSON.stringify(fBox));
      r3.translateSubobject(topSub, [0, 0, 1.2], fSnap);
      ok(16, 'Editar Cara superior con Gumball aumenta altura (2 → 3.2m)', Math.abs(fBox.h - 3.2) < 1e-3);
      const eSub = { kind: 'edge', entId: fBox.id, edgePts: [mFB.edges[0][0].slice(), mFB.edges[0][1].slice()], center: mFB.edges[0][0].slice(), _initCenter: mFB.edges[0][0].slice() };
      const edgeMoved = r3.translateSubobject(eSub, [0.5, 0, 0], null);
      ok(17, 'Editar Arista transforma vértices de sólido', edgeMoved && fBox.type === 'mesh3d' && fBox.tris.length >= 12);

      // Prueba 18: Modificar punto de control de curva B-Spline y actualizar extrusión vinculada
      const bsp = r3.commitSolid({ type: 'curve3d', kind: 'controlpt', degree: 3, points: [[0,-20,0],[2,-20,0],[4,-18,0],[6,-20,0]], closed: false, pointsOn: true });
      const exBsp = r3.extrudeCurveOrSurface(bsp, 2.0, { solid: false });
      const cpSub = { kind: 'control', entId: bsp.id, cpIndex: 2, center: bsp.points[2].slice() };
      r3.translateSubobject(cpSub, [0, 0, 1.5], JSON.parse(JSON.stringify(bsp)));
      const mExBsp = r3.getMesh(exBsp.solid);
      ok(18, 'Editar punto de control B-Spline actualiza superficie extruida vinculada', Math.abs(bsp.points[2][2] - 1.5) < 1e-4 && mExBsp.bbox.max[2] > 2.4);

      // Prueba 19: OSNAP 3D detecta Endpoint de curva 3D con Z != 0
      r3.osnap3d = true;
      r3.cameras.persp.target = [3, 4, 3.0];
      r3.cameras.persp.dist = 10;
      r3.focusCamera('persp');
      const vpP = { id: 'persp', x: 0, y: 0, w: 800, h: 600 };
      const matsP = r3.getCameraMatrices('persp', 800, 600);
      const spTarget = r3.projectToViewport([3, 4, 3.0], vpP, matsP.vp);
      const snapped3 = r3.computeCursor3D(spTarget.x + 2, spTarget.y + 2, vpP);
      ok(19, 'OSNAP 3D captura vértice 3D real (Z=3.0, sin aplastar a Z=0)', r3.activeSnap3d && Math.abs(snapped3[2] - 3.0) < 1e-3, `z=${snapped3[2].toFixed(3)}`);

      // Prueba 20 & 21: Dibujar rectángulo sobre cara vertical de un sólido usando CPlane a Cara + restaurar CPlane
      const wallFaceBox = r3.commitSolid({ type: 'box', x: 0, y: 30, z: 0, w: 6, d: 0.2, h: 3 });
      const mWFB = r3.getMesh(wallFaceBox);
      const frontTri = mWFB.tris.find(tr => {
        const n = v3.norm(v3.cross(v3.sub(tr[1], tr[0]), v3.sub(tr[2], tr[0])));
        return n[1] < -0.95;
      });
      const cpOk = frontTri && r3.setCPlaneToFace(frontTri, [0, 29.9, 1.5]);
      const winPts = [r3.cplaneToWorld(-0.6, -0.5, 0), r3.cplaneToWorld(0.6, -0.5, 0), r3.cplaneToWorld(0.6, 0.5, 0), r3.cplaneToWorld(-0.6, 0.5, 0)];
      const winRect = r3.commitSolid({ type: 'curve3d', kind: 'rect', points: winPts, closed: true, cplane: { ...r3.cplane } });
      const mWin = r3.getMesh(winRect);
      ok(20, 'Dibujar rectángulo sobre cara vertical de sólido (Y=29.90 exacto)', cpOk && Math.abs(mWin.bbox.min[1] - 29.9) < 0.02 && Math.abs(mWin.bbox.max[1] - 29.9) < 0.02 && Math.abs((mWin.bbox.max[2] - mWin.bbox.min[2]) - 1.0) < 0.02);
      r3.setCPlanePreset('top', 0);
      ok(21, 'Cambiar y restaurar CPlane a World Top', !r3.cplane.custom && r3.cplane.normal[2] === 1);

      // Prueba 22: Cambiar entre 4 vistas y vista única
      r3.setLayoutMode('quad');
      const quadCount = r3.getViewportRects().length;
      r3.setLayoutMode('single');
      ok(22, 'Alternar entre 4 Viewports y 1 Vista', quadCount === 4 && r3.getViewportRects().length === 1);

      // Prueba 23 & 24: Curva 2D a extrusión vinculada + editar curva 2D actualiza 3D + Muro desde curva
      const r2d = { id: 'rh_2d_rect', type: 'rect', layerId: 'muros', p1: { x: 0, y: 0 }, p2: { x: 4, y: 3 } };
      st.entities.push(r2d);
      const ex2d = r3.extrude2DEntity(r2d, 2.8, { linked: true });
      ok(23, 'Curva 2D convertida en extrusión vinculada', ex2d.ok && ex2d.solid.source2dId === 'rh_2d_rect');
      r2d.p2.x = 7;
      r3.syncLinkedSolidsFrom2D(true);
      const mEx2d = r3.getMesh(ex2d.solid);
      const wallCrv = r3.commitSolid({ type: 'curve3d', kind: 'polyline', points: [[0,40,0],[5,40,0],[5,44,0]], closed: false });
      const wallRes = r3.createWallFromCurve(wallCrv, 0.15, 2.80, 'center');
      ok(24, 'Editar curva 2D actualiza sólido (4→7m) + Muro desde curva', Math.abs((mEx2d.bbox.max[0] - mEx2d.bbox.min[0]) - 7) < 1e-3 && wallRes.ok && r3.getMesh(wallRes.solid).tris.length >= 16);

      // Prueba 25: Guardar y reabrir proyecto con curvas 3D, superficies y sólidos
      st._suppressAutoSave = false;
      b.autoSave();
      const rawSaved = localStorage.getItem('sobrecota_cad_model_v1');
      const parsed = rawSaved ? JSON.parse(rawSaved) : null;
      st._suppressAutoSave = true;
      ok(25, 'Persistencia guarda curve3d, surface, pipe, loft, revolve y sólidos',
        parsed && Array.isArray(parsed.entities3d) &&
        parsed.entities3d.some(e => e.type === 'curve3d') &&
        parsed.entities3d.some(e => e.type === 'surface') &&
        parsed.entities3d.some(e => e.type === 'pipe') &&
        parsed.entities3d.some(e => e.type === 'loft'));

      // Prueba 26: UNDO / REDO consistente entre 2D y 3D
      const cntBefore = st.entities3d.length;
      r3.commitSolid({ type: 'sphere', x: 50, y: 0, z: 0, radius: 1 });
      const cntAfterAdd = st.entities3d.length;
      b.undo();
      const cntAfterUndo = st.entities3d.length;
      b.redo();
      const cntAfterRedo = st.entities3d.length;
      ok(26, 'UNDO/REDO consistente en entidades 3D', cntAfterAdd === cntBefore + 1 && cntAfterUndo === cntBefore && cntAfterRedo === cntAfterAdd);

      // Prueba 27, 28, 29: Make2D, Líneas Visibles/Ocultas y Corte arquitectónico
      st.entities3d = [
        { id: 'mk_a', type: 'box', layerId: 'muros', x: 0, y: 0, z: 0, w: 5, d: 2, h: 3 },
        { id: 'mk_b', type: 'box', layerId: 'muros', x: 0, y: 4, z: 0, w: 2, d: 2, h: 2 }
      ];
      r3.invalidateCache();
      const mkRes = r3.runMake2D({ view: 'front', separateHidden: true, deduplicate: true, originX: 60, originY: 0 });
      ok(27, 'Make2D proyecta elevación frontal', mkRes.visible > 0);
      ok(28, 'Make2D separa líneas visibles y ocultas', mkRes.visible > 0 && mkRes.hidden > 0 && st.entities.some(e => e.layerId === 'make2d_ocultas'));
      const secRes = r3.generateSection2D({ axis: 'z', pos: 1.5, includeHatch: true, includeProjection: true });
      ok(29, 'Corte arquitectónico genera contornos cerrados + Hatch', secRes.closedLoops >= 2 && secRes.hatches >= 2);

      // Prueba 30: Interfaz SOBRECOTA intacta (paleta compacta desplegable, sin saturar, sin logo RHINO 3D)
      const hasFlyout = Boolean(document.getElementById('r3d-flyout'));
      const grpBtns = document.querySelectorAll('.r3d-palette [data-r3d-grp]').length;
      const noRhinoLogo = !document.body.innerText.includes('RHINO 3D');
      ok(30, 'Interfaz SOBRECOTA conservada (grupos compactos desplegables, sin logo Rhino)', hasFlyout && grpBtns === 8 && noRhinoLogo);
    } finally {
      st.entities = JSON.parse(snap.entities);
      st.entities3d = JSON.parse(snap.entities3d);
      st.layers = JSON.parse(snap.layers);
      st.undoStack = snap.undoStack;
      st.redoStack = snap.redoStack;
      r3.cplane = snap.cplane;
      r3.cplaneZ = snap.cplaneZ;
      r3.layoutMode = snap.layoutMode;
      r3.activeViewport = snap.activeViewport;
      r3.subMode = snap.subMode;
      r3.osnap3d = snap.osnap3d;
      r3.cameras.persp = snap.perspCam;
      r3.selectedSub = null;
      r3.selected3dIds.clear();
      r3.selected2dIds.clear();
      st._suppressAutoSave = snap.suppress;
      r3.invalidateCache();
      r3.updateCPlaneUI();
      r3.updateSubModeUI();
      r3.syncInspector();
      r3.requestRender();
    }

    const passed = results.filter(r => r.pass).length;
    return { total: results.length, passed, failed: results.length - passed, results };
  };
})();
