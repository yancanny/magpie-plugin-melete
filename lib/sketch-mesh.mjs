// Decode Melete .mesh.gz payloads after gzip. Matches the offline preview.
export function decodeSketchMesh(data) {
  let off = 0
  const next = () => {
    let val = 0
    let shift = 0
    let bite = 0
    do {
      bite = data[off++]
      val |= (bite & 127) << shift
      shift += 7
    } while (bite & 128)
    return val >>> 0
  }
  const count = next()
  const length = next()
  const size = count * 3
  const q = new Float32Array(size)
  const n = new Float32Array(size)
  const t = new Uint32Array(length)
  for (let axis = 0; axis < 3; axis++) {
    let last = 0
    for (let i = axis; i < size; i += 3) {
      const code = next()
      last += (code >>> 1) ^ -(code & 1)
      q[i] = last / 32
    }
  }
  let max = -1
  for (let i = 0; i < t.length; i++) {
    const index = max + 1 - next()
    if (index > max) max = index
    t[i] = index * 3
  }
  for (let i = 0; i < t.length; i += 3) {
    const u = t[i]
    const v = t[i + 1]
    const w = t[i + 2]
    const ax = q[v] - q[u]
    const ay = q[v + 1] - q[u + 1]
    const az = q[v + 2] - q[u + 2]
    const bx = q[w] - q[u]
    const by = q[w + 1] - q[u + 1]
    const bz = q[w + 2] - q[u + 2]
    const nx = ay * bz - az * by
    const ny = az * bx - ax * bz
    const nz = ax * by - ay * bx
    const mag = Math.sqrt(Math.hypot(nx, ny, nz)) || 1
    n[u] += nx / mag
    n[u + 1] += ny / mag
    n[u + 2] += nz / mag
    n[v] += nx / mag
    n[v + 1] += ny / mag
    n[v + 2] += nz / mag
    n[w] += nx / mag
    n[w + 1] += ny / mag
    n[w + 2] += nz / mag
  }
  for (let i = 0; i < n.length; i += 3) {
    const mag = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1
    n[i] /= mag
    n[i + 1] /= mag
    n[i + 2] /= mag
  }
  return { q, n, t, vertices: count, faces: length / 3 }
}

export function hashSketch(seed) {
  let hash = 2166136261
  for (const ch of String(seed || '')) {
    hash ^= ch.codePointAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

// Deterministic area-weighted surface point cloud with unit normals (cached per mesh).
const DEFAULT_CLOUD_POINTS = 40000
function getSketchCloud(mesh, count = DEFAULT_CLOUD_POINTS) {
  if (mesh.cloud && mesh.cloud.length === count * 6) return mesh.cloud
  const { q, n, t } = mesh
  const fCount = t.length / 3
  const cdf = new Float64Array(fCount)
  let area = 0
  for (let f = 0; f < fCount; f++) {
    const u = t[f * 3], v = t[f * 3 + 1], w = t[f * 3 + 2]
    const ax = q[v] - q[u], ay = q[v + 1] - q[u + 1], az = q[v + 2] - q[u + 2]
    const bx = q[w] - q[u], by = q[w + 1] - q[u + 1], bz = q[w + 2] - q[u + 2]
    area += Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx)
    cdf[f] = area
  }
  let s = (mesh.vertices * 2654435761) >>> 0 || 12345
  const rnd = () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296)
  const out = new Float32Array(count * 6)
  for (let i = 0; i < count; i++) {
    const target = rnd() * area
    let lo = 0, hi = fCount - 1
    while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < target) lo = m + 1; else hi = m }
    const u = t[lo * 3], v = t[lo * 3 + 1], w = t[lo * 3 + 2]
    const r1 = Math.sqrt(rnd()), r2 = rnd()
    const wa = 1 - r1, wb = r1 * (1 - r2), wc = r1 * r2
    const o = i * 6
    out[o] = wa * q[u] + wb * q[v] + wc * q[w]
    out[o + 1] = wa * q[u + 1] + wb * q[v + 1] + wc * q[w + 1]
    out[o + 2] = wa * q[u + 2] + wb * q[v + 2] + wc * q[w + 2]
    const nx = wa * n[u] + wb * n[v] + wc * n[w]
    const ny = wa * n[u + 1] + wb * n[v + 1] + wc * n[w + 1]
    const nz = wa * n[u + 2] + wb * n[v + 2] + wc * n[w + 2]
    const nl = Math.hypot(nx, ny, nz) || 1
    out[o + 3] = nx / nl
    out[o + 4] = ny / nl
    out[o + 5] = nz / nl
  }
  mesh.cloud = out
  return out
}

