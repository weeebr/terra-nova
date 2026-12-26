import { shape, seeded } from './models-base.js'
import { earth, rubble } from './models-lode.js'

const clean = (p, hex) => p.paint(hex, 'lode', 0)

const tuft = (p, x, z, size, seed, y = 0) => {
if (!p.step) return
const rand = seeded(seed)
for (let i = 0; i < 7; i++) {
const a = i * 2.4 + seed, fx = x + Math.cos(a) * size * .6 * rand(i), fz = z + Math.sin(a) * size * .6 * rand(i + 3), wide = size * .16
p.paint([0x6f8a3e, 0x86994a, 0x5d7836][i % 3])
p.face3([fx - wide, y, fz], [fx + wide, y, fz], [fx + (rand(i + 5) - .5) * size, y + size * (.7 + rand(i + 7) * .7), fz + (rand(i + 9) - .5) * size * .6], [0, .6, 1])
}
}

const bed = (p, rock, x, z, wide, deep, thick, y, tilt, turn, seed) => {
const rand = seeded(seed), sides = p.step ? 9 : 6, cos = Math.cos(turn), sin = Math.sin(turn)
const outline = Array.from({ length: sides }, (_, i) => {
const a = (i + (rand(i) - .5) * .75) / sides * Math.PI * 2, far = .76 + .42 * rand(i + 20), c = Math.cos(a), s = Math.sin(a)
return [Math.sign(c) * Math.abs(c) ** .65 * far * wide / 2, Math.sign(s) * Math.abs(s) ** .65 * far * deep / 2]
})
const ring = (up, out, k) => outline.map(([u, v], i) => {
const a = u * out * (1 + .14 * (rand(i + k) - .5)), b = v * out * (1 + .14 * (rand(i + k + 40) - .5)), px = x + a * cos + b * sin, pz = z + b * cos - a * sin
return [px, y + up * thick + (px - x) * tilt[0] + (pz - z) * tilt[1] + (up > .5 ? (rand(i + 60) - .5) * thick * .35 : 0), pz]
})
const rows = p.step ? [ring(-.04, .84, 1), ring(.24, 1.03, 2), ring(.84, .99, 3), ring(1, .9, 4)] : [ring(-.04, .9, 1), ring(.92, 1, 3)]
const mid = [x, y + thick * 1.04, z]
for (let i = 0; i < sides; i++) {
const j = (i + 1) % sides, out = [rows[1][i][0] + rows[1][j][0] - 2 * x, .001, rows[1][i][2] + rows[1][j][2] - 2 * z]
for (let r = 1; r < rows.length; r++) {
clean(p, r === 1 && p.step ? rock.shade : r === 3 ? rock.edge : rock.faces[i % rock.faces.length])
p.face3(rows[r - 1][i], rows[r - 1][j], rows[r][j], out); p.face3(rows[r - 1][i], rows[r][j], rows[r][i], out)
}
clean(p, rock.top[i % 3 ? 0 : 1]); p.face3(rows[rows.length - 1][i], rows[rows.length - 1][j], mid, [0, 1, 0])
}
}

const rock = { faces: [0xb0a68d, 0x978d76, 0xbfb59b], shade: 0x514b3e, edge: 0xd9d0b8, top: [0xddd4bb, 0xcbc1a7] }
const soil = 0x9b9276

const outcrops = [
[[-.05, -.04, .34, .2, .055, 0, .1, 3], [-.11, -.06, .2, .16, .038, .052, .2, 7], [.035, -.05, .15, .15, .07, .045, -.3, 11], [-.1, -.075, .17, .12, .06, .09, .35, 17], [-.135, -.085, .1, .09, .036, .148, .1, 23], [.15, .0, .14, .13, .07, 0, .7, 29], [.16, -.01, .09, .09, .035, .066, .2, 31]],
[[.02, -.05, .36, .18, .04, 0, -.15, 41], [-.08, -.06, .15, .15, .085, .032, .1, 43], [.08, -.065, .19, .14, .045, .034, -.25, 47], [.09, -.075, .15, .11, .07, .072, .05, 53], [.07, -.08, .1, .08, .03, .14, -.4, 59], [-.18, .02, .1, .1, .05, 0, .5, 61]],
[[-.01, -.04, .3, .22, .07, 0, .3, 71], [-.04, -.07, .24, .15, .034, .066, .15, 73], [-.07, -.085, .16, .12, .065, .095, -.2, 79], [.11, -.01, .13, .13, .036, .066, .5, 83], [.17, .05, .1, .09, .045, 0, .9, 89]],
]

