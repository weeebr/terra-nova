import { engravings } from './world-fog-art.js'

export const paintChart = (gl) => {
const upload = (unit, sheet, filter) => {
gl.activeTexture(gl.TEXTURE0 + unit)
gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR)
if (!sheet) return
const sharper = gl.getExtension('EXT_texture_filter_anisotropic')
if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8)
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, sheet)
gl.generateMipmap(gl.TEXTURE_2D)
}
const atlas = (columns, rows, size, picks, widen) => {
const sheet = document.createElement('canvas')
sheet.width = size * columns
sheet.height = size * rows
const pen = sheet.getContext('2d', { willReadFrequently: true })
pen.fillStyle = '#000'
pen.fillRect(0, 0, sheet.width, sheet.height)
pen.strokeStyle = pen.fillStyle = '#fff'
pen.lineCap = pen.lineJoin = 'round'
const drawings = engravings(pen)
picks.forEach((pick, i) => {
pen.save()
pen.translate((i % columns + .5) * size, (Math.floor(i / columns) + .5) * size)
pen.scale(size / 256 * widen, size / 256 * widen)
drawings[pick]()
pen.restore()
})
return sheet
}
const size = localStorage.graphics === 'low' ? 256 : 512
upload(8, atlas(5, 4, size, Array.from({ length: 20 }, (_, i) => i), .96), gl.LINEAR_MIPMAP_LINEAR)
upload(10, atlas(2, 2, size * 2, [0, 4, 3, 5], .9), gl.LINEAR_MIPMAP_LINEAR)
const span = 64, plan = new Uint8Array(span * span * 4), cells = Array.from({ length: span * span }, (_, i) => i)
const spread = (i) => (Math.imul(i ^ i >>> 5, 2654435761) >>> 7) % 1009
const far = (q, r) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r))
const at = (q, r) => (r + span * 2) % span * span + (q + span * 2) % span
const around = (reach) => {
const steps = []
for (let q = -reach; q <= reach; q++) for (let r = -reach; r <= reach; r++) if (far(q, r) <= reach) steps.push([q, r])
return steps
}
cells.sort((a, b) => spread(a) - spread(b) || a - b)
const centres = []
for (const i of cells) {
const q = i % span, r = (i - q) / span
if (centres.some(([cq, cr]) => far((q - cq + span * 1.5) % span - span / 2, (r - cr + span * 1.5) % span - span / 2) < 8)) continue
for (const [dq, dr] of around(1)) plan.set([0, 0, centres.length % 4 + 1, (dr + 1) * 3 + dq + 1], at(q + dq, r + dr) * 4)
centres.push([q, r])
}
const ring = around(4), close = ring.filter(([q, r]) => far(q, r) === 1)
let drawn = 0
for (const i of cells) {
const q = i % span, r = (i - q) / span, held = (dq, dr) => plan[at(q + dq, r + dr) * 4]
if (plan[i * 4 + 2] || spread(i + 77) % 100 > 68 || close.filter(([dq, dr]) => held(dq, dr)).length > 3) continue
const taken = new Set(ring.map(([dq, dr]) => held(dq, dr)))
const free = Array.from({ length: 20 }, (_, k) => k + 1).filter((kind) => !taken.has(kind))
if (!free.length) continue
plan[i * 4] = free[(spread(i + 4099) + drawn++) % free.length]
plan[i * 4 + 1] = spread(i + 911) % 6
}
upload(9, null, gl.NEAREST)
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, span, span, 0, gl.RGBA, gl.UNSIGNED_BYTE, plan)
}

export const drawFog = (gl, use, programs, array, live) => {
const span = Math.min(64, Math.ceil(live.camera.away * 1.5) + 16)
if (live.farAt !== live.revealAt) paintFar(gl, live)
gl.bindVertexArray(array)
use(programs.mist); gl.drawArrays(gl.TRIANGLES, 0, 6)
gl.depthMask(true); gl.disable(gl.BLEND)
use(programs.plates); gl.uniform1f(programs.plates.places.u_span, span); gl.drawArraysInstanced(gl.TRIANGLES, 0, 84, span * span)
gl.depthMask(false); gl.enable(gl.BLEND)
use(programs.veil); gl.drawArrays(gl.TRIANGLES, 0, 6)
}

const paintFar = (gl, live) => {
const { tiles, near, q, r, radius, hexes } = live, size = radius * 2 + 3
const far = new Uint8Array(hexes).fill(12), queue = []
for (let h = 0; h < hexes; h++) if (tiles[h]) { far[h] = 0; queue.push(h) }
for (let i = 0; i < queue.length; i++) for (const n of near[queue[i]]) if (n >= 0 && far[n] > far[queue[i]] + 1) { far[n] = far[queue[i]] + 1; queue.push(n) }
const fresh = !live.farData, data = fresh ? new Uint8Array(size * size * 2).fill(12) : live.farData
for (let h = 0; h < hexes; h++) {
const at = ((r[h] + radius + 1) * size + q[h] + radius + 1) * 2
data[at] = fresh ? far[h] : data[at + 1]
data[at + 1] = far[h]
}
gl.activeTexture(gl.TEXTURE11)
gl.bindTexture(gl.TEXTURE_2D, live.farMap ??= gl.createTexture())
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2)
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, size, size, 0, gl.RG, gl.UNSIGNED_BYTE, data)
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
live.farData = data
live.farAt = live.revealAt
}

export const pickPlate = ([x, z], eye, { hexAt, tiles, near, X, Z, camera }) => {
const long = Math.hypot(eye[0] - camera.x, eye[2] - camera.z), toward = [(eye[0] - camera.x) / long, (eye[2] - camera.z) / long]
const behind = (next, from) => next >= 0 && (X[next] - X[from]) * toward[0] + (Z[next] - Z[from]) * toward[1] <= -.5
for (const y of [1.15, .95, .75, .56, .55, .36, .24, .16, .04]) {
const share = (y - .15) / (eye[1] - .15), hex = hexAt(x + (eye[0] - x) * share, z + (eye[2] - z) * share)
if (hex < 0 || tiles[hex]) continue
const close = near[hex].filter((n) => behind(n, hex)), beside = close.filter((n) => tiles[n]).length
const high = beside > 1 ? .24 : beside ? .36 : close.some((n) => near[n].some((m) => tiles[m] && behind(m, n))) ? .56 : near[hex].some((n) => tiles[n]) ? .75 : 1.15
if (y === high || y === { 1.15: .95, .75: .55, .56: .36, .36: .16, .24: .04 }[high]) return hex
}
}
