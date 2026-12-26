import { unit } from './models-base.js'

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

export const leaf = (p, { base, turn, rise, long, wide, droop, fold = .3, colour, tip = colour, cell = 0, roll = 0 }) => {
const rows = p.step ? 6 : 3, side = [-Math.sin(turn), roll, Math.cos(turn)], stations = []
let at = base
for (let i = 0; i <= rows; i++) {
const angle = rise - droop * (i / rows) ** 1.4, along = [Math.cos(turn) * Math.cos(angle), Math.sin(angle), Math.sin(turn) * Math.cos(angle)]
const up = [-Math.cos(turn) * Math.sin(angle), Math.cos(angle), -Math.sin(turn) * Math.sin(angle)]
const normal = unit([up[0] + Math.cos(turn) * .35, up[1] + .45, up[2] + Math.sin(turn) * .35]), v = i * 6 / rows
stations.push({ v, mid: at, normal, lit: .8 + .34 * Math.min(1, Math.max(0, at[1] / .2)) + .06 * (i / rows), edges: [-1, 1].map((k) => at.map((value, axis) => value + side[axis] * k * wide / 2 + up[axis] * fold * wide / 2)) })
at = at.map((value, axis) => value + along[axis] * long / rows)
}
for (let i = 0; i < rows; i++) {
const a = stations[i], b = stations[i + 1]
p.paint(i >= rows * 2 / 3 ? tip : colour)
for (const k of [0, 1]) {
const lit = [a.lit * (1.04 - .12 * k), a.lit * .92, b.lit * .92, b.lit * (1.04 - .12 * k)]
p.strip(cell, [a.mid, a.edges[k], b.edges[k]], [[0, a.v], [1, a.v], [1, b.v]], [a.normal, a.normal, b.normal], [lit[0], lit[1], lit[2]])
p.strip(cell, [a.mid, b.edges[k], b.mid], [[0, a.v], [1, b.v], [0, b.v]], [a.normal, b.normal, b.normal], [lit[0], lit[2], lit[3]])
}
}
}

const green = 0x5c9a14
const shade = (from, to, t) => [16, 8, 0].reduce((sum, at) => sum | Math.round((from >> at & 255) * (1 - t) + (to >> at & 255) * t) << at, 0)

export const bunch = (p, { top, end, girth, long, thick, hands, each, shades, turn = 0 }) => {
const axis = unit(end.map((v, i) => v - top[i])), side = unit(Math.abs(axis[1]) > .9 ? [axis[1], -axis[0], 0] : [-axis[2], 0, axis[0]])
const other = [axis[1] * side[2] - axis[2] * side[1], axis[2] * side[0] - axis[0] * side[2], axis[0] * side[1] - axis[1] * side[0]]
const rows = p.step ? hands : Math.ceil(hands / 2), count = p.step ? each : Math.ceil(each / 2), fat = p.step ? thick : thick * 1.7
p.paint(0x3c4c18); p.tube([[...top, girth * .25], [...mix(top, end, .5), girth * .42], [...end, girth * .2]], 5)
for (let h = 0; h < rows; h++) {
const t = (h + .25) / rows, spread = girth * (.72 + .36 * Math.sin((t * .8 + .12) * Math.PI)), centre = mix(top, end, t)
for (let i = 0; i < count; i++) {
const a = turn + (i + (h % 2) * .5) / count * Math.PI * 2 + Math.sin(h * 7 + i * 3) * .16
const out = side.map((v, k) => v * Math.cos(a) + other[k] * Math.sin(a)), length = long * (.86 + .28 * Math.abs(Math.sin(h * 5.1 + i * 2.3)))
const reach = (away, back) => centre.map((v, k) => v + out[k] * spread * away - axis[k] * length * back)
const skin = shades[Math.min(shades.length - 1, Math.max(0, Math.floor((t + Math.sin(i * 4.7 + h) * .12) * shades.length)))]
finger(p, [[.25, -.1, .55], [.95, .02, 1], [1.34, .42, .96], [1.34, .8, .6]].map(([away, back, size]) => [reach(away, back), fat * size]), reach(1.25, 1.04), out, [shade(skin, green, .55), skin, shade(skin, green, .12), shade(skin, green, .75), green])
}
}
}

const finger = (p, rings, end, out, colours) => {
const sides = p.step ? 5 : 3, use = p.step ? [0, 1, 2, 3] : [0, 2]
const loops = use.map((r, i) => {
const [centre, radius] = rings[r], along = unit(rings[use[Math.min(use.length - 1, i + 1)]][0].map((v, k) => v - rings[use[Math.max(0, i - 1)]][0][k]))
const u = unit(out.map((v, k) => v - along[k] * (out[0] * along[0] + out[1] * along[1] + out[2] * along[2])))
const w = [along[1] * u[2] - along[2] * u[1], along[2] * u[0] - along[0] * u[2], along[0] * u[1] - along[1] * u[0]]
return Array.from({ length: sides }, (_, n) => {
const a = n / sides * Math.PI * 2, normal = u.map((v, k) => v * Math.cos(a) + w[k] * Math.sin(a)), lit = .92 + .32 * Math.max(0, Math.cos(a)) + .1 * Math.max(0, normal[1])
return { at: centre.map((v, k) => v + normal[k] * radius), normal, hex: [16, 8, 0].reduce((sum, at) => sum | Math.min(255, Math.round((colours[r] >> at & 255) * lit)) << at, 0) }
})
})
const face = (a, b, c) => p.hued([a.at, b.at, c.at], [a.normal, b.normal, c.normal], [a.hex, b.hex, c.hex])
const tip = { at: end, normal: unit(end.map((v, k) => v - rings[3][0][k])), hex: colours[4] }
for (let n = 0; n < sides; n++) {
const m = (n + 1) % sides
for (let i = 1; i < loops.length; i++) { face(loops[i - 1][n], loops[i - 1][m], loops[i][m]); face(loops[i - 1][n], loops[i][m], loops[i][n]) }
face(loops[loops.length - 1][n], loops[loops.length - 1][m], tip)
}
}
