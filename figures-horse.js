import { rgb, add, sub, mul, mix, cross, dot, unit, smooth, noise } from './kit.js'
import { scale } from './figures-base.js'

const tall = 1.5
const trunk = [
[-.5, .86, -.49, .66, .05], [-.47, .945, -.475, .565, .14], [-.36, 1.0, -.37, .52, .19], [-.24, .985, -.25, .555, .175],
[-.09, .925, -.09, .555, .165], [.06, .915, .06, .5, .185], [.19, .94, .2, .475, .185], [.31, 1.015, .31, .47, .17],
[.41, .955, .43, .5, .17], [.49, .86, .52, .56, .135], [.53, .78, .545, .64, .06],
]
const skull = [[-.035, .025, .025, .035], [.0, .066, .07, .07], [.065, .08, .125, .082], [.135, .078, .12, .08], [.215, .062, .078, .058], [.3, .05, .056, .043], [.365, .05, .06, .05], [.42, .046, .055, .05], [.452, .022, .028, .03]]
const forelegs = [
[.42, .71, .2, .7, .06], [.425, .6, .245, .6, .066], [.395, .49, .285, .48, .045], [.362, .36, .31, .36, .029], [.38, .295, .3, .29, .034],
[.353, .24, .312, .235, .022], [.353, .115, .312, .11, .021], [.372, .078, .298, .072, .031], [.372, .046, .335, .04, .023], [.392, .036, .325, .03, .03],
]
const hindlegs = [
[-.24, .84, -.5, .82, .07], [-.215, .66, -.49, .64, .085], [-.29, .5, -.475, .5, .052], [-.37, .39, -.495, .385, .029], [-.39, .32, -.535, .31, .033],
[-.425, .25, -.482, .245, .022], [-.42, .115, -.465, .11, .021], [-.4, .078, -.472, .072, .031], [-.388, .046, -.43, .04, .023], [-.37, .036, -.438, .03, .03],
]

const spline = (list, fine) => list.flatMap((row, i) => {
if (i === list.length - 1) return [row]
const before = list[Math.max(0, i - 1)], next = list[i + 1], after = list[Math.min(list.length - 1, i + 2)]
return Array.from({ length: fine }, (_, k) => {
const t = k / fine
return row.map((v, j) => .5 * (2 * v + (next[j] - before[j]) * t + (2 * before[j] - 5 * v + 4 * next[j] - after[j]) * t * t + (3 * v - before[j] - 3 * next[j] + after[j]) * t * t * t))
})
})

const hull = (m, stations, { sides, colour, bulge, flat = .84, side = 0 }) => {
const centres = stations.map(([za, ya, zb, yb]) => [side, (ya + yb) / 2, (za + zb) / 2])
m.begin(centres)
centres.slice(1).forEach((c, i) => m.solid(centres[i], c, (stations[i][4] + stations[i + 1][4]) / 2 + .01))
const rows = stations.map(([za, ya, , , wide], i) => {
const c = centres[i]
return Array.from({ length: sides }, (_, k) => {
const a = k / sides * Math.PI * 2, along = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** flat, across = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** flat
const p = [side, c[1] + (ya - c[1]) * along, c[2] + (za - c[2]) * along]
p[0] += wide * across * (bulge ? bulge(p) : 1)
return p
})
})
const last = rows.length - 1, half = Math.floor(sides / 4), mid = Math.floor(last / 2)
const facing = (i, j) => cross(sub(rows[i][(j + 1) % sides], rows[i][(j - 1 + sides) % sides]), sub(rows[Math.min(last, i + 1)][j], rows[Math.max(0, i - 1)][j]))
const flip = dot(facing(mid, half), sub(rows[mid][half], centres[mid])) < 0
const caps = [rows[0].map(() => centres[0]), ...rows, rows[0].map(() => centres[last])]
m.grid(caps, { closed: true, flip, colour: (p, u) => colour(p, u) })
}