// Rasterize the full triangle mesh to an exact view-space depth buffer (in mesh units) for occlusion culling.
function rasterizeDepthBuffer(q, t, zw, zh, scale, yaw, pitch, persp) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw)
  const cp = Math.cos(pitch), sp = Math.sin(pitch)
  const p = new Float32Array(q.length)
  for (let i = 0; i < q.length; i += 3) {
    const a = q[i] * sy + q[i + 2] * cy
    const rx = q[i] * cy - q[i + 2] * sy
    const ry = q[i + 1] * cp - a * sp
    const rz = q[i + 1] * sp + a * cp
    const f = persp ? (scale * 1100) / (1100 - rz) : scale
    p[i] = zw / 2 + rx * f
    p[i + 1] = zh / 2 - ry * f
    p[i + 2] = rz
  }
  const zbuf = new Float32Array(zw * zh).fill(-9999)
  for (let i = 0; i < t.length; i += 3) {
    const u = t[i], v = t[i + 1], m = t[i + 2]
    const x = p[u], y = p[u + 1]
    const ax = p[v] - x, ay = p[v + 1] - y
    const bx = p[m] - x, by = p[m + 1] - y
    const det = ax * by - bx * ay
    if (Math.abs(det) < 1e-6) continue
    const x0 = Math.max(0, Math.ceil(x + Math.min(0, ax, bx)))
    const x1 = Math.min(zw - 1, Math.floor(x + Math.max(0, ax, bx)))
    const y0 = Math.max(0, Math.ceil(y + Math.min(0, ay, by)))
    const y1 = Math.min(zh - 1, Math.floor(y + Math.max(0, ay, by)))
    const zu = p[u + 2], zv = p[v + 2], zm = p[m + 2]
    for (let yy = y0; yy <= y1; yy++) {
      const row = yy * zw
      for (let xx = x0; xx <= x1; xx++) {
        const s = ((xx - x) * by - (yy - y) * bx) / det
        const f = ((yy - y) * ax - (xx - x) * ay) / det
        if (s < 0 || f < 0 || s + f > 1) continue
        const z = (1 - s - f) * zu + s * zv + f * zm
        const off = row + xx
        if (z > zbuf[off]) zbuf[off] = z
      }
    }
  }
  return zbuf
}

function isDepthVisible(zbuf, zw, zh, px, py, depth, eps, zUnitScale = 1) {
  const ix = Math.max(0, Math.min(zw - 1, Math.round(px)))
  const iy = Math.max(0, Math.min(zh - 1, Math.round(py)))
  const front = zbuf[iy * zw + ix]
  if (front < -999) return true
  return depth >= (front / zUnitScale) - eps
}

