import { rgb, mul, mix, smooth, noise } from './kit.js'
import { scale } from './figures-base.js'
import { spline, hull, lock } from './figures-hide.js'

const tall = 1.5
const trunk = [
[-.56, .82, -.545, .66, .07], [-.54, .925, -.535, .53, .17], [-.45, .945, -.45, .45, .215], [-.33, .93, -.33, .43, .23],
[-.2, .895, -.2, .36, .25], [-.03, .89, -.03, .315, .275], [.13, .895, .13, .34, .255], [.27, .92, .27, .38, .22],
[.37, .935, .4, .39, .19], [.45, .88, .52, .41, .155], [.51, .77, .59, .47, .105], [.54, .67, .57, .57, .04],
]
const skull = [[-.035, .02, .02, .045], [.0, .058, .06, .092], [.055, .07, .11, .108], [.125, .062, .112, .09], [.2, .052, .08, .064], [.265, .048, .062, .062], [.31, .052, .066, .08], [.35, .044, .058, .074], [.372, .02, .03, .04]]
const forelegs = [
[.42, .66, .23, .66, .07], [.41, .5, .26, .5, .066], [.385, .4, .285, .4, .044], [.362, .31, .302, .31, .03], [.378, .26, .298, .255, .035],
[.356, .2, .308, .2, .023], [.356, .11, .308, .105, .022], [.372, .075, .298, .07, .031], [.372, .046, .332, .04, .025], [.39, .034, .322, .03, .032],
]
const hindlegs = [
[-.26, .74, -.52, .72, .08], [-.25, .57, -.535, .55, .082], [-.31, .43, -.52, .43, .05], [-.385, .34, -.55, .335, .031], [-.42, .28, -.54, .275, .033],
[-.435, .22, -.495, .215, .025], [-.43, .11, -.48, .105, .023], [-.41, .075, -.487, .07, .031], [-.398, .046, -.445, .04, .025], [-.38, .034, -.452, .03, .032],
]

const beast = (m, { body, belly, points, muzzle, white = 0xd9d2c2, horn = .022, bull = false, calf = false, udder = false, pied = false, hitched = false, blaze = 0, pose = 'stand' }) => {
const far = m.level.seg > .3, fine = far ? 1 : 3, round = far ? 6 : 18, limb = far ? 4 : 10
const tone = { body: rgb(body), belly: rgb(belly), points: rgb(points), muzzle: rgb(muzzle), white: rgb(white), hoof: rgb(0x2a211a) }
const long = calf ? .78 : 1, slim = calf ? .88 : bull ? 1.06 : 1, high = calf ? .03 : 0, drop = calf ? .11 : 0, shank = calf ? .84 : 1
const lump = (p, z, y, wz, wy) => Math.exp(-(((p[2] - z * long) / wz) ** 2) - ((p[1] - y) / wy) ** 2)
const bones = (p) => 1 + .3 * lump(p, -.31, .87, .055, .075) + .1 * lump(p, -.52, .84, .045, .07) - .21 * lump(p, -.18, .75, .065, .12) + .1 * lump(p, .34, .66, .08, .16) - .08 * lump(p, .22, .7, .04, .16) + .08 * lump(p, -.04, .48, .16, .14)
const hide = (p) => {
let c = mix(tone.body, tone.belly, smooth(.6, .42, p[1]))
c = mix(c, tone.points, smooth(.34, .2, p[1]))
return mul(c, (1 + (bones(p) - 1) * 1.5) * (.9 + .2 * noise(p[2] * 9 + p[0] * 4, p[1] * 9)) * (1 + .1 * Math.exp(-((p[0] / .035) ** 2)) * smooth(.8, .9, p[1])) * (1 - .3 * bull * smooth(.05, .4, p[2])) * (1 - .12 * smooth(.3, .5, p[2])))
}
const coat = (paint, patched) => { m.paint(body, 'coat'); m.code = patched && pied ? 52 : 48; paint() }
const barrel = trunk.map(([za, ya, zb, yb, wide], i) => {
const hump = bull ? [0, 0, 0, 0, 0, 0, .01, .045, .075, .06, .02, 0][i] : 0
return [za * long, ya + hump, zb * long, yb + high, wide * slim * (bull && i > 5 ? 1.08 : 1)]
})
m.at([0, 0, 0], { s: tall * (calf ? .66 : bull ? 1.03 : .97) }, () => {
m.at([0, -drop, 0], {}, () => coat(() => hull(m, spline(barrel, fine), { sides: round, colour: hide, bulge: bones, flat: .72 }), true))
m.pivot = .52 * tall * scale
;[forelegs, forelegs, hindlegs, hindlegs].forEach((leg, i) => m.wrist(i === 0 || i === 3 ? 'left' : 'right', [], () => {
const side = i % 2 ? -1 : 1, out = i < 2 ? .125 : .135
const rows = leg.map(([za, ya, zb, yb, wide]) => [za * long, ya * shank, zb * long, yb * shank, wide * (far ? 1.4 : 1.18)])
coat(() => hull(m, spline(rows, 1), { sides: limb, side: side * out * slim, flat: 1, colour: (p) => pied && p[1] < .36 ? tone.white : hide(p) }))
const [toe, heel] = leg === forelegs ? [.392, .322] : [-.378, -.452]
m.paint(0x2a211a, 'leather'); for (const half of far ? [0] : [-.016, .016]) hull(m, [[toe * long, .042, heel * long, .035, far ? .032 : .018], [(toe + .034) * long, 0, (heel - .016) * long, 0, far ? .042 : .024]], { sides: far ? 4 : 6, side: side * out * slim + half, flat: 1, colour: () => tone.hoof })
}))
m.at([0, -drop, 0], {}, () => {
front(m, { pose, far, fine, round, tone, coat, hide, long, high, slim, horn, bull, calf, pied, hitched, blaze })
tail(m, { far, long, tone, coat, pied, points, tuft: calf ? .5 : 1 })
})
if (udder) {
m.paint(0xb98a76, 'skin')
hull(m, [[-.34, .44, -.34, .4, .03], [-.3, .45, -.3, .3, .11], [-.2, .45, -.2, .275, .125], [-.08, .43, -.08, .33, .08], [-.02, .41, -.02, .38, .02]], { sides: far ? 4 : 10, flat: 1, colour: () => rgb(0xb98a76) })
if (!far) for (const [x, z] of [[-.06, -.27], [.06, -.27], [-.055, -.15], [.055, -.15]]) m.tube([[x, .31, z, .02], [x * 1.15, .23, z, .012]], { sides: 4 })
}
})
}