const steed = (m, { body, belly, points, muzzle, hair, star, socks = [], dapple = 0, pose = 'alert' }) => {
const far = m.level.seg > .3, fine = far ? 1 : 3, round = far ? 6 : 18, limb = far ? 4 : 10
const tone = { body: rgb(body), belly: rgb(belly), points: rgb(points), muzzle: rgb(muzzle), sock: rgb(0xe9e3d4), hoof: rgb(0x241c16), dark: rgb(0x120c08) }
const lump = (p, z, y, wz, wy) => Math.exp(-(((p[2] - z) / wz) ** 2) - ((p[1] - y) / wy) ** 2)
const muscle = (p) => 1 + .17 * lump(p, .36, .68, .09, .15) + .19 * lump(p, -.34, .74, .12, .17) - .1 * lump(p, -.13, .7, .08, .14) - .12 * lump(p, .22, .72, .045, .17) - .09 * lump(p, -.22, .7, .04, .16)
const hide = (p) => {
let c = mix(tone.body, tone.belly, smooth(.7, .5, p[1]) * smooth(.3, .44, p[1]))
c = mix(c, tone.points, smooth(.46, .29, p[1]))
c = mul(c, (1 + (muscle(p) - 1) * 1.15) * (1 - .22 * smooth(.9, 1.0, p[1]) * smooth(.5, .2, p[2])) * (.9 + .2 * noise(p[2] * 9 + p[0] * 4, p[1] * 9)) * (1 - .3 * Math.exp(-((p[0] / .035) ** 2)) * smooth(-.15, -.35, p[2]) * smooth(.6, .9, p[1])))
return c
}
const coat = (paint) => { m.paint(body, 'coat'); m.code = 40 + dapple * 4; paint() }
m.at([0, 0, 0], { s: tall }, () => {
coat(() => hull(m, spline(trunk, fine), { sides: round, colour: hide, bulge: muscle }))
m.pivot = .6 * tall * scale
;[[forelegs, 1, 'left', .105], [forelegs, -1, 'right', .105], [hindlegs, 1, 'right', .112], [hindlegs, -1, 'left', .112]].forEach(([leg, side, part, out], i) => m.wrist(part, [], () => {
const white = socks[i] ?? 0
coat(() => hull(m, spline(leg, far ? 1 : 2).map((row) => [row[0], row[1], row[2], row[3], row[4] * (far ? 1.45 : 1.24)]), { sides: limb, side: side * out, flat: 1, colour: (p) => p[1] < white ? tone.sock : hide(p) }))
m.paint(0x241c16, 'leather'); hull(m, leg === forelegs ? [[.392, .042, .325, .035, .031], [.425, 0, .308, 0, .042]] : [[-.37, .042, -.438, .035, .031], [-.338, 0, -.455, 0, .042]], { sides: far ? 4 : 9, side: side * out, flat: 1, colour: () => tone.hoof })
}))
front(m, { pose, far, fine, round, tone, coat, hide, hair, star, body, points })
dock(m, { far, hair })
})
}

const lock = (m, path, width, normal, variant, colour, spread = [.8, 1, 1.05, .9]) => {
m.paint(colour, 'hair')
m.ribbon(path.map((p, i) => [sub(p, mul(width, spread[i])), add(p, mul(width, spread[i]))]), unit(normal), variant)
}

const front = (m, { pose, far, fine, round, tone, coat, hide, hair, star, body, points }) => {
const [crestBend, throatBend, poll, lean] = { alert: [[1.25, .4], [.96, .58], [1.37, .66], .72], high: [[1.32, .36], [1.02, .57], [1.47, .58], .9], walk: [[1.16, .48], [.88, .64], [1.22, .76], .66], graze: [[.98, .66], [.6, .64], [.47, .85], .28] }[pose]
const steps = far ? 3 : 10
const bend = (from, over, to, t) => [0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * over[k] + t * t * to[k])
const spine = (t) => {
const top = bend([.925, .24], crestBend, [poll[0] + .012, poll[1] - .035], t), low = bend([.6, .5], throatBend, [poll[0] - .13, poll[1] + .045], t)
return { top, low, wide: .162 - .108 * t ** .65, down: unit([0, low[0] - top[0], low[1] - top[1]]) }
}
const neck = Array.from({ length: steps + 1 }, (_, i) => { const s = spine(i / steps); return [s.top[1], s.top[0], s.low[1], s.low[0], s.wide] })
const way = [Math.sin(lean), -Math.cos(lean)], face = [Math.cos(lean), Math.sin(lean)], [top, start] = [poll[0] - .02, poll[1] + .015]
const on = (s, out = 0, x = 0) => [x, top + way[1] * s + face[1] * out, start + way[0] * s + face[0] * out]
const head = skull.map(([s, a, b, wide]) => { const up = on(s, a), down = on(s, -b); return [up[2], up[1], down[2], down[1], wide] })
const nose = (p) => smooth(.25, .4, (p[2] - start) * way[0] + (p[1] - top) * way[1])
if (pose !== 'graze') { m.graze = .4 * tall; m.part = 'graze' }
coat(() => hull(m, neck, { sides: round, colour: (p) => mul(hide([p[0], Math.max(.7, p[1]), p[2] * .3]), 1 + .1 * smooth(.04, .13, Math.abs(p[0]))) }))
coat(() => hull(m, spline(head, fine > 1 ? 2 : 1), { sides: far ? 5 : 14, colour: (p) => mix(hide([p[0], .8, 0]), tone.muzzle, nose(p)), flat: .8 }))
for (const side of [1, -1]) {
coat(() => {
const ear = [[-.008, .05, .034], [.012, .095, .034], [.012, .125, .026], [.008, .143, .009]].map(([s, out, wide]) => { const c = on(s, out); return [c[2] + wide * .75, c[1], c[2] - wide * .75, c[1] - .01, wide * .7] })
hull(m, ear, { sides: far ? 4 : 7, side: side * .05, flat: 1, colour: (p) => mix(hide([p[0], .9, 0]), tone.points, smooth(top + .1, top + .16, p[1]) * .55) })
})
if (far) continue
m.paint(0x0d0906, 'leather').ball(on(.115, .035, side * .073), .019, .019, .019)
m.paint(0xf4efe4, 'matte').ball(on(.108, .046, side * .089), .0045, .0045, .0045)
m.paint(0x0d0906, 'leather').ball(on(.412, .012, side * .043), .012, .015, .012)
m.tint(mul(tone.muzzle, .45), 'leather').tube([[...on(.33, -.05, side * .034), .006], [...on(.4, -.04, side * .043), .006], [...on(.445, -.018, side * .02), .004]], { sides: 4 })
}
if (star && !far) { m.paint(0xece6d8, 'matte'); for (const [s, wide] of [[.085, .028], [.14, .019], [.21, .012], [.3, .016]]) m.ball(on(s, .072 - s * .075), wide, wide * 1.5, wide) }
const crest = (t, lift) => { const s = spine(t); return [0, s.top[0] - s.down[1] * lift, s.top[1] - s.down[2] * lift] }
if (far) {
m.paint(hair, 'hair').tube(Array.from({ length: 4 }, (_, i) => [...crest(.1 + i * .28, 0), .045 - i * .006]), { sides: 4 })
m.part = 'still'
return
}
m.tint(mul(rgb(hair), .5), 'hair').tube(Array.from({ length: 6 }, (_, i) => [...crest((pose === 'graze' ? .28 : .14) + i * (pose === 'graze' ? .14 : .17), -.012), .018]), { sides: 6 })
for (let i = 0; i < (pose === 'graze' ? 16 : 27); i++) {
const t = (pose === 'graze' ? .26 : .14) + (i % 16) * (i < 16 ? (pose === 'graze' ? .047 : .054) : (pose === 'graze' ? .064 : .074)), s = spine(t), side = i < 16 ? -1 : 1, long = (side > 0 ? .1 : .16) * (.75 + .5 * noise(i * 3.1, 2)) * (.4 + .6 * smooth(.1, .45, t)) * (pose === 'graze' ? .65 : 1)
const from = crest(t, .016), along = sub(crest(t + .03, 0), crest(t - .03, 0))
const fall = (out, k) => [side * s.wide * out, from[1] + s.down[1] * long * k - .07 * k * k, from[2] + s.down[2] * long * k - .05 * k * k + (noise(i * 7.7, 3) - .5) * .05 * k]
lock(m, [from, fall(.8, .26), fall(1.14, .62), fall(1.22, 1)], mul(unit(along), pose === 'graze' ? .034 : .058), [side, pose === 'graze' ? .25 : .8, 0], i % 2 ? 0 : 1, hair)
}
for (const [x, out] of [[0, .012], [.035, -.004], [-.035, -.004]]) lock(m, [on(-.02, .06, x * .4), on(.03, .1 + out, x), on(.075, .098 + out, x * 1.4), on(.12, .09 + out, x * 1.7)], [.026, 0, 0], [x * 3, .8, .5], 2, hair)
m.part = 'still'
}

