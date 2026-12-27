import { engravings } from './world-fog-art.js'
import { ocean, coast, lake, desert, mountains } from './world-tables.js'

export const paintChart = (gl) => {
const upload = (unit, sheet) => {
gl.activeTexture(gl.TEXTURE0 + unit)
gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
const sharper = gl.getExtension('EXT_texture_filter_anisotropic')
if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 8)
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, sheet)
gl.generateMipmap(gl.TEXTURE_2D)
}
const atlas = (columns, rows, size, picks, widen, fine) => {
const sheet = document.createElement('canvas')
sheet.width = size * columns
sheet.height = size * rows
const pen = sheet.getContext('2d', { willReadFrequently: true })
pen.fillStyle = '#000'
pen.fillRect(0, 0, sheet.width, sheet.height)
pen.strokeStyle = pen.fillStyle = '#fff'
pen.lineCap = pen.lineJoin = 'round'
const drawings = engravings(pen, fine)
picks.forEach((pick, i) => {
pen.save()
pen.translate((i % columns + .5) * size, (Math.floor(i / columns) + .5) * size)
pen.scale(size / 256 * widen, size / 256 * widen)
drawings[pick]()
pen.restore()
})
return sheet
}
const size = localStorage.graphics === 'low' ? 256 : 384
upload(8, atlas(5, 4, size, Array.from({ length: 20 }, (_, i) => i), .96, 1))
upload(10, atlas(4, 2, size * 1.5, [0, 5, 1, 20, 21, 22, 7, 14], .9, .55))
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
const { tiles, near, q, r, radius, hexes } = live, half = radius + 25, size = half * 2 + 1
const [wet, dry] = [true, false].map((sea) => {
const steps = new Uint8Array(hexes).fill(9), queue = []
for (let h = 0; h < hexes; h++) if (tiles[h] && (tiles[h].terrain === ocean || tiles[h].terrain === coast) === sea) { steps[h] = 0; queue.push(h) }
for (let i = 0; i < queue.length; i++) {
const next = steps[queue[i]] + 1
if (next < 10) for (const n of near[queue[i]]) if (n >= 0 && steps[n] > next) { steps[n] = next; queue.push(n) }
}
return steps
})
const patches = live.patches ??= layPatches(size, live.seed)
const fresh = !live.farData, data = fresh ? new Uint8Array(size * size * 2) : live.farData
if (fresh) patches.forEach((patch, i) => data.fill(128 - patch * 127, i * 2, i * 2 + 2))
for (let h = 0; h < hexes; h++) {
const cell = (r[h] + half) * size + q[h] + half, at = cell * 2, closest = Math.min(wet[h], dry[h])
const blue = wet[h] === 1 ? 1 : wet[h] === 2 ? .42 : 0, patch = closest < 5 ? 0 : patches[cell]
const brown = [.9, .9, .9, .85, .7, .5, .3, .15][closest] ?? 0
const tone = Math.round(128 - (blue || patch || -brown) * 127)
data[at] = fresh ? tone : data[at + 1]
data[at + 1] = tone
}
place(gl, 11, live.farMap ??= gl.createTexture(), gl.RG8, gl.RG, size, data)
live.farData = data
live.farAt = live.revealAt
const { plan, carriers, centres } = live.layout ??= layPlan(live)
const shown = (h) => {
if (!live.charted) return false
const [x, y, w] = live.project(Math.sqrt(3) * (q[h] + r[h] / 2), 1, 1.5 * r[h])
return w > 0 && x > 0 && y > 0 && x < gl.canvas.clientWidth && y < gl.canvas.clientHeight
}
const signs = { Deer: 3, Furs: 3, Horses: 6, Cattle: 16, Ivory: 19, Wheat: 10, Maize: 10, Rice: 10, Grapes: 13, Fish: 4, Crabs: 17, Whales: 5, Forest: 8, Rainforest: 18, Oasis: 18 }
const grounds = { [ocean]: [15], [coast]: [15], [lake]: [15], [desert]: [11, 12], [mountains]: [1, 9] }
let seen = new Int32Array(hexes), wider = new Int32Array(hexes)
for (let h = 0; h < hexes; h++) if (tiles[h]) {
const { terrain, resource, feature, hills } = tiles[h]
for (const sign of [signs[live.rules.resources[resource]?.name], signs[live.rules.features[feature]?.name], ...grounds[terrain] ?? [], hills && 1]) if (sign) seen[h] |= 1 << sign
}
for (let i = 0; i < 3; i++, [seen, wider] = [wider, seen]) for (let h = 0; h < hexes; h++) {
let all = seen[h]
for (const n of near[h]) if (n >= 0) all |= seen[n]
wider[h] = all
}
const patchAt = (h) => patches[(r[h] + half) * size + q[h] + half]
const deep = (h) => h < 0 || Math.min(wet[h], dry[h]) > 3
const reach = (h) => h >= 0 && wet[h] === 1 ? 'sea' : !deep(h) ? 'land' : h < 0 || !patchAt(h) ? 'far' : patchAt(h) > 0 ? 'sea' : 'land'
let drawn = !live.planMap
for (const big of centres) {
if (big.kind !== undefined && big.h >= 0 && shown(big.h)) continue
const known = seen[big.h] ?? 0, shows = [[], [signs.Whales], [1], [signs.Horses], [signs.Deer, signs.Forest], [11, 12]]
const fits = deep(big.h) ? [0, 1, 2, 3, 4, 5, 6, 7] : [1, 2, 3, 4, 5].filter((cell) => shows[cell].some((sign) => known & 1 << sign))
big.kind = fits.length ? fits[big.pick % fits.length] + 1 : [1, 7, 8][big.pick % 3]
drawn ||= plan[big.parts[0][0] * 4 + 2] !== big.kind
for (const [i, part] of big.parts) plan.set([0, 0, big.kind, big.kind ? part : 0], i * 4)
}
const guests = [2, 7, 14], far = [1, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19]
const free = carriers.filter((c) => !c.kind || c.h >= 0 && !tiles[c.h] && !shown(c.h))
for (const c of free) c.kind = 0
for (const c of free) {
const kind = reach(c.h), found = far.filter((sign) => (deep(c.h) || seen[c.h] & 1 << sign) && (kind === 'far' || (kind === 'sea') === [4, 5, 15, 17].includes(sign)))
const set = c.pick % 100 < 14 ? guests : found.length ? found : kind === 'sea' ? [15] : [8, 1], start = (c.pick >>> 8) % set.length
let apart = 3
c.kind = -1
for (let k = 0; k < set.length && apart < 7; k++) {
const mark = set[(start + k) % set.length] + 1, nearest = Math.min(7, ...c.close.filter(([o]) => o.kind === mark).map(([, far]) => far))
if (nearest > apart) { apart = nearest; c.kind = mark }
}
drawn ||= plan[c.i * 4] !== Math.max(0, c.kind)
plan[c.i * 4] = Math.max(0, c.kind)
}
if (drawn) place(gl, 9, live.planMap ??= gl.createTexture(), gl.RGBA8, gl.RGBA, 128, plan)
gl.activeTexture(gl.TEXTURE9)
gl.bindTexture(gl.TEXTURE_2D, live.planMap)
live.charted = tiles.some(Boolean)
}