const front = (m, { pose, far, fine, round, tone, coat, hide, long, high, slim, horn, bull, calf, pied, hitched, blaze }) => {
const [crest, throat, poll, lean] = { stand: [[.99, .5], [.48, .68], [.93, .65], .82], low: [[.95, .53], [.48, .66], [.8, .72], .68], calf: [[.97, .46], [.5, .62], [.93, .55], .8], graze: [[.88, .66], [.34, .6], [.45, .79], .3] }[pose]
const lift = calf ? .04 : 0
const bend = (from, over, to, t) => [0, 1].map((k) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * over[k] + t * t * to[k])
const spine = (t) => {
const top = bend([.915 + bull * .06, .32 * long], [crest[0] + lift + bull * .07, crest[1] * long], [poll[0] + lift - .02, poll[1] * long + .01], t)
const low = bend([.45 + high, .53 * long], [throat[0] + high - bull * .06, throat[1] * long], [poll[0] + lift - .17, poll[1] * long - .05], t)
return [top[1], top[0], low[1], low[0], (.16 - .075 * t ** .7) * slim * (bull ? 1.32 : calf ? 1.05 : 1)]
}
const way = [Math.sin(lean), -Math.cos(lean)], face = [Math.cos(lean), Math.sin(lean)], top = poll[0] + lift - .03, start = poll[1] * long + .015, size = calf ? 1.42 : bull ? 1.26 : 1.18
const snub = calf ? .84 : 1, on = (s, out = 0, x = 0) => [x * size * (calf ? 1.1 : 1), top + (way[1] * s * snub + face[1] * out) * size, start + (way[0] * s * snub + face[0] * out) * size]
const head = skull.map(([s, a, b, wide]) => { const up = on(s, a), down = on(s, -b); return [up[2], up[1], down[2], down[1], wide * size * (calf ? 1.12 : 1)] })
const along = (p) => ((p[2] - start) * way[0] + (p[1] - top) * way[1]) / size / snub
const dressed = (p) => {
let c = hide([p[0], .72, p[2] * .3])
const upper = smooth(-.02, .05, ((p[2] - start) * face[0] + (p[1] - top) * face[1]) / size)
if (blaze) c = mix(c, tone.white, upper * smooth(blaze + .012, blaze - .012, Math.abs(p[0]) - .018 * noise(p[1] * 30, p[2] * 30) + .008) * smooth(.0, .05, along(p)))
c = mix(c, tone.muzzle, smooth(.24, .29, along(p)))
return c
}
if (pose !== 'graze' && !hitched) { m.graze = .42 * long * tall; m.part = 'graze' }
coat(() => hull(m, Array.from({ length: (far ? 3 : 9) + 1 }, (_, i) => spine(i / (far ? 3 : 9))), { sides: round, colour: (p) => mul(hide([p[0], Math.max(.68, p[1]), p[2] * .6]), (1 + .08 * smooth(.04, .12, Math.abs(p[0]))) * (1 - .24 * bull)), flat: .85 }), true)
coat(() => hull(m, spline(head, fine > 1 ? 2 : 1), { sides: far ? 5 : 14, colour: dressed, flat: .7 }))
for (const side of [1, -1]) {
const ear = [[.075, -.005, .075, .022, .022], [.085, -.012, .135, .046, .022], [.095, -.022, .19, .042, .016], [.1, -.03, .232, .008, .006]].map(([s, out, x, rx, ry]) => [...on(s, out, side * x), rx * size, ry * size])
coat(() => m.tube(ear, { sides: far ? 4 : 7, colour: (p) => mul(tone.body, .9 + .2 * noise(p[0] * 30, p[1] * 30)) }))
if (horn) {
const bone = [[.035, .045, .07, horn], [.02, .06, .14, horn * .8], [.035, .1, .175, horn * .5], [.07, .13, .17, horn * .12]].map(([s, out, x, r]) => [...on(s, out, side * x), r])
m.paint(0xcfc3a4, 'wood').tube(bone, { sides: far ? 3 : 6, colour: (p) => mix(rgb(0xcfc3a4), rgb(0x3a3026), smooth(.14, .175, Math.abs(p[0]) / size) * smooth(.06, .11, p[1] - top)) })
}
if (far) continue
m.paint(0xc99c84, 'skin').ball(on(.1, -.02, side * .17), .008, .018, .024)
m.paint(0x0d0906, 'leather').ball(on(.11, .028, side * .092), .019, .019, .019)
m.paint(0xf4efe4, 'matte').ball(on(.103, .042, side * .104), .0045, .0045, .0045)
m.paint(0x0d0906, 'leather').ball(on(.362, .014, side * .04), .016, .012, .014)
m.tint(mul(tone.muzzle, .4), 'leather').tube([[...on(.3, -.052, side * .062), .006], [...on(.355, -.042, side * .05), .006], [...on(.375, -.035, side * .012), .005]], { sides: 4 })
}
if (!far && !pied) for (const x of [-.03, 0, .03]) lock(m, [on(.0, .062, x), on(.035, .08, x * 1.3), on(.07, .08, x * 1.5), on(.1, .072, x * 1.7)], [.024, 0, 0], [x * 3, .8, .5], 2, mix(tone.body, tone.white, calf ? .5 : .12).reduce((hex, v) => hex * 256 + Math.round(255 * v ** (1 / 2.2)), 0))
m.part = 'still'
}