const dock = (m, { far, hair }) => {
m.tint(mul(rgb(hair), .42), 'hair').tube([[0, .91, -.46, .042], [0, .86, -.55, .034], [0, .76, -.6, .022]], { sides: far ? 4 : 8 })
if (far) return void m.paint(hair, 'hair').tube([[0, .82, -.6, .055], [0, .55, -.68, .085], [0, .22, -.66, .01]], { sides: 4 })
for (let i = 0; i < 17; i++) {
const a = i * 2.39996, x = Math.sin(a) * .05, z = Math.cos(a) * .045, long = .5 + .16 * noise(i * 2.3, 1), from = [x * .4, .9 - (i % 4) * .045, -.5 - (i % 4) * .03]
lock(m, [from, [x, from[1] - long * .16, from[2] - .11 + z * .5], [x * 1.3, from[1] - long * .55, -.66 + z * .7], [x * .7, Math.max(.24, from[1] - long), -.63 + z * .7]], i % 3 ? [.05, 0, x * .3] : [0, .018, .05], i % 3 ? [x * 6, .5, -1] : [x < 0 ? -1 : 1, .5, -.3], 1, hair, [.28, .85, 1.2, .5])
}
}

export const bay = (m) => steed(m, { body: 0x8c4a22, belly: 0xb06f3a, points: 0x1e140e, muzzle: 0x2a1c14, hair: 0x3a2314, star: true, socks: [0, 0, .12, 0] })
export const chestnut = (m) => steed(m, { body: 0x86380f, belly: 0xa85c28, points: 0x6c2e10, muzzle: 0x7a4a34, hair: 0x7c3f1c, star: true, socks: [.16, 0, .2, .17], pose: 'graze' })
export const dapple = (m) => steed(m, { body: 0x93928f, belly: 0xc2bfb7, points: 0x3f3b37, muzzle: 0x4c4642, hair: 0xc9c5ba, dapple: 1, pose: 'walk' })
export const black = (m) => steed(m, { body: 0x2e2724, belly: 0x40332c, points: 0x161210, muzzle: 0x2c221e, hair: 0x221b18, socks: [0, .1, 0, 0], pose: 'high' })