// True plane-triangle intersection horizontal contour slices (cached per mesh).
function getSketchSlices(mesh, layers = 26) {
  if (mesh.sliceCache && mesh.sliceCacheLayers === layers) return mesh.sliceCache
  const { q, t } = mesh
  let minY = Infinity, maxY = -Infinity
  for (let i = 1; i < q.length; i += 3) {
    if (q[i] < minY) minY = q[i]
    if (q[i] > maxY) maxY = q[i]
  }
  const out = []
  for (let band = 1; band < layers; band++) {
    const sy = minY + ((band / layers) * (maxY - minY))
    const segs = []
    for (let i = 0; i < t.length; i += 3) {
      const vs = [t[i], t[i + 1], t[i + 2]]
      const cr = []
      for (let e = 0; e < 3; e++) {
        const a = vs[e], b = vs[(e + 1) % 3]
        const d1 = q[a + 1] - sy
        const d2 = q[b + 1] - sy
        if ((d1 < 0 && d2 > 0) || (d1 > 0 && d2 < 0)) {
          const tt = d1 / (d1 - d2)
          cr.push(q[a] + tt * (q[b] - q[a]), q[a + 2] + tt * (q[b + 2] - q[a + 2]))
        }
      }
      if (cr.length === 4) {
        if (Math.hypot(cr[2] - cr[0], cr[3] - cr[1]) >= 0.75 || segs.length % 12 === 0) {
          segs.push(cr[0], cr[1], cr[2], cr[3])
        }
      }
    }
    if (segs.length) out.push({ y: sy, s: Float32Array.from(segs) })
  }
  mesh.sliceCache = out
  mesh.sliceCacheLayers = layers
  return out
}

// Hidden-line-removed contour slices: only segments visible from the current camera angle are drawn.
function strokeSlices(ctx, mesh, w, h, scale, yaw, pitch, color, alphaMul = 1, lineWidth = 1, persp = true, zbuf = null, zw = w, zh = h, zUnitScale = 1) {
  const slices = getSketchSlices(mesh, 26)
  const cy = Math.cos(yaw), sx = Math.sin(yaw)
  const cp = Math.cos(pitch), sp = Math.sin(pitch)
  const kx = zw / w
  const ky = zh / h
  const eps = 3.2
  const bins = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]
  for (let si = 0; si < slices.length; si++) {
    const { y, s } = slices[si]
    for (let i = 0; i < s.length; i += 4) {
      const x1 = s[i], z1 = s[i + 1], x2 = s[i + 2], z2 = s[i + 3]
      const rx1 = x1 * cy - z1 * sx, rz1 = x1 * sx + z1 * cy
      const ry1 = y * cp - rz1 * sp, d1 = y * sp + rz1 * cp
      const rx2 = x2 * cy - z2 * sx, rz2 = x2 * sx + z2 * cy
      const ry2 = y * cp - rz2 * sp, d2 = y * sp + rz2 * cp
      const f1 = persp ? (scale * 1100) / (1100 - d1) : scale
      const f2 = persp ? (scale * 1100) / (1100 - d2) : scale
      const px1 = w / 2 + rx1 * f1, py1 = h / 2 - ry1 * f1
      const px2 = w / 2 + rx2 * f2, py2 = h / 2 - ry2 * f2
      if (zbuf) {
        const mx = (px1 + px2) * 0.5, my = (py1 + py2) * 0.5, md = (d1 + d2) * 0.5
        if (!isDepthVisible(zbuf, zw, zh, mx * kx, my * ky, md, eps, zUnitScale)) continue
      }
      const p = bins[Math.min(3, Math.max(0, Math.floor(2 + (d1 + d2) / 65)))]
      p.moveTo(px1, py1)
      p.lineTo(px2, py2)
    }
  }
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = lineWidth
  ctx.lineCap = 'round'
  const alphas = [0.16, 0.34, 0.64, 0.94]
  for (let b = 0; b < 4; b++) {
    ctx.globalAlpha = alphas[b] * alphaMul
    ctx.stroke(bins[b])
  }
  ctx.restore()
}

