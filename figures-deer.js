import { rgb, mul, mix, smooth, noise } from './kit.js'
import { scale } from './figures-base.js'
import { spline, hull } from './figures-hide.js'

const tall = 1.5
const trunk = [
[-.43, .78, -.42, .68, .045], [-.41, .86, -.4, .59, .11], [-.3, .875, -.3, .53, .14], [-.16, .845, -.16, .53, .128],
[0, .83, 0, .505, .133], [.14, .845, .14, .48, .14], [.26, .885, .27, .475, .128], [.34, .855, .37, .51, .095], [.4, .77, .44, .6, .035],
]
const skull = [[-.02, .02, .02, .032], [.01, .045, .052, .058], [.06, .05, .072, .062], [.12, .038, .062, .046], [.18, .031, .043, .032], [.23, .029, .034, .029], [.262, .018, .025, .021], [.278, .004, .008, .006]]

const beast = (m, { body, belly, mane = body, stag = false, fawn = false, pose = 'alert' }) => {
const far = m.level.seg > .3, round = far ? 6 : 18
const tone = rgb(body), pale = rgb(belly), rump = rgb(0xd8cdb2), dark = rgb(0x2a1b10)
const long = fawn ? .7 : 1, slim = fawn ? .76 : stag ? 1.08 : .96, up = fawn ? .02 : 0
const hide = (p) => {
let c = mix(tone, pale, smooth(.63, .52, p[1]))
c = mix(c, mul(pale, .8), smooth(.34, .22, p[1]))
c = mul(c, (.9 + .2 * noise(p[2] * 9 + p[0] * 4, p[1] * 9)) * (1 - .28 * Math.exp(-((p[0] / .03) ** 2)) * smooth(.8, .87, p[1])))
const patch = smooth(-.35 * long, -.41 * long, p[2]) * smooth(.6, .68, p[1]) * smooth(.9, .84, p[1])
return mix(mix(c, dark, .6 * smooth(.0, .5, patch) * smooth(1, .5, patch)), rump, smooth(.45, .8, patch))
}
const coat = (paint) => { m.paint(body, 'coat'); m.code = fawn ? 60 : 48; paint() }
const [poll, lean, throat] = { high: [[1.17, .52], .96, [.72, .52]], alert: [[1.1, .57], .86, [.68, .54]], graze: [[.56, .7], .28, [.42, .5]] }[pose]
m.at([0, 0, 0], { s: tall * (fawn ? .64 : stag ? 1.04 : .94) }, () => {
coat(() => hull(m, spline(trunk.map(([za, ya, zb, yb, wide]) => [za * long, ya + up, zb * long, yb + up, wide * slim]), far ? 1 : 3), { sides: round, colour: hide, flat: .86 }))
const barrel = m.piece
m.pivot = .55 * tall * scale
m.paint(body, 'coat'); m.code = 48
for (const [z, x, part, hind] of [[.27, .09, 'left', 0], [.27, -.09, 'right', 0], [-.3, .095, 'right', 1], [-.3, -.095, 'left', 1]]) m.wrist(part, [], () => {
const at = (y, dz, r) => [x * slim * (y > .6 ? .82 : 1), y * (fawn ? 1.04 : 1), z * long + dz, r * (far ? 1.5 : 1)]
const way = hind ? [at(.77, .04, .098), at(.66, .035, .085), at(.53, .005, .046), at(.38, -.075, .028), at(.33, -.07, .026), at(.11, -.04, .017), at(.045, -.022, .022), at(0, -.005, .027)]
: [at(.72, -.015, .072), at(.57, 0, .052), at(.46, .012, .032), at(.32, .004, .022), at(.29, .006, .026), at(.09, .002, .016), at(.045, .016, .022), at(0, .03, .027)]
coat(() => m.tube(way, { sides: far ? 3 : 8, colour: (p) => p[1] < .045 ? dark : hide([p[0], p[1], 0]) }))
})
coat(() => m.tube([[0, .84 + up, -.41 * long, .03], [0, .8 + up, -.47 * long, .03], [0, .72 + up, -.47 * long, .008]], { sides: far ? 3 : 7, colour: (p) => p[1] > .8 ? mul(tone, .6) : rump }))
if (pose !== 'graze') { m.graze = .3 * long * tall; m.part = 'graze' }
const size = fawn ? 1.12 : 1.02, way = [Math.sin(lean), -Math.cos(lean)], face = [Math.cos(lean), Math.sin(lean)], top = poll[0] + up - (fawn ? .1 : 0), start = poll[1] * long
const on = (s, out = 0, x = 0) => [x * size, top + (way[1] * s + face[1] * out) * size, start + (way[0] * s + face[0] * out) * size]
const steps = far ? 3 : 9, bend = (a, b, c, t) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c
const neck = (t) => [bend(.18 * long, (.27 * long + start) * .45, start - .01, t), bend(.815 + up, (.84 + top) * .5 - .03, top + .025, t), bend(.43 * long, throat[1] * long, start - .05, t), bend(.55 + up, throat[0], top - .08, t), (.115 - .064 * t ** .6) * slim * (stag ? 1.15 : 1)]
coat(() => hull(m, Array.from({ length: steps + 1 }, (_, i) => neck(i / steps)), { sides: far ? 5 : 14, piece: barrel, colour: (p) => mix(hide([p[0], Math.max(.66, p[1]), p[2] * .3]), rgb(mane), stag ? .7 * smooth(1.08, .92, p[1]) * smooth(.3, .42, p[2]) : 0), flat: .9 }))
const along = (p) => ((p[2] - start) * way[0] + (p[1] - top) * way[1]) / size
coat(() => hull(m, spline(skull.map(([s, a, b, wide]) => { const high = on(s, a), low = on(s, -b); return [high[2], high[1], low[2], low[1], wide * size] }), far ? 1 : 2), { sides: far ? 5 : 12, flat: .8, colour: (p) => mix(hide([p[0], .75, 0]), mix(pale, rump, .6), smooth(.2, .24, along(p))) }))
for (const side of [1, -1]) {
coat(() => m.tube([[...on(.035, .02, side * .042), .018, .018], [...on(.02, .055, side * .09), .045, .018], [...on(.0, .095, side * .132), .032, .012], [...on(-.01, .12, side * .155), .005, .005]], { sides: far ? 3 : 7, colour: (p) => mul(tone, .85 + .3 * noise(p[0] * 30, p[1] * 30)) }))
if (stag) {
const horn = (path) => m.paint(0xb9a684, 'wood').tube(path.map(([x, y, z, r]) => [side * x, top + y, start + z, far ? r * 1.4 : r]), { sides: far ? 3 : 6 })
horn([[.03, .03, .0, .026], [.11, .15, -.07, .022], [.185, .28, -.09, .018], [.215, .4, -.05, .013], [.19, .47, .01, .006]])
horn([[.045, .06, -.01, .018], [.07, .09, .09, .012], [.085, .17, .12, .004]])
horn([[.15, .22, -.085, .015], [.19, .26, .03, .01], [.205, .33, .06, .004]])
horn([[.21, .37, -.065, .012], [.3, .46, -.1, .008], [.33, .53, -.08, .004]])
}
if (far) continue
m.paint(0x0d0906, 'leather').ball(on(.085, .022, side * .058), .015, .015, .015)
m.paint(0xf4efe4, 'matte').ball(on(.079, .033, side * .066), .0038, .0038, .0038)
}
m.paint(0x120c08, 'leather').ball(on(.268, .006), .02, .018, .018)
m.part = 'still'
})
m.pivot = 0
}

export const stag = (m) => beast(m, { body: 0x7c4a26, belly: 0xa8845a, mane: 0x4a2e1a, stag: true, pose: 'high' })
export const hind = (m) => beast(m, { body: 0x8e5a2e, belly: 0xb8936a })
export const hindGrazing = (m) => beast(m, { body: 0x825028, belly: 0xae8a60, pose: 'graze' })
export const fawn = (m) => beast(m, { body: 0x93592a, belly: 0xbc9a70, fawn: true })