const place = (gl, unit, texture, inner, format, size, data) => {
gl.activeTexture(gl.TEXTURE0 + unit)
gl.bindTexture(gl.TEXTURE_2D, texture)
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2)
gl.texImage2D(gl.TEXTURE_2D, 0, inner, size, size, 0, format, gl.UNSIGNED_BYTE, data)
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
}

const noise = (seed) => {
const dice = (a, b) => { let x = Math.imul(a + 101, 374761393) ^ Math.imul(b + 103, 668265263) ^ Math.imul(seed + 41, 1274126177); x = Math.imul(x ^ x >>> 13, 1103515245); return ((x ^ x >>> 16) >>> 0) / 4294967296 }
return (x, z) => {
const a = Math.floor(x), b = Math.floor(z), u = (x - a) ** 2 * (3 - 2 * (x - a)), v = (z - b) ** 2 * (3 - 2 * (z - b))
return (dice(a, b) * (1 - u) + dice(a + 1, b) * u) * (1 - v) + (dice(a, b + 1) * (1 - u) + dice(a + 1, b + 1) * u) * v
}
}

const layPatches = (size, seed) => {
const smooth = noise(seed)
const patches = Int8Array.from({ length: size * size }, (_, i) => {
const r = Math.floor(i / size) - (size - 1) / 2, x = Math.sqrt(3) * (i % size - (size - 1) / 2 + r / 2), z = 1.5 * r, level = smooth(x / 4.4, z / 4.4) * .74 + smooth(x / 1.9 + 57, z / 1.9) * .26
return level > .69 ? 1 : level < .31 ? -1 : 0
})
const sorted = new Set()
for (let i = 0; i < patches.length; i++) if (patches[i] && !sorted.has(i)) {
const patch = [i]
sorted.add(i)
for (let k = 0; k < patch.length; k++) for (const by of [1, -1, size, -size, size - 1, 1 - size]) {
const next = patch[k] + by
if (patches[next] === patches[i] && !sorted.has(next)) { sorted.add(next); patch.push(next) }
}
for (const cell of patch.slice(patch.length < 4 ? 0 : 12)) patches[cell] = 0
}
return patches
}

