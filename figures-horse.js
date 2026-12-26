import { rgb, sub, mul, mix, unit, smooth, noise } from './kit.js'
import { scale } from './figures-base.js'
import { spline, hull, lock } from './figures-hide.js'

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

export const coats = {
bay: { body: 0x8c4a22, belly: 0xb06f3a, points: 0x1e140e, muzzle: 0x2a1c14, hair: 0x3a2314, star: true, socks: [0, 0, .12, 0] },
chestnut: { body: 0x86380f, belly: 0xa85c28, points: 0x6c2e10, muzzle: 0x7a4a34, hair: 0x7c3f1c, star: true, socks: [.16, 0, .2, .17] },
brown: { body: 0x55321c, belly: 0x754a2c, points: 0x17100c, muzzle: 0x6a4a34, hair: 0x1c120b, socks: [0, 0, 0, .1] },
black: { body: 0x2e2724, belly: 0x40332c, points: 0x161210, muzzle: 0x2c221e, hair: 0x221b18, socks: [0, .1, 0, 0] },
dun: { body: 0xa37c48, belly: 0xc2a06c, points: 0x35261a, muzzle: 0x4a3828, hair: 0x35261a },
dapple: { body: 0x93928f, belly: 0xc2bfb7, points: 0x3f3b37, muzzle: 0x4c4642, hair: 0xc9c5ba, dapple: 1 },
white: { body: 0xcfc9bb, belly: 0xdfd9cc, points: 0x8d877d, muzzle: 0x6a5e56, hair: 0xbfb8a6, dapple: 1 },
}

export const steed = (m, { body, belly, points, muzzle, hair, star, socks = [], dapple = 0, pose = 'alert', height = tall, tack }) => {
const far = m.level.seg > .3, lean = !!tack && m.level.seg > .12
const fine = far || lean ? 1 : tack ? 2 : 3, round = far ? tack ? 5 : 6 : lean ? 10 : tack ? 13 : 18, limb = far ? 4 : lean ? 6 : tack ? 8 : 10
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
m.at([0, 0, 0], { s: height }, () => {
coat(() => hull(m, spline(trunk, fine), { sides: round, colour: hide, bulge: muscle }))
if (!tack) m.pivot = .6 * height * scale
;[[forelegs, 1, 'left', .105], [forelegs, -1, 'right', .105], [hindlegs, 1, 'right', .112], [hindlegs, -1, 'left', .112]].forEach(([leg, side, part, out], i) => m.wrist(part, [], () => {
const white = socks[i] ?? 0
coat(() => hull(m, spline(leg, far || lean ? 1 : 2).map((row) => [row[0], row[1], row[2], row[3], row[4] * (far ? 1.45 : 1.24)]), { sides: limb, side: side * out, flat: 1, colour: (p) => p[1] < white ? tone.sock : hide(p) }))
m.paint(0x241c16, 'leather'); hull(m, leg === forelegs ? [[.392, .042, .325, .035, .031], [.425, 0, .308, 0, .042]] : [[-.37, .042, -.438, .035, .031], [-.338, 0, -.455, 0, .042]], { sides: far ? tack ? 3 : 4 : 9, side: side * out, flat: 1, colour: () => tone.hoof })
}))
front(m, { pose, far, lean, fine, round, tone, coat, hide, hair, star, body, points, tack })
dock(m, { far, lean, hair })
tack?.(m, trunk, { far, lean })
})
}

