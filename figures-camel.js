import { rgb, mul, mix, smooth, noise } from './kit.js'
import { scale } from './figures-base.js'
import { spline, hull } from './figures-hide.js'

const tall = 1.5
const trunk = [
[-.45, .99, -.44, .84, .045], [-.42, 1.07, -.42, .76, .125], [-.32, 1.1, -.32, .73, .155], [-.18, 1.11, -.18, .68, .165], [-.04, 1.12, -.04, .62, .18],
[.1, 1.13, .1, .575, .19], [.23, 1.13, .24, .57, .18], [.33, 1.11, .36, .62, .15], [.41, 1.03, .46, .69, .1], [.45, .93, .49, .79, .04],
]
const hump = [[-.37, 1.08, -.37, .98, .03], [-.27, 1.18, -.27, .94, .11], [-.15, 1.3, -.15, .92, .15], [-.04, 1.345, -.04, .92, .158], [.08, 1.28, .08, .93, .148], [.2, 1.18, .2, .97, .115], [.3, 1.11, .3, 1.01, .03]]
const skull = [[-.025, .018, .02, .035], [.02, .046, .056, .062], [.085, .042, .068, .056], [.15, .032, .052, .04], [.215, .036, .048, .042], [.265, .032, .042, .037], [.29, .008, .018, .014]]

const beast = (m, { body, belly, shag }) => {
const far = m.level.seg > .3, round = far ? 6 : 18
const tone = rgb(body), pale = rgb(belly), thick = rgb(shag), dark = rgb(0x241a12)
const knot = (p) => 1 + (far ? .06 : .15) * (Math.abs(noise(p[2] * 17 + p[0] * 8, p[1] * 17 + p[0] * 15) - .5) * 1.6 - .25)
const hide = (p) => mul(mix(mix(tone, pale, smooth(.78, .62, p[1])), mul(tone, .72), smooth(.4, .12, p[1])), .9 + .2 * noise(p[2] * 9 + p[0] * 4, p[1] * 9))
const coat = (paint) => { m.paint(body, 'coat'); m.code = 48; paint() }
const wool = (paint) => { m.paint(shag, 'coat'); m.code = 56; paint() }
m.at([0, 0, 0], { s: tall }, () => {
coat(() => hull(m, spline(trunk, far ? 1 : 3), { sides: round, colour: hide, flat: .9 }))
const barrel = m.piece
wool(() => hull(m, spline(hump, far ? 1 : 3), { sides: round, piece: barrel, knot, flat: .9, colour: (p) => mix(hide([p[0], 1, p[2]]), thick, smooth(1.12, 1.4, p[1])) }))
m.pivot = .66 * tall * scale
for (const [z, x, part, hind] of [[.31, .105, 'left', 0], [.31, -.105, 'right', 0], [-.31, .105, 'right', 1], [-.31, -.105, 'left', 1]]) m.wrist(part, [], () => {
const at = (y, dz, r) => [x * (y > .7 ? .85 : 1), y, z + dz, r * (far ? 1.45 : 1)]
const way = hind ? [at(.9, .03, .095), at(.76, .03, .08), at(.6, .02, .046), at(.47, -.06, .034), at(.42, -.05, .027), at(.12, -.015, .02), at(.055, 0, .027)]
: [at(.86, -.01, .08), at(.7, 0, .055), at(.5, .005, .03), at(.41, .012, .04), at(.35, .008, .025), at(.11, .002, .019), at(.055, .012, .027)]
coat(() => m.tube(way, { sides: far ? 3 : 8, colour: (p) => hide([p[0], p[1], 0]) }))
m.paint(0x3a2c1e, 'leather'); hull(m, [[z - .035, .05, z + .045, .05, .03], [z - .045, 0, z + .075, 0, .048]], { sides: far ? 4 : 8, side: x, flat: 1, colour: () => rgb(0x3a2c1e) })
})
coat(() => m.tube([[0, 1.02, -.43, .032], [0, .9, -.49, .018], [0, .68, -.49, .014]], { sides: far ? 3 : 6, colour: () => mul(tone, .85) }))
m.paint(shag, 'hair').tube([[0, .7, -.49, .014], [0, .6, -.49, .034], [0, .5, -.485, .004]], { sides: far ? 3 : 7 })
m.graze = .42 * tall; m.part = 'graze'
const cubic = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d
const neck = (t) => [cubic(.34, .7, .85, .77, t), cubic(1.05, .8, .92, 1.45, t), cubic(.43, .86, .99, .86, t), cubic(.66, .52, .84, 1.34, t), cubic(.128, .095, .062, .062, t)]
const steps = far ? 4 : 14, row = Array.from({ length: steps + 1 }, (_, i) => neck(i / steps))
coat(() => hull(m, row, { sides: far ? 5 : 14, piece: barrel, flat: .95, colour: (p) => hide([p[0], Math.max(.8, p[1]), p[2] * .3]) }))
wool(() => hull(m, row.slice(far ? 0 : 1, far ? 4 : 11).map(([, , z, y, wide], i, list) => { const thin = Math.sin(Math.PI * (i + .5) / list.length); return [z - .03, y + .05, z + .035 * thin, y - .17 * thin, wide * .72] }), { sides: far ? 4 : 10, piece: barrel, knot, flat: 1, colour: () => mix(tone, thick, .9) }))
const lean = 1.42, way = [Math.sin(lean), -Math.cos(lean)], face = [Math.cos(lean), Math.sin(lean)], top = 1.415, start = .8
const size = 1.28, on = (s, out = 0, x = 0) => [x * size, top + (way[1] * s + face[1] * out) * size, start + (way[0] * s + face[0] * out) * size]
const along = (p) => ((p[2] - start) * way[0] + (p[1] - top) * way[1]) / size
coat(() => hull(m, spline(skull.map(([s, a, b, wide]) => { const high = on(s, a), low = on(s, -b); return [high[2], high[1], low[2], low[1], wide * size] }), far ? 1 : 2), { sides: far ? 5 : 12, piece: barrel, flat: .8, colour: (p) => mix(hide([p[0], 1, 0]), mul(pale, .8), smooth(.19, .24, along(p))) }))
for (const side of [1, -1]) {
coat(() => m.tube([[...on(.028, .03, side * .044), .022], [...on(.012, .058, side * .066), .026], [...on(.006, .074, side * .074), .01]], { sides: far ? 3 : 6, colour: () => tone }))
if (far) continue
m.paint(0x0d0906, 'leather').ball(on(.088, .022, side * .052), .014, .013, .015)
coat(() => m.tube([[...on(.06, .04, side * .048), .007], [...on(.09, .044, side * .06), .011], [...on(.12, .032, side * .045), .006]], { sides: 4, colour: () => mul(tone, .8) }))
m.paint(0x120c08, 'leather').ball(on(.278, .02, side * .018), .007, .006, .012)
}
if (!far) m.paint(0x241a12, 'leather').tube([[...on(.19, -.04, .044), .004], [...on(.27, -.022, .036), .004], [...on(.292, -.005), .004], [...on(.27, -.022, -.036), .004], [...on(.19, -.04, -.044), .004]], { sides: 4, colour: () => dark })
m.part = 'still'
})
m.pivot = 0
}

export const camel = (m) => beast(m, { body: 0xa47d4a, belly: 0xbb9a68, shag: 0x6e4a28 })
export const camelDark = (m) => beast(m, { body: 0x6c4a2c, belly: 0x86633e, shag: 0x3c2818 })
