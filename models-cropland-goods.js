import { unit, seeded } from './models-base.js'
import { add } from './models-cropland-plants.js'

const turnAbout = (way, lean) => ({ along: unit([Math.cos(way), -lean[0] * Math.cos(way) - lean[1] * Math.sin(way), Math.sin(way)]), across: unit([-Math.sin(way), lean[0] * Math.sin(way) - lean[1] * Math.cos(way), Math.cos(way)]), up: unit([lean[0], 1, lean[1]]) })

const lathe = (p, [cx, cy, cz], rows, sides, warp = (angle, row) => 1, wrinkle = 0) => {
const ring = rows.map(([y, r, shade], j) => {
const [y0, r0] = rows[Math.max(0, j - 1)], [y1, r1] = rows[Math.min(rows.length - 1, j + 1)]
return Array.from({ length: sides }, (_, n) => {
const a = n / sides * Math.PI * 2, far = r * warp(a, j)
return { at: [cx + Math.cos(a) * far, cy + y + Math.sin(a * 4 + j) * wrinkle, cz + Math.sin(a) * far], normal: unit([Math.cos(a) * (y1 - y0), r0 - r1, Math.sin(a) * (y1 - y0)]), shade: n % 2 ? shade - (shade >> 3 & 0x1f1f1f) : shade }
})
})
for (let j = 1; j < ring.length; j++) for (let n = 0; n < sides; n++) {
const a = ring[j - 1][n], b = ring[j - 1][(n + 1) % sides], c = ring[j][(n + 1) % sides], d = ring[j][n]
for (const [u, v, w] of [[a, b, c], [a, c, d]]) p.hued([u.at, v.at, w.at], [u.normal, v.normal, w.normal], [u.shade, v.shade, w.shade])
}
}

export const bean = (p, at, long, way, lean, fine = true) => {
const { along, across, up } = turnAbout(way, lean), wide = long * .76, high = long * .4
const length = fine ? [-1, -.8, 0, .8, 1] : p.step ? [-1, -.76, 0, .76, 1] : [-1, 0, 1], girth = fine ? [-1, -.66, -.26, -.07, .07, .26, .66, 1] : p.step ? [-1, -.58, -.13, .13, .58, 1] : [-1, -.3, -.1, .1, .3, 1]
const point = (u, v) => {
const swell = Math.sqrt(1 - u * u * .94), rise = Math.sqrt(Math.max(0, 1 - v * v * .9)) * swell * (Math.abs(v) < .2 ? .5 : 1)
const s = u * long / 2, t = v * wide / 2 * swell + (Math.abs(v) < .5 ? Math.sin(u * 2.8) * wide * .09 : 0)
return { at: at.map((c, k) => c + along[k] * s + across[k] * t + up[k] * high * rise), normal: unit(up.map((c, k) => c * (.45 + rise * .5) + across[k] * v * .9 + along[k] * u * .5)) }
}
const grid = length.map((u) => girth.map((v) => point(u, v)))
for (let i = 1; i < grid.length; i++) for (let j = 1; j < girth.length; j++) {
const middle = Math.abs(girth[j] + girth[j - 1]) / 2
const corners = [grid[i - 1][j - 1], grid[i - 1][j], grid[i][j], grid[i][j - 1]]
const shades = [j - 1, j, j, j - 1].map((k) => fine && p.step > 1 && middle < .05 ? 0xc89050 : middle < .2 ? 0x180800 : Math.abs(girth[k]) === 1 ? 0x2c1202 : 0x7c3e04)
for (const three of [[0, 1, 2], [0, 2, 3]]) p.hued(three.map((k) => corners[k].at), three.map((k) => corners[k].normal), three.map((k) => shades[k]))
}
}

const sack = (p, x, z, r, high, seed, beans) => {
const roll = seeded(seed), phase = roll(1) * 6, fine = p.step > 1, sides = fine ? 12 : p.step ? 10 : 6, keep = (rows) => p.step ? rows : rows.filter((_, i) => i % 3 === 0 || i === rows.length - 1)
const slump = (a, j) => 1 + Math.sin(a * 3 + phase) * .07 + Math.sin(a * 5 - phase + j) * (j < 5 ? .045 : .02)
lathe(p, [x, -.008, z], keep([[0, r * .8, 0x503818], [high * .12, r * 1.16, 0x8c6c38], [high * .38, r * 1.2, 0xb08c4c], [high * .42, r * 1.18, 0xb08c4c], [high * .421, r * 1.18, 0x643418], [high * .6, r * 1.02, 0x643418], [high * .601, r * 1.02, 0xb08c4c], [high * .72, r * .955, 0xa88444], [high * .9, r * .94, 0xb89454], [high, r * 1.04, 0xc4a060]]), sides, slump)
lathe(p, [x, -.008, z], keep([[high - .004, r * 1.04, 0x74501c], [high + .006, r * 1.2, 0xc09c5c], [high + .024, r * 1.14, 0xe0c080], [high + .022, r * .98, 0xb89454], [high + .004, r * .9, 0x442c0c]]), sides, slump, .006)
const mound = high * .34, floor = high + .002
lathe(p, [x, floor, z], keep([[0, r * .96, 0x341602], [mound * .6, r * .66, 0x542604], [mound * .92, r * .3, 0x643006], [mound, .001, 0x683206]]), p.step ? 8 : 6)
const count = fine ? beans : p.step ? Math.ceil(beans * .6) : 1
for (let i = 0; i < count; i++) {
const far = Math.sqrt((i + .25) / count) * .9, a = i * 2.39996 + phase, dx = Math.cos(a) * far, dz = Math.sin(a) * far
bean(p, [x + dx * r, floor + mound * (1 - far * far * .9) - .008, z + dz * r], fine ? .068 : p.step ? .084 : .095, roll(i + 7) * 6.3, [dx * .5 + (roll(i + 9) - .5) * .3, dz * .5 + (roll(i + 11) - .5) * .3 + .12], fine)
}
}

export const goods = {
coffeeGoods: (p) => {
p.paint(0xc8b07c)
sack(p, -.005, -.085, .105, .15, 3, 11)
sack(p, -.172, .045, .096, .108, 8, 11)
sack(p, .158, .055, .09, .092, 5, 9)
p.paint(0x8c4a06)
for (const [x, z, long, way] of [[-.095, .185, .1, .5], [.028, .205, .11, -.7], [.135, .19, .092, .9]]) bean(p, [x, -.002, z], long, way, [0, .32], p.step > 0)
if (p.step) for (const [i, [x, z]] of [[-.03, .15], [-.165, .172], [-.025, .235], [.07, .142], [.205, .165], [.045, .1], [-.045, .098]].entries()) bean(p, [x, -.002, z], .056, i * 2.2, [0, .2], p.step > 1)
},
coffeeMat: (p) => {
p.paint(0xd8b878); p.box(0, -.006, 0, .15, .014, .105)
p.paint(0xa87838); for (const side of [-1, 1]) { p.box(0, -.006, side * .052, .158, .022, .008); p.box(side * .075, -.006, 0, .008, .022, .105) }
const count = p.step > 1 ? 15 : p.step ? 12 : 3
for (let i = 0; i < count; i++) bean(p, add([-.056, .009, -.028], [(i % 5) * .029 + (i * .618 % 1) * .006, 0, Math.floor(i / 5) * .0227 + (i * .414 % 1) * .006]), p.step ? .021 : .032, i * 2.4, [0, 0], false)
},
}