const fallen = [[-.19, .11, .13, .085, .03, .5, 101], [.09, .14, .1, .075, .025, -.3, 103], [.23, .1, .065, .055, .035, .9, 107]]

const tilt = [.16, -.07]

const bumps = [[0, -.17, .29, .25], [-.21, -.05, .18, .19], [.2, -.08, .18, .175], [-.29, .03, .1, .09], [.28, .02, .11, .09]]
const levels = [[.045, -.155, .14, .052], [-.012, -.14, .12, .104], [-.07, -.12, .1, .156]]
const noise = (x, z) => Math.sin(x * 41 + z * 17) * .5 + Math.sin(z * 53 - x * 23 + 2) * .3 + Math.sin((x + z) * 97 + 1) * .2

const natural = (x, z) => {
let h = 0
for (const [cx, cz, reach, high] of bumps) { const d = Math.hypot(x - cx, z - cz) / reach; if (d < 1) h = Math.max(h, high * (1 - d * d) ** .55) }
if (h <= 0) return -.025
h += noise(x * 1.3, z * 1.3) * .018
return h + Math.sin(h * 130) * .0055 - .012
}

const quarried = (x, z) => {
if (z > levels[0][0]) return x > levels[0][1] && x < levels[0][2] ? .004 : null
for (let i = 2; i >= 0; i--) { const [front, left, right, high] = levels[i]; if (z <= front && x > left && x < right) return z < -.135 && i === 2 ? null : high }
return null
}

const lines = (from, to, step, cuts) => {
const out = [...cuts.flatMap((c) => [c - .0012, c + .0012])]
for (let v = from; v <= to + 1e-6; v += step) if (cuts.every((c) => Math.abs(c - v) > step * .45)) out.push(v)
return out.sort((a, b) => a - b)
}

