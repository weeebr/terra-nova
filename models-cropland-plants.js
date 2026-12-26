import { unit } from './models-base.js'

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const add = (a, b, t = 1) => a.map((v, i) => v + b[i] * t)
export const out = (x, y, z, way, far, rise) => [x + Math.cos(way) * far, y + rise, z + Math.sin(way) * far]

export const spindle = (p, from, to, girth, shades, sides = 4, belly = .42) => {
const along = unit(add(to, from, -1)), u = unit(cross(along, Math.abs(along[1]) > .95 ? [1, 0, 0] : [0, 1, 0])), w = cross(along, u)
const mid = from.map((v, i) => v + (to[i] - v) * belly)
const ring = Array.from({ length: sides }, (_, n) => {
const a = n / sides * Math.PI * 2, normal = u.map((v, i) => v * Math.cos(a) + w[i] * Math.sin(a))
return { at: add(mid, normal, girth), normal }
})
for (let n = 0; n < sides; n++) {
const a = ring[n], b = ring[(n + 1) % sides], shade = shades[1 + n % 2]
p.hued([from, b.at, a.at], [along.map((v) => -v), b.normal, a.normal], [shades[0], shade, shade])
p.hued([a.at, b.at, to], [a.normal, b.normal, along], [shade, shade, shades[3]])
}
}

export const strap = (p, from, mid, to, wide, way, colour, tip = colour) => {
const side = [-Math.sin(way) * wide, 0, Math.cos(way) * wide]
p.paint(colour); p.vane(add(from, side, -.4), add(from, side, .4), add(mid, side)); p.vane(add(from, side, -.4), add(mid, side), add(mid, side, -1))
p.paint(tip); p.vane(add(mid, side, -1), add(mid, side), to)
}

const bale = (p, x, y, z) => { p.paint(0xc8c0a8, 'cloth'); p.box(x, y, z, .07, .045, .052, .85); p.paint(0x6a4a2a); p.box(x, y - .001, z, .01, .048, .055, .85) }

export const wheat = {
mass: 0xa87408, body: .125, wild: 30, lined: 11, reach: .095, gap: .048,
draw: (p, x, z, i, way, roll, fat) => {
const high = .09 + roll(i + 3) * .045, lean = .012 + roll(i + 9) * .022
const neck = out(x, 0, z, way, lean, high), tip = out(neck[0], high, neck[2], way, .012 + lean * .5, .05)
strap(p, [x, -.004, z], out(x, 0, z, way, lean * .3, high * .55), neck, .0042 * fat, way, 0x86640a, 0xb47c08)
p.paint(0xc08008)
spindle(p, neck, tip, .0135 * fat, i % 3 ? [0x7a4800, 0xd08800, 0xb06c00, 0xf0b418] : [0x6c3c00, 0xb87000, 0x985800, 0xdc9a10], p.step ? 4 : 3)
if (p.step < 2) return
p.paint(0xd89c14)
for (const k of [-1, 0, 1]) p.vane(add(tip, [0, -.012, 0]), add(tip, [.0012, -.006, 0]), out(tip[0], tip[1], tip[2], way + k * 1.7, .009, .024 - Math.abs(k) * .006))
if (i % 3 === 0) strap(p, [x, .012, z], out(x, 0, z, way + 2.2, .026, high * .45), out(x, 0, z, way + 2.2, .048, high * .34), .004, way + 2.2, 0x6c7418, 0x9c8414)
},
}

export const rice = {
wild: 17, lined: 12, reach: .12, size: 1.3,
draw: (p, x, z, i, way, roll, fat) => {
const high = .058 + roll(i + 3) * .028
for (let k = 0; k < (p.step ? 6 : 3); k++) {
const a = way + k * 2.39996, far = .01 + (k % 3) * .008, tall = high * (1 - (k % 3) * .14)
strap(p, [x, .004, z], out(x, 0, z, a, far * .5, tall), out(x, 0, z, a, far * 1.9, tall * .9), .0072 * fat, a, k % 2 ? 0x5c9800 : 0x78b000, k % 2 ? 0x8cbc08 : 0xacc818)
}
if (i % 2) return
p.paint(0xb89010)
for (const k of p.step ? [0, 1] : [0]) { const a = way + 1.2 + k * 3; spindle(p, out(x, high, z, a, .006, .004), out(x, high, z, a, .03, -.014), .0058 * fat, [0x806000, 0xc89c10, 0xa87c08, 0xe4c038], 3) }
},
pond: (p, rim) => {
p.paint(0x7ca4a8)
for (let i = 1; i + 1 < rim.length; i++) p.face3([rim[0][0], .008, rim[0][1]], [rim[i][0], .008, rim[i][1]], [rim[i + 1][0], .008, rim[i + 1][1]], [0, 1, 0])
p.paint(0x7a5c22)
p.tube([...rim, rim[0], rim[1]].map(([x, z]) => [x, .01, z, .0095]), p.step > 1 ? 5 : 3)
},
}