const layPlan = ({ q, r, hexes, seed }) => {
const span = 128, plan = new Uint8Array(span * span * 4), cells = Array.from({ length: span * span }, (_, i) => i)
const dice = (i, salt) => { let x = Math.imul(i + 1, 374761393) ^ Math.imul(seed + salt, 668265263); x = Math.imul(x ^ x >>> 13, 1103515245); return (x ^ x >>> 16) >>> 0 }
const at = (a, b) => (b + span) % span * span + (a + span) % span
const step = (i, [a, b]) => at(i % span + a, Math.floor(i / span) + b)
const around = (reach) => {
const steps = []
for (let a = -reach; a <= reach; a++) for (let b = -reach; b <= reach; b++) if (Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)) <= reach) steps.push([a, b])
return steps
}
const inside = new Int32Array(span * span).fill(-1)
for (let h = 0; h < hexes; h++) inside[at(q[h], r[h])] = h
const taken = new Set(), centres = [], wide = around(9)
for (const i of [...cells].sort((a, b) => dice(a, 5) - dice(b, 5))) {
if (taken.has(i)) continue
for (const by of wide) taken.add(step(i, by))
if (dice(i, 41) % 5) centres.push({ h: inside[i], pick: centres.length, parts: around(1).map((by) => [step(i, by), (by[1] + 1) * 3 + by[0] + 1]) })
}
const held = new Set(centres.flatMap((big) => around(2).map((by) => step(big.parts[3][0], by))))
const value = cells.map((i) => dice(i, 11)), ring = around(1), found = new Map(), smooth = noise(seed + 7)
const chance = (i) => .08 + 1.15 * smooth((i % span + Math.floor(i / span) / 2) / 3.7, Math.floor(i / span) * .866 / 3.7) ** 2
for (const i of [...cells].sort((a, b) => value[a] - value[b])) if (!held.has(i) && dice(i, 47) / 4294967296 < chance(i) && !ring.some((by) => found.has(step(i, by)))) {
found.set(i, { i, h: inside[i], pick: dice(i, 23), close: [] })
plan[i * 4 + 1] = dice(i, 31) % 256
}
const reach = around(6)
for (const [i, c] of found) for (const by of reach) { const o = found.get(step(i, by)); if (o && o !== c) c.close.push([o, Math.max(Math.abs(by[0]), Math.abs(by[1]), Math.abs(by[0] + by[1]))]) }
return { plan, centres, carriers: [...found.values()].sort((a, b) => value[a.i] - value[b.i]) }
}

export const pickPlate = ([x, z], eye, { hexAt, tiles }) => {
const over = hexAt(x, z)
if (over < 0 || tiles[over]) return
const share = -.37 / (eye[1] - .15), hex = hexAt(x + (eye[0] - x) * share, z + (eye[2] - z) * share)
if (hex >= 0 && !tiles[hex]) return hex
}