const hill = (p) => {
const step = p.step ? .029 : .085
const xs = lines(-.37, .37, step, levels.flatMap((l) => [l[1], l[2]])), zs = lines(-.42, .13, step, [...levels.map((l) => l[0]), -.135])
const at = (x, z) => {
const h = natural(x, z), flat = quarried(x, z)
if (flat !== null && flat < h) return [x, flat, z]
const sharp = levels.some((l) => (Math.abs(x - l[1]) < .02 || Math.abs(x - l[2]) < .02) && z < l[0] + .02 && z > -.17) || (x > -.19 && x < .17 && z > -.16 && z < .065)
return sharp ? [x, h, z] : [x + noise(z * 3, x * 3) * .011, h, z + noise(x * 3 + 5, z * 3) * .011]
}
for (let r = 0; r < zs.length - 1; r++) for (let c = 0; c < xs.length - 1; c++) {
const corners = [at(xs[c], zs[r]), at(xs[c + 1], zs[r]), at(xs[c + 1], zs[r + 1]), at(xs[c], zs[r + 1])]
for (const [i, tri] of [[corners[0], corners[1], corners[2]], [corners[0], corners[2], corners[3]]].entries()) {
if (tri.every((v) => v[1] < 0)) continue
const mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, mz = (tri[0][2] + tri[1][2] + tri[2][2]) / 3, my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3
const u = tri[1].map((v, k) => v - tri[0][k]), w = tri[2].map((v, k) => v - tri[0][k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
const up = Math.abs(n[1]) / (Math.hypot(...n) || 1), worked = quarried(mx, mz), isCut = worked !== null && worked < natural(mx, mz) + .006
const qx = (xs[c] + xs[c + 1]) / 2, qz = (zs[r] + zs[r + 1]) / 2, patch = noise(qx * 1.1 + 3, qz * 1.1)
const back = up < .6 && Math.abs(mz - levels[2][0] + .065) < .003 && mx > levels[2][1] && mx < levels[2][2]
if (isCut || back) clean(p, up < .6 ? [0xe6dabc, 0xded1b2][(c >> 1) % 2] : [0xc9bd9f, 0xc0b496][(c + i) % 2])
else if (up > .45 && my > .11 && patch > .05) p.paint(patch > .45 ? 0x74844a : 0x838f55)
else if (my < .02) clean(p, 0x8a8168)
else clean(p, [0x948b76, 0x857d6a, 0xa39a83][Math.floor(Math.abs(noise(qx * 1.4, qz * 1.4)) * 4) % 3])
p.face3(...tri, [0, 1, 0])
}
}
}

const toolMarks = (p) => {
if (!p.step) return
const rand = seeded(8), back = levels[2]
for (const [i, [front, left, right, high]] of [...levels, [back[0] - .065, back[1], back[2], .23]].entries()) {
const low = i ? levels[i - 1][3] : .004
for (let x = left + .012; x < right - .008; x += .023) {
const top = Math.min(high, natural(x, front)) - .004, z = front + .0034, foot = low + .004 + rand(x * 90) * .012
if (top - foot < .012) continue
p.paint(0xbfb193); p.face3([x - .0011, foot, z], [x + .0011, foot, z], [x + .0011, top, z], [0, 0, 1]); p.face3([x - .0011, foot, z], [x + .0011, top, z], [x - .0011, top, z], [0, 0, 1])
}
if (i < 3) for (let x = left; x < right - .03; x += .085) {
const top = Math.min(high, natural(x + .03, front))
if (top < low + .02) continue
p.paint(0xf4ead0); p.box(x + .04, top - .004, front - .002, .072, .006, .01)
}
}
}

const hewn = (p, x, z, wide, high, deep, turn, y = 0) => p.at(x, y, z, turn, 1, () => {
clean(p, 0xd9cdb0); p.box(0, -.012, 0, wide, high + .012, deep, .95)
clean(p, 0xeee3c8); p.box(0, high, 0, wide * .9, .004, deep * .9)
})

export const modelsStone = {
...Object.fromEntries(outcrops.map((beds, v) => ['stoneCrag' + v, shape((p) => {
p.lean()
earth(p, soil, .01, .03, .34, v + 1)
p.at(0, 0, 0, .15, 1.12, () => {
for (const [x, z, wide, deep, thick, y, turn, seed] of beds) bed(p, rock, x, z, wide, deep, thick, y + x * tilt[0] * .4, tilt, turn, seed + v)
for (const [x, z, wide, deep, thick, turn, seed] of p.step ? fallen.slice(v === 1 ? 1 : 0) : []) bed(p, rock, v === 2 ? -x : x, z, wide, deep, thick, .004, [.3, -.15], turn + v, seed)
})
if (p.step) rubble(p, [{ ...rock, kind: 'lode', other: 0 }], 16, 0, .08, .34, .2, .02, v + 2)
for (const [i, [x, z]] of [[-.27, .0], [-.12, .11], [.04, .09], [.24, -.04], [.2, .17], [-.23, -.12], [.11, -.17]].entries()) tuft(p, x, z, .036 + (i % 3) * .008, i + v * 9)
})])),
stoneLumps: shape((p) => { p.lean(); for (const [x, z, wide, deep, thick, turn, seed] of [[-.07, 0, .12, .09, .04, .3, 3], [.04, -.01, .1, .085, .055, 1.2, 8], [-.01, .06, .07, .055, .028, -.4, 13], [.1, .07, .055, .045, .025, .7, 19]].slice(0, p.step ? 4 : 2)) bed(p, rock, x, z, wide, deep, thick, .004, [.22, -.12], turn, seed) }),
stoneFace: shape((p) => {
p.lean()
earth(p, soil, 0, .03, .33, 4)
hill(p)
toolMarks(p)
hewn(p, -.12, .1, .085, .048, .056, .35); hewn(p, -.055, .125, .07, .044, .05, -.2); hewn(p, -.095, .11, .072, .04, .05, .1, .046)
hewn(p, .06, .08, .09, .046, .056, -.5); hewn(p, -.06, .02, .075, .036, .045, .15, .002)
rubble(p, [{ ...rock, kind: 'lode', other: 0 }], 22, .03, .11, .2, .08, .018, 9)
rubble(p, [{ ...rock, kind: 'lode', other: 0 }], 9, -.27, .08, .08, .06, .03, 12)
rubble(p, [{ ...rock, kind: 'lode', other: 0 }], 9, .27, .04, .08, .07, .03, 15)
for (const [i, [x, z]] of [[-.3, .11], [.32, .09], [-.33, -.05], [.33, -.11], [-.2, .15]].entries()) tuft(p, x, z, .034, i + 3)
}),
}