const tail = (m, { far, long, tone, coat, pied, points, tuft }) => {
const z = (v) => v * long
coat(() => m.tube([[0, .93, z(-.52), .036], [0, .87, z(-.59), .024], [0, .65, z(-.61), .017], [0, .38, z(-.6), .013]], { sides: far ? 3 : 6, colour: (p) => pied && p[1] < .6 ? tone.white : tone.body }))
const hair = pied ? 0xcfc8b8 : points
if (far) return void m.paint(hair, 'hair').tube([[0, .44, z(-.6), .022], [0, .3, z(-.6), .045], [0, .13, z(-.59), .006]], { sides: 4 })
m.tint(mul(rgb(hair), .7), 'hair').tube([[0, .42, z(-.6), .016], [0, .42 - .12 * tuft, z(-.6), .028 * tuft], [0, .42 - .25 * tuft, z(-.59), .006]], { sides: 6 })
for (let i = 0; i < 7; i++) {
const a = i * 2.39996, x = Math.sin(a) * .032, deep = Math.cos(a) * .03
lock(m, [[x * .2, .46, z(-.6)], [x * tuft, .46 - .1 * tuft, z(-.605) + deep * tuft], [x * 1.4 * tuft, .46 - .23 * tuft, z(-.6) + deep * 1.3 * tuft], [x * .8 * tuft, .46 - (.36 - .03 * noise(i, 4)) * tuft, z(-.59) + deep * tuft]], i % 2 ? [.036 * tuft, 0, 0] : [0, 0, .036 * tuft], i % 2 ? [x * 6, .3, -1] : [x < 0 ? -1 : 1, .3, -.2], 1, hair, [.3, .9, 1.15, .45])
}
}

export const cow = (m) => beast(m, { body: 0x7c3418, belly: 0x8c4424, points: 0x4e2212, muzzle: 0xc4a68c, bull: true, horn: .032 })
export const cowPied = (m) => beast(m, { body: 0x221d1a, belly: 0x2a231f, points: 0x1a1512, muzzle: 0x8f7f74, pied: true, blaze: .026, udder: true, pose: 'graze' })
export const cowFawn = (m) => beast(m, { body: 0x8e6238, belly: 0xab8660, points: 0x60412a, muzzle: 0xddcdb0, udder: true, pose: 'low' })
export const calf = (m) => beast(m, { body: 0x8a4422, belly: 0xa86a40, points: 0x66301a, muzzle: 0xbc9c84, calf: true, horn: 0, blaze: .05, pose: 'calf' })
export const ox = (m) => {
beast(m, { body: 0x84461f, belly: 0xa06434, points: 0x55301a, muzzle: 0xc4a68c, bull: true, horn: .034, hitched: true, pose: 'low' })
m.pivot = 0
}