export const maize = {
mass: 0x3c6408, body: .1, wild: 8, lined: 5, reach: .09, gap: 0, single: true,
draw: (p, x, z, i, way, roll, fat) => {
const high = .15 + roll(i + 3) * .05
p.paint(0x54780a); p.tube([[x, -.004, z, .0068 * fat], [x, high, z, .0034 * fat]], 3)
for (let k = 0; k < (p.step ? 5 : 3); k++) {
const a = way + k * 2.6, y = high * (.16 + k * .17), far = .062 - k * .006
strap(p, [x, y, z], out(x, y, z, a, far * .55, .03), out(x, y, z, a, far, .002), .0095 * fat, a, k % 2 ? 0x386800 : 0x487c00, k % 2 ? 0x5c8a04 : 0x6e9a08)
}
for (const [face, level] of i % 2 ? [[.5 + roll(i + 7) * 2.1, .5]] : [[.3 + roll(i + 7), .58], [2.2 + roll(i + 9) * .6, .36]]) {
p.paint(0xffb800)
spindle(p, out(x, high * level, z, face, .01, 0), out(x, high * level, z, face, .036, .062), .0165 * fat, [0xa87000, 0xffcc00, 0xeca400, 0xffe058], p.step ? 5 : 3, .5)
strap(p, out(x, high * level - .008, z, face, .008, 0), out(x, high * level, z, face, .026, .006), out(x, high * level, z, face, .044, .026), .0065 * fat, face, 0x88a41c)
}
p.paint(0xc8a048)
for (let k = 0; k < (p.step > 1 ? 4 : 2); k++) { const a = way + k * 1.7; p.vane([x - .002, high, z], [x + .002, high, z], out(x, high, z, a, .02, .034 - k * .004)) }
},
}

export const cane = {
mass: 0x48700c, body: .12, wild: 13, lined: 6, reach: .085, gap: .036,
draw: (p, x, z, i, way, roll, fat) => {
const high = .15 + roll(i + 3) * .07, top = out(x, 0, z, way, .014, high)
const bands = p.step ? 4 : 1
for (let k = 0; k < bands; k++) {
const at = (t) => [x + (top[0] - x) * t, high * t, z + (top[2] - z) * t, .0062 * fat]
p.paint(k % 2 ? (i % 2 ? 0x7a3c34 : 0x8c7a14) : (i % 2 ? 0xa8743c : 0xb8a428)); p.tube([at(k / bands), at((k + 1) / bands)], 3)
}
for (let k = 0; k < (p.step ? 4 : 2); k++) { const a = way + k * 1.9; strap(p, top, out(top[0], high, top[2], a, .032, .036 - k * .006), out(top[0], high, top[2], a, .068, -.004 - k * .006), .0048 * fat, a, 0x4c8408, 0x80a818) }
},
}

export const vine = {
mass: 0x365404, body: .07, wild: 3, lined: 3, reach: .065, gap: 0, single: true,
draw: (p, x, z, i, way, roll, fat) => {
p.paint(0x8a6438, 'wood'); if (p.step) { p.box(x - .024, -.006, z, .01, .145, .01); p.box(x + .024, -.006, z, .01, .145, .01); p.box(x, .122, z, .058, .007, .007) } else p.box(x, -.006, z, .012, .14, .012)
p.paint(0x54381c); p.tube([[x + .012, -.004, z + .006, .0075], [x - .006, .034, z, .005], [x + .004, .062, z, .0035]], 4)
const leaves = p.step ? 13 : 3
for (let k = 0; k < leaves; k++) {
const a = way + k * 2.39996, far = .014 + (k % 3) * .012, y = .058 + (k % 4) * .014 + roll(i + k) * .008
strap(p, out(x, y, z, a, far * .2, .006), out(x, y, z, a, far, .008), out(x, y, z, a, far + .024, -.012), .017 * fat, a, [0x2e5800, 0x446c00, 0x587c08][k % 3])
}
p.paint(0x561470)
for (let k = 0; k < (p.step ? 4 : 1); k++) {
const a = .4 + k * .75 + roll(i + k) * .5, top = out(x, .066 - (k % 2) * .012, z, a, .032, 0), end = [top[0], top[1] - .046 * fat, top[2]]
spindle(p, end, top, .014 * fat, [0x2c0444, 0x6c14a0, 0x50087c, 0x8c38b8], p.step ? 5 : 3, .66)
}
},
}

