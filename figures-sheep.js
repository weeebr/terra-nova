import { rgb, mul, mix, smooth, noise } from './kit.js'
import { scale } from './figures-base.js'
import { spline, hull } from './figures-hide.js'

const tall = 1.5
const trunk = [
[-.37, .56, -.36, .46, .05], [-.35, .67, -.34, .35, .15], [-.25, .725, -.25, .29, .21], [-.09, .71, -.09, .265, .225],
[.07, .71, .07, .275, .22], [.19, .72, .21, .31, .19], [.28, .7, .32, .36, .135], [.34, .63, .37, .46, .05],
]
const skull = [[-.025, .02, .02, .04], [.02, .048, .05, .068], [.07, .046, .07, .066], [.125, .038, .062, .05], [.18, .032, .042, .037], [.215, .022, .032, .027], [.232, .006, .012, .01]]

const beast = (m, { wool, skin = 0x2b231d, lamb = false, pose = 'stand' }) => {
const far = m.level.seg > .3, round = far ? 6 : 28, tone = rgb(wool), dark = rgb(skin)
const long = lamb ? .72 : 1, slim = lamb ? .74 : 1, up = lamb ? .06 : 0, grain = far ? .14 : .34
const knot = (p) => 1 + grain * (Math.abs(noise(p[2] * 17 + p[0] * 8, p[1] * 17 + p[0] * 15) - .5) * 1.6 - .25)
const fleece = (p) => mul(mix(mul(tone, .78), tone, smooth(.3, .62, p[1])), .9 + .2 * noise(p[2] * 8 + p[0] * 5, p[1] * 8))
const curly = (paint) => { m.paint(wool, 'coat'); m.code = 56; paint() }
const [poll, lean] = { stand: [[.83, .42], .66], graze: [[.46, .53], .22] }[pose]
m.at([0, 0, 0], { s: tall * (lamb ? .66 : 1) }, () => {
curly(() => hull(m, spline(trunk.map(([za, ya, zb, yb, wide]) => [za * long, ya + up, zb * long, yb + up * 2, wide * slim]), far ? 1 : 4), { sides: round, colour: fleece, knot, flat: .85 }))
m.pivot = .38 * tall * scale
m.paint(skin, 'leather')
for (const [z, x, part, hock] of [[.19, .11, 'left', 0], [.19, -.11, 'right', 0], [-.23, .11, 'right', 1], [-.23, -.11, 'left', 1]]) m.wrist(part, [], () => {
const at = (y, dz, r) => [x * slim, y * (lamb ? 1.12 : 1), z * long + dz, r * (far ? 1.5 : 1)]
m.tube([at(.4, 0, hock ? .062 : .046), at(.23, hock ? -.05 : .008, .026), at(.07, hock ? -.022 : .006, .019), at(.04, hock ? -.015 : .014, .027), at(0, hock ? -.005 : .025, .033)], { sides: far ? 3 : 7 })
})
curly(() => m.ball([0, .57 + up, -.38 * long], .055, .09, .05))
if (pose === 'stand') { m.graze = .26 * long * tall; m.part = 'graze' }
const size = lamb ? 1.3 : 1.08, way = [Math.sin(lean), -Math.cos(lean)], face = [Math.cos(lean), Math.sin(lean)], top = poll[0] + up, start = poll[1] * long
const on = (s, out = 0, x = 0) => [x * size, top + (way[1] * s + face[1] * out) * size, start + (way[0] * s + face[0] * out) * size]
const steps = far ? 2 : 6
curly(() => hull(m, Array.from({ length: steps + 1 }, (_, i) => {
const t = i / steps
const mixed = (from, to) => from + (to - from) * t
return [mixed(.2 * long, start - .01), mixed(.7 + up, top + .025), mixed(.34 * long, start - .06), mixed(.4 + up * 2, top - .12), mixed(.15, .07) * slim]
}), { sides: far ? 5 : 16, colour: fleece, knot, flat: .9 }))
m.paint(skin, 'leather')
hull(m, spline(skull.map(([s, a, b, wide]) => { const high = on(s, a), low = on(s, -b); return [high[2], high[1], low[2], low[1], wide * size] }), far ? 1 : 2), { sides: far ? 5 : 12, flat: .8, colour: (p) => mix(dark, mul(dark, 1.9), smooth(.16, .21, ((p[2] - start) * way[0] + (p[1] - top) * way[1]) / size)) })
curly(() => m.ball(on(.02, .05), .062 * size, .045 * size, .06 * size))
for (const side of [1, -1]) {
m.paint(skin, 'leather').tube([[...on(.045, .01, side * .05), .016, .016], [...on(.055, .0, side * .11), .042, .018], [...on(.07, -.022, side * .16), .03, .012], [...on(.08, -.034, side * .185), .006, .006]], { sides: far ? 3 : 7 })
if (far) continue
m.paint(0x8a6a3c, 'leather').ball(on(.09, .025, side * .056), .014, .014, .014)
m.paint(0x0a0705, 'leather').ball(on(.092, .028, side * .064), .008, .01, .01)
m.paint(0xf4efe4, 'matte').ball(on(.086, .036, side * .068), .0035, .0035, .0035)
m.paint(0x120c08, 'leather').ball(on(.222, .01, side * .014), .007, .006, .007)
}
m.part = 'still'
})
m.pivot = 0
}

export const ewe = (m) => beast(m, { wool: 0xcfc4aa })
export const eweGrazing = (m) => beast(m, { wool: 0xc2b296, pose: 'graze' })
export const lamb = (m) => beast(m, { wool: 0xdad2bd, skin: 0x3a2e26, lamb: true })
