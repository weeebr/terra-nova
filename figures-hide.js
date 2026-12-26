import { add, sub, mul, cross, dot, unit } from './kit.js'

export const spline = (list, fine) => list.flatMap((row, i) => {
if (i === list.length - 1) return [row]
const before = list[Math.max(0, i - 1)], next = list[i + 1], after = list[Math.min(list.length - 1, i + 2)]
return Array.from({ length: fine }, (_, k) => {
const t = k / fine
return row.map((v, j) => .5 * (2 * v + (next[j] - before[j]) * t + (2 * before[j] - 5 * v + 4 * next[j] - after[j]) * t * t + (3 * v - before[j] - 3 * next[j] + after[j]) * t * t * t))
})
})

export const hull = (m, stations, { sides, colour, bulge, knot, piece, flat = .84, side = 0 }) => {
const centres = stations.map(([za, ya, zb, yb]) => [side, (ya + yb) / 2, (za + zb) / 2])
m.begin(centres)
m.piece = piece ?? m.piece
centres.slice(1).forEach((c, i) => m.solid(centres[i], c, (stations[i][4] + stations[i + 1][4]) / 2 + .01))
const rows = stations.map(([za, ya, , , wide], i) => {
const c = centres[i]
return Array.from({ length: sides }, (_, k) => {
const a = k / sides * Math.PI * 2, along = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** flat, across = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** flat
const p = [side, c[1] + (ya - c[1]) * along, c[2] + (za - c[2]) * along]
p[0] += wide * across * (bulge ? bulge(p) : 1)
if (!knot) return p
const swell = knot(p)
return p.map((v, j) => c[j] + (v - c[j]) * swell)
})
})
const last = rows.length - 1, half = Math.floor(sides / 4), mid = Math.floor(last / 2)
const facing = (i, j) => cross(sub(rows[i][(j + 1) % sides], rows[i][(j - 1 + sides) % sides]), sub(rows[Math.min(last, i + 1)][j], rows[Math.max(0, i - 1)][j]))
const flip = dot(facing(mid, half), sub(rows[mid][half], centres[mid])) < 0
const caps = [rows[0].map(() => centres[0]), ...rows, rows[0].map(() => centres[last])]
m.grid(caps, { closed: true, flip, colour: (p, u) => colour(p, u) })
}

export const lock = (m, path, width, normal, variant, colour, spread = [.8, 1, 1.05, .9]) => {
m.paint(colour, 'hair')
m.ribbon(path.map((p, i) => [sub(p, mul(width, spread[i])), add(p, mul(width, spread[i]))]), unit(normal), variant)
}