export const cotton = {
mass: 0x40580c, body: .045, wild: 4, lined: 4, reach: .07, gap: 0, single: true,
draw: (p, x, z, i, way, roll, fat) => {
const high = .045 + roll(i + 3) * .025
p.paint(0x5a3418); p.tube([[x, -.004, z, .0045], [x, high, z, .002]], 3)
for (let k = 0; k < (p.step ? 8 : 4); k++) {
const a = way + k * 2.39996, y = .012 + (k % 4) * .012
strap(p, [x, y, z], out(x, y, z, a, .022, .012), out(x, y, z, a, .046, .002), .013 * fat, a, k % 2 ? 0x34500c : 0x4a6410)
}
for (let k = 0; k < (p.step ? 7 : 4); k++) {
const a = way + 1 + k * 2.2, far = k ? .018 + (k % 3) * .012 : 0, at = out(x, high + .014 - far * .6 + (k % 2) * .008, z, a, far, 0)
p.paint(0xd8d0bc)
spindle(p, add(at, [0, -.012 * fat, 0]), add(at, [0, .015 * fat, 0]), .0158 * fat, [0x807058, 0xe4ded0, 0xc8c0ac, 0xf4f0e4], p.step ? 5 : 3, .5)
}
},
}

const bloomer = (mass, heads) => ({
mass, body: .1, wild: 19, lined: 8, reach: .1, gap: .046,
draw: (p, x, z, i, way, roll, fat) => {
const high = .055 + roll(i + 3) * .035, neck = out(x, 0, z, way, .01 + roll(i + 9) * .014, high), tip = out(neck[0], high, neck[2], way, .008, .05)
strap(p, [x, -.004, z], out(x, 0, z, way, .004, high * .55), neck, .0036 * fat, way, 0x35600c, 0x4c7c10)
for (let k = 0; k < (p.step ? 3 : 1); k++) { const a = way + 1 + k * 2.1; strap(p, [x, .004, z], out(x, 0, z, a, .018, high * .5), out(x, 0, z, a, .038, high * .28), .0085 * fat, a, k % 2 ? 0x2f5a0c : 0x447410, 0x5c8c18) }
p.paint(mass)
spindle(p, neck, tip, .0165 * fat, heads, p.step ? 5 : 3, .38)
if (p.step < 1) return
for (const k of [-1, 1]) { const a = way + k * 1.5, foot = out(neck[0], high * .72, neck[2], a, .006, 0); spindle(p, foot, out(foot[0], foot[1], foot[2], a, .018, .03), .0105 * fat, heads, 3, .4) }
},
})

export const dyeRed = bloomer(0xa00000, [0x5c0000, 0xcc0000, 0x980000, 0xee0c04])
export const dyeBlue = bloomer(0x0c34b0, [0x061c6c, 0x1048d8, 0x0a34a8, 0x3c78f8])
export const dyeYellow = bloomer(0xd08800, [0x9c5800, 0xffac00, 0xd08000, 0xffc800])

export const harvestModels = {
cottonBales: (p) => { bale(p, -.035, -.004, 0); bale(p, .04, -.004, .012); bale(p, .002, .042, .004) },
cornCrib: (p) => {
p.paint(0x6c4a24, 'wood'); for (const x of [-.06, .06]) for (const z of [-.03, .03]) p.box(x, -.01, z, .01, .085, .01)
p.paint(0xd89c00); p.box(0, .012, 0, .112, .048, .05)
for (let i = 0; i < (p.step ? 14 : 4); i++) spindle(p, [-.05 + i % 7 * .016, .014 + Math.floor(i / 7) * .026, .022], [-.042 + i % 7 * .016, .036 + Math.floor(i / 7) * .026, .032], .007, [0x8a6000, 0xf4b800, 0xc89000, 0xffd840], 3)
p.paint(0x6c4a24, 'wood'); p.box(0, .066, 0, .15, .012, .082, .7)
},
caneStack: (p) => {
for (let i = 0; i < 9; i++) {
const row = i < 4 ? 0 : i < 7 ? 1 : 2, z = -.036 + (i - [0, 4, 7][row]) * .022 + row * .011, y = .012 + row * .019
p.paint(i % 2 ? 0xa8943c : 0x8a5a30); p.tube([[-.08, y, z, .01], [.07, y, z, .01]], 5, true, true)
}
},
}