export function paintSketch(canvas, mesh, { yaw = 0, pitch = 0, dark = true, mode = '', slices = false, zoom = 1 } = {}) {
  const ctx = canvas.getContext('2d')
  const viewW = canvas.clientWidth || 380
  const viewH = canvas.clientHeight || 380
  if (!viewW || !viewH || !mesh) return
  const isDark = mode === 'light' ? false : mode === 'night' ? true : Boolean(dark)
  const { q, t } = mesh
  const cy = Math.cos(yaw), sy = Math.sin(yaw)
  const cp = Math.cos(pitch), sp = Math.sin(pitch)
  const dpr = Math.max(1.5, Math.min(2.25, (typeof devicePixelRatio !== 'undefined' ? devicePixelRatio : 1) || 1))
  const w = Math.max(80, Math.round(viewW * dpr))
  const h = Math.max(80, Math.round(viewH * dpr))
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, viewW, viewH)
  const ink = isDark ? '#f0d29c' : '#2d241c'
  const scale = (Math.min(viewW, viewH) / 276) * zoom
  // Unified high-precision depth buffer & point cloud so dragging and idle look 100% identical.
  const zScaleRatio = Math.min(1, 320 / Math.max(viewW, viewH))
  const zw = Math.max(160, Math.round(viewW * zScaleRatio))
  const zh = Math.max(160, Math.round(viewH * zScaleRatio))
  const zScale = (Math.min(zw, zh) / 276) * zoom
  const zbuf = rasterizeDepthBuffer(q, t, zw, zh, zScale, yaw, pitch, true)
  if (slices) {
    strokeSlices(ctx, mesh, viewW, viewH, scale, yaw, pitch, isDark ? '#f0d29c' : '#3a2f24', isDark ? 0.56 : 0.42, 0.9, true, zbuf, zw, zh, 1)
  }
  const pts = getSketchCloud(mesh, DEFAULT_CLOUD_POINTS)
  const inv = 1 / Math.hypot(-0.56, 0.62, 0.56)
  const lx = -0.56 * inv, ly = 0.62 * inv, lz = 0.56 * inv
  const kx = zw / viewW
  const ky = zh / viewH
  const eps = 2.6
  const binCount = 12
  const bins = Array.from({ length: binCount }, () => new Path2D())
  const r0 = Math.max(0.36, scale * 0.66)
  for (let i = 0; i < pts.length; i += 6) {
    const nx0 = pts[i + 3], ny0 = pts[i + 4], nz0 = pts[i + 5]
    const nx = nx0 * cy - nz0 * sy
    const nb = nx0 * sy + nz0 * cy
    const ny = ny0 * cp - nb * sp
    const nz = ny0 * sp + nb * cp
    if (nz <= 0.02) continue
    const x0 = pts[i], y0 = pts[i + 1], z0 = pts[i + 2]
    const a = x0 * cy - z0 * sy
    const b = x0 * sy + z0 * cy
    const c = y0 * cp - b * sp
    const depth = y0 * sp + b * cp
    const f = (scale * 1100) / (1100 - depth)
    const px = viewW / 2 + a * f
    const py = viewH / 2 - c * f
    if (!isDepthVisible(zbuf, zw, zh, px * kx, py * ky, depth, eps, 1)) continue
    const diff = Math.max(0, lx * nx + ly * ny + lz * nz)
    const rim = Math.max(0, 1 - nz) ** 2.3
    const spec = Math.max(0, (nz * 0.7 + ny * 0.48 - nx * 0.42)) ** 6
    const val = isDark
      ? Math.min(0.999, 0.14 + 0.74 * diff + 0.52 * rim + 0.22 * spec)
      : Math.min(0.999, 0.22 + 0.68 * (1 - diff) + 0.36 * rim)
    const k = Math.min(binCount - 1, Math.floor(val * binCount))
    const r = r0 * (0.76 + 0.38 * val)
    const path = bins[k]
    path.moveTo(px + r, py)
    path.arc(px, py, r, 0, Math.PI * 2)
  }
  ctx.fillStyle = ink
  const mul = slices ? 0.78 : 1
  for (let k = 0; k < binCount; k++) {
    ctx.globalAlpha = (isDark ? (0.08 + k * 0.082) : (0.09 + k * 0.072)) * mul
    ctx.fill(bins[k])
  }
  ctx.globalAlpha = 1
}