const front = (m, { pose, far, lean: plain, fine, round, tone, coat, hide, hair, star, body, points, tack }) => {
const [crestBend, throatBend, poll, lean] = { alert: [[1.25, .4], [.96, .58], [1.37, .66], .72], high: [[1.32, .36], [1.02, .57], [1.47, .58], .9], walk: [[1.16, .48], [.88, .64], [1.22, .76], .66], graze: [[.98, .66], [.6, .64], [.47, .85], .28] }[pose]
const steps = far ? 3 : plain || tack ? 6 : 10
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
if (pose !== 'graze' && !tack) { m.graze = .4 * tall; m.part = 'graze' }
coat(() => hull(m, neck, { sides: round, colour: (p) => mul(hide([p[0], Math.max(.7, p[1]), p[2] * .3]), 1 + .1 * smooth(.04, .13, Math.abs(p[0]))) }))
coat(() => hull(m, spline(head, fine > 1 ? 2 : 1), { sides: far ? 5 : plain ? 8 : tack ? 11 : 14, colour: (p) => mix(hide([p[0], .8, 0]), tone.muzzle, nose(p)), flat: .8 }))
for (const side of far && tack ? [] : [1, -1]) {
coat(() => {
const ear = [[-.008, .05, .034], [.012, .095, .034], [.012, .125, .026], [.008, .143, .009]].map(([s, out, wide]) => { const c = on(s, out); return [c[2] + wide * .75, c[1], c[2] - wide * .75, c[1] - .01, wide * .7] })
hull(m, ear, { sides: far || plain ? 4 : 7, side: side * .05, flat: 1, colour: (p) => mix(hide([p[0], .9, 0]), tone.points, smooth(top + .1, top + .16, p[1]) * .55) })
})
if (far || plain) continue
m.paint(0x0d0906, 'leather').ball(on(.115, .035, side * .073), .019, .019, .019)
m.paint(0xf4efe4, 'matte').ball(on(.108, .046, side * .089), .0045, .0045, .0045)
m.paint(0x0d0906, 'leather').ball(on(.412, .012, side * .043), .012, .015, .012)
m.tint(mul(tone.muzzle, .45), 'leather').tube([[...on(.33, -.05, side * .034), .006], [...on(.4, -.04, side * .043), .006], [...on(.445, -.018, side * .02), .004]], { sides: 4 })
}
if (tack) bridle(m, { on, far, lean: plain })
if (star && !far && !plain) { m.paint(0xece6d8, 'matte'); for (const [s, wide] of [[.085, .028], [.14, .019], [.21, .012], [.3, .016]]) m.ball(on(s, .072 - s * .075), wide, wide * 1.5, wide) }
const crest = (t, lift) => { const s = spine(t); return [0, s.top[0] - s.down[1] * lift, s.top[1] - s.down[2] * lift] }
if (far) {
m.paint(hair, 'hair').tube(Array.from({ length: 4 }, (_, i) => [...crest(.1 + i * .28, 0), .045 - i * .006]), { sides: 4 })
m.part = 'still'
return
}
const locks = plain ? 8 : tack ? 16 : 27, half = plain ? 5 : tack ? 10 : 16, spread = 16 / half
m.tint(mul(rgb(hair), .5), 'hair').tube(Array.from({ length: 6 }, (_, i) => [...crest((pose === 'graze' ? .28 : .14) + i * (pose === 'graze' ? .14 : .17), -.012), .018]), { sides: plain ? 4 : 6 })
for (let i = 0; i < (pose === 'graze' ? 16 : locks); i++) {
const t = (pose === 'graze' ? .26 : .14) + (i % half) * (i < half ? (pose === 'graze' ? .047 : .054 * spread) : (pose === 'graze' ? .064 : .074 * spread)), s = spine(t), side = i < half ? -1 : 1, long = (side > 0 ? .1 : .16) * (.75 + .5 * noise(i * 3.1, 2)) * (.4 + .6 * smooth(.1, .45, t)) * (pose === 'graze' ? .65 : 1)
const from = crest(t, .016), along = sub(crest(t + .03, 0), crest(t - .03, 0))
const fall = (out, k) => [side * s.wide * out, from[1] + s.down[1] * long * k - .07 * k * k, from[2] + s.down[2] * long * k - .05 * k * k + (noise(i * 7.7, 3) - .5) * .05 * k]
lock(m, [from, fall(.8, .26), fall(1.14, .62), fall(1.22, 1)], mul(unit(along), pose === 'graze' ? .034 : .058 * (tack ? Math.min(1.7, spread) : 1)), [side, pose === 'graze' ? .25 : .8, 0], i % 2 ? 0 : 1, hair)
}
for (const [x, out] of plain ? [[0, .012]] : [[0, .012], [.035, -.004], [-.035, -.004]]) lock(m, [on(-.02, .06, x * .4), on(.03, .1 + out, x), on(.075, .098 + out, x * 1.4), on(.12, .09 + out, x * 1.7)], [.026, 0, 0], [x * 3, .8, .5], 2, hair)
m.part = 'still'
}

const dock = (m, { far, lean, hair }) => {
m.tint(mul(rgb(hair), .42), 'hair').tube([[0, .91, -.46, .042], [0, .86, -.55, .034], [0, .76, -.6, .022]], { sides: far || lean ? 4 : 8 })
if (far) return void m.paint(hair, 'hair').tube([[0, .82, -.6, .055], [0, .55, -.68, .085], [0, .22, -.66, .01]], { sides: 4 })
for (let i = 0; i < 17; i += lean ? 2 : 1) {
const a = i * 2.39996, x = Math.sin(a) * .05, z = Math.cos(a) * .045, long = .5 + .16 * noise(i * 2.3, 1), from = [x * .4, .9 - (i % 4) * .045, -.5 - (i % 4) * .03]
lock(m, [from, [x, from[1] - long * .16, from[2] - .11 + z * .5], [x * 1.3, from[1] - long * .55, -.66 + z * .7], [x * .7, Math.max(.24, from[1] - long), -.63 + z * .7]], i % 3 ? [.05, 0, x * .3] : [0, .018, .05], i % 3 ? [x * 6, .5, -1] : [x < 0 ? -1 : 1, .5, -.3], 1, hair, [.28, .85, 1.2, .5])
}
}

const bridle = (m, { on, far, lean }) => {
if (far) return
m.paint(0x2a1a10, 'leather')
const ring = (s, up, down, wide) => m.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [...on(s, (up - down) / 2 + (up + down) / 2 * Math.cos(a), Math.sin(a) * wide), .0095] }), { sides: 3, caps: false })
ring(.34, .056, .06, .052)
if (!lean) ring(.04, .08, .085, .082)
for (const x of [1, -1]) {
m.tube([[...on(.34, .01, x * .056), .009], [...on(.19, .02, x * .07), .009], [...on(.02, .05, x * .074), .009]], { sides: 3 })
m.tube([[...on(.38, -.02, x * .05), .0095], [x * .13, 1.08, .42, .0095], [x * .085, 1.11, .25, .0095]], { sides: 3 })
}
}

export const bay = (m) => steed(m, { ...coats.bay })
export const chestnut = (m) => steed(m, { ...coats.chestnut, pose: 'graze' })
export const dapple = (m) => steed(m, { ...coats.dapple, pose: 'walk' })
export const black = (m) => steed(m, { ...coats.black, pose: 'high' })
