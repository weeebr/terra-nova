import { rgb, mul, smooth, noise } from './kit.js'
import { scale } from './figures-base.js'
import { spline, hull } from './figures-hide.js'

const trunk = [
[-1.1, 1.66, -1.08, 1.42, .08], [-1.02, 1.92, -.98, 1.22, .34], [-.76, 2.1, -.76, 1.06, .49], [-.38, 2.06, -.38, 1.0, .52],
[.02, 2.05, .02, .96, .53], [.42, 2.18, .42, 1.06, .52], [.72, 2.08, .76, 1.2, .43], [.88, 1.9, .94, 1.45, .2],
]
const head = [[.68, 2.2, .72, 1.4, .3], [.92, 2.42, .94, 1.42, .39], [1.16, 2.47, 1.18, 1.5, .36], [1.34, 2.3, 1.33, 1.52, .28], [1.45, 2.02, 1.38, 1.56, .2], [1.46, 1.82, 1.4, 1.66, .09]]
const snout = [[0, 1.86, 1.34, .2], [0, 1.52, 1.52, .15], [0, 1.08, 1.6, .112], [0, .66, 1.58, .085], [0, .42, 1.66, .066], [0, .36, 1.82, .052], [0, .47, 1.91, .042]]
const legs = [[.33, .55, 'left'], [-.33, .55, 'right'], [.34, -.66, 'right'], [-.34, -.66, 'left']]
const ivory = 0xe6dcc0

export const pachyderm = (m, { body = 0x827a72, free = false } = {}) => {
const far = m.level.seg > .3, lean = m.level.cut > .015
const fine = far ? 1 : lean ? 2 : 3, round = far ? 6 : lean ? 12 : 15, limb = far ? 5 : lean ? 8 : 9
const tone = rgb(body)
const hide = (p) => mul(tone, (.82 + .2 * smooth(.3, 1.5, p[1])) * (.93 + .14 * noise(p[2] * 4 + p[0] * 3, p[1] * 4)))
const skin = (dim = 1) => { m.paint(mul(tone, dim), 'coat'); m.code = 36 }
for (const [x, z, part] of legs) m.wrist(part, [[part, [[x, 1.3, z], [x, .7, z + .03], [x, .06, z]].map((p) => m.point(p))]], () => {
const front = z > 0
skin()
m.tube([[x * .85, 1.55, z, .25], [x, 1.05, z + (front ? 0 : .05), .2], [x, .62, z + (front ? .04 : -.03), .16], [x, .3, z + .02, .145], [x, .1, z + .02, .165], [x, 0, z + .02, .18]], { sides: limb, colour: (p) => mul(tone, .72 + .26 * smooth(.1, 1.3, p[1])) })
if (!far) for (const t of [-.085, 0, .085]) m.paint(0xcfc4ae, 'matte').ball([x + t, .055, z + .18 - Math.abs(t) * .35], .034, .045, .028, { sides: 5, rings: 3 })
})
skin()
hull(m, spline(trunk, fine), { sides: round, flat: .88, colour: hide })
m.tint(mul(tone, .8), 'leather').tube([[0, 1.68, -1.08, .06], [0, 1.2, -1.2, .032], [0, .84, -1.18, .026]], { sides: far ? 3 : 6 })
m.paint(0x2a2420, 'leather').tube([[0, .86, -1.18, .034], [0, .72, -1.17, .058], [0, .58, -1.15, .008]], { sides: far ? 3 : 6 })
skin()
hull(m, spline(head, far ? 1 : 2), { sides: far ? 6 : lean ? 10 : 13, flat: .9, colour: hide })
if (free) { m.graze = 1.5; m.part = 'graze' }
skin()
m.tube(spline(snout, far ? 1 : lean ? 2 : 3), { sides: far ? 4 : lean ? 7 : 9, colour: (p) => mul(tone, .86 + .12 * smooth(.6, 1.7, p[1])) })
m.part = 'still'
for (const s of [1, -1]) {
skin(.9)
m.sheet((u, v) => {
const out = Math.sin(Math.PI * (.14 + .76 * v)) * (1 - .14 * v), ripple = .07 * Math.sin(u * 3.4 + v * 2)
return [s * (.33 + u * .86 * out + ripple * u), 2.48 - v * 1.22 - u * (.08 - .3 * v) * out, 1.12 - u * .2 * out - .16 * v + ripple]
}, far ? 2 : lean ? 4 : 6, far ? 4 : lean ? 6 : 8, { colour: (p, u) => mul(tone, u > .84 ? 1.14 : .9 - .34 * smooth(.45, .05, u)), two: .022 })
m.paint(ivory, 'matte').tube(spline([[s * .19, 1.66, 1.32, .068], [s * .25, 1.2, 1.58, .055], [s * .28, 1.02, 1.92, .036], [s * .24, 1.16, 2.18, .004]], far || lean ? 1 : 3), { sides: far ? 4 : 8 })
if (far) continue
m.paint(0x14100c, 'leather').ball([s * .295, 1.98, 1.31], .026, .024, .028, { sides: 8, rings: 5 })
}
}

export const elephant = (m) => {
m.pivot = 1.3 * scale
pachyderm(m, { free: true })
}
