import { add, out, spindle, strap } from './models-cropland-plants.js'

const clump = (p, x, y, z, rx, high, rz, shades, sides = 6, twist = 0) => {
if (!p.step) { const wider = rx < .04 ? 1.8 : 1.3; rx *= wider; rz *= wider; high *= 1.15 }
const ring = (t, far) => Array.from({ length: sides }, (_, n) => {
const a = n / sides * Math.PI * 2 + twist, lump = 1 + (n % 2 ? .1 : -.07)
return { at: [x - Math.sin(a) * rx * far * lump, y + high * t, z - Math.cos(a) * rz * far * lump], normal: [-Math.sin(a), t * 2 - .8, -Math.cos(a)] }
})
const low = ring(.24, .9), up = sides > 4 ? ring(.7, .84) : null, rim = up ?? low
for (let n = 0; n < sides; n++) {
const m = (n + 1) % sides, shade = shades[1]
p.hued([[x, y, z], low[m].at, low[n].at], [[0, -1, 0], low[m].normal, low[n].normal], [shades[0], shades[0], shades[0]])
if (up) { p.hued([low[n].at, low[m].at, up[m].at], [low[n].normal, low[m].normal, up[m].normal], [shades[0], shades[0], shade]); p.hued([low[n].at, up[m].at, up[n].at], [low[n].normal, up[m].normal, up[n].normal], [shades[0], shade, shade]) }
p.hued([rim[n].at, rim[m].at, [x, y + high, z]], [rim[n].normal, rim[m].normal, [0, 1, 0]], [shade, shade, shades[2]])
}
}

const bead = (p, at, size, shades, sides = 3, kind = 'glow') => (p.paint(shades[1], kind), spindle(p, [at[0], at[1] - size, at[2]], [at[0], at[1] + size, at[2]], size * 1.05, shades, sides, .5))

const ripe = [0x800000, 0xd00000, 0xa80000, 0xe80800]

export const coffee = {
solid: true, big: 1.15, wild: 2, lined: 3, reach: .09, gap: 0, single: true,
draw: (p, x, z, i, way, roll, fat) => {
const high = .074 + roll(i + 3) * .016
clump(p, x, .004, z, .033, high, .033, [0x0c2c08, 0x164c10, 0x2c7418], p.step ? 6 : 4, way)
if (!p.step) { for (let k = 0; k < 4; k++) bead(p, out(x, .035 + k % 2 * .03, z, .6 + k * .75, .033, 0), .013, ripe); return }
for (let k = 0; k < 7; k++) {
const a = way + k * 2.39996, y = .014 + (k % 3) * .015
strap(p, out(x, y, z, a, .018, .006), out(x, y, z, a, .036, .01), out(x, y, z, a, .054, -.01), .014, a, k % 2 ? 0x144808 : 0x1c5c0c, k % 2 ? 0x3c8c20 : 0x2c7418)
}
for (let k = 0; k < 5; k++) {
const a = k * 1.27 + way, far = k ? .031 : .006, y = k ? .03 + (k % 2) * .022 : high + .002
for (let n = 0; n < 3; n++) bead(p, out(x, y + (n === 1 ? .006 : 0), z, a + (n - 1) * (k ? .3 : 2.1), far + (n === 1 ? .007 : 0), 0), .0098, ripe)
}
},
}

export const tea = {
solid: true, wild: 2, lined: 3, reach: .075, gap: 0, single: true,
draw: (p, x, z, i, way, roll) => {
const high = .046 + roll(i + 3) * .008
clump(p, x, 0, z, .063, high, .037, [0x1c5408, 0x3c9014, 0x74c420], p.step ? 7 : 5)
for (let k = 0; k < (p.step ? 9 : 2); k++) {
const a = k * 2.39996 + way, far = Math.sqrt((k + .4) / 9), at = [x + Math.cos(a) * far * .042, high * (1.06 - far * far * .3), z + Math.sin(a) * far * .027]
p.paint(k % 3 ? 0xb4e838 : 0xd8f468)
p.vane(add(at, [-.009, -.002, 0]), add(at, [.001, .011, -.002]), add(at, [.002, -.001, .006]))
p.vane(add(at, [.009, -.002, 0]), add(at, [.001, .011, -.002]), add(at, [.002, -.001, -.007]))
}
},
}

const orange = [0xa04400, 0xf07000, 0xd06000, 0xff7c00]
const podShades = [[0xa86800, 0xffc400, 0xe89c00, 0xffe040], [0x983c00, 0xff7400, 0xd85800, 0xffa020], [0x6c0c00, 0xd82800, 0xa81800, 0xf05010]]

export const cocoa = {
solid: true, big: 1.2, wild: 1, lined: 2, reach: .04, gap: 0, single: true,
draw: (p, x, z, i, way, roll) => {
const high = .112 + roll(i + 3) * .018, back = z - .022
p.paint(0x8c6440, 'wood'); p.tube([[x, -.006, z, .013], [x + .003, high * .6, z - .002, .0095], [x, high, back, .006]], p.step ? 5 : 3)
for (let k = 0; k < (p.step ? 5 : 3); k++) {
const side = k % 2 ? 1 : -1, y = .082 - k * .015, foot = [x + side * .008, y + .014, z + .008]
spindle(p, [x + side * (.026 + roll(i + k) * .006), y - .034, z + .014 + (k % 3) * .004], foot, .0158, podShades[(i + k) % 3], p.step ? 5 : 3, .5)
}
clump(p, x, high - .006, back - .006, .052, .045, .042, [0x14400c, 0x2c6c14, 0x58941c], p.step ? 7 : 4, way)
if (!p.step) return
for (let k = 0; k < 7; k++) { const a = Math.PI * (.85 + k * .22); strap(p, out(x, high + .012, back, a, .03, 0), out(x, high + .012, back, a, .06, .006), out(x, high + .012, back, a, .082, -.02), .015, a, k % 2 ? 0x25600c : 0x387814, 0x60981c) }
},
}

export const chilli = {
solid: true, big: 1.15, wild: 2, lined: 4, reach: .08, gap: 0, single: true,
draw: (p, x, z, i, way, roll) => {
const high = .056 + roll(i + 3) * .016
p.paint(0x4c6414); p.tube([[x, -.004, z, .0045], [x, high * .6, z, .003]], 3)
clump(p, x, high * .42, z, .026, high * .62, .026, [0x245c04, 0x479410, 0x7cc420], p.step ? 6 : 4, way)
if (p.step) for (let k = 0; k < 5; k++) { const a = way + k * 1.3; strap(p, out(x, high * .65, z, a, .012, 0), out(x, high * .65, z, a, .03, .012), out(x, high * .65, z, a, .048, 0), .01, a, k % 2 ? 0x327008 : 0x4c9410) }
for (let k = 0; k < (p.step ? 7 : 3); k++) {
const a = .2 + k * (p.step ? .47 : 1.2) + roll(i + k) * .2, y = high * (.82 + (k % 3) * .16)
p.paint(0xd80c00, 'glow'); spindle(p, out(x, y - .037, z, a, p.step ? .051 : .066, 0), out(x, y, z, a, p.step ? .03 : .04, 0), p.step ? .0102 : .016, [0x800000, 0xd80c00, 0xb00800, 0xf01800], 3, .66)
}
},
}

export const citrus = {
solid: true, wild: 1, lined: 2, reach: .04, gap: 0, single: true,
draw: (p, x, z, i, way, roll) => {
const high = .1 + roll(i + 3) * .014, mid = .032 + high / 2
p.paint(0x6c4824, 'wood'); p.tube([[x, -.006, z, .011], [x, .045, z, .008]], p.step ? 5 : 3)
clump(p, x, .032, z, .055, high, .052, [0x0c3408, 0x1c5814, 0x3c8824], p.step ? 8 : 5, way)
for (let k = 0; k < (p.step ? 11 : 5); k++) {
const a = .1 + (k * .618 % 1) * 2.94 + (k % 4 === 3 ? 3.14 : 0), t = (k * .414 + .12) % 1, far = .056 - Math.abs(t - .45) * .022
bead(p, out(x, mid + (t - .5) * high * .72, z, a, far, 0), p.step ? .0122 : .016, orange, p.step ? 4 : 3)
}
},
}

export const olive = {
solid: true, wild: 1, lined: 2, reach: .04, gap: 0, single: true,
draw: (p, x, z, i, way, roll) => {
const lean = roll(i + 2) < .5 ? -1 : 1, sides = p.step ? 5 : 3
p.paint(0x8c7860, 'wood')
p.tube([[x - lean * .004, -.008, z, .021], [x + lean * .018, .022, z + .006, .012], [x - lean * .012, .048, z, .011], [x + lean * .004, .066, z, .009]], sides)
p.tube([[x - lean * .012, .046, z, .008], [x - lean * .042, .088, z + .004, .004]], 3)
p.tube([[x + lean * .004, .064, z, .007], [x + lean * .036, .096, z - .006, .004]], 3)
for (const [k, [dx, y, dz, r]] of [[-.045, .072, .006, .032], [.04, .084, -.008, .034], [-.004, .098, -.006, .032], [.008, .068, .022, .022]].entries()) {
clump(p, x + dx * lean, y, z + dz, r, r * 1.05, r * .9, [0x42583a, 0x728a64, 0xa4b890], p.step ? 6 : 4, way + k)
if (p.step) for (let n = 0; n < 5; n++) { const a = way + n * 1.26 + k; strap(p, out(x + dx * lean, y + r * .55, z + dz, a, r * .6, 0), out(x + dx * lean, y + r * .55, z + dz, a, r * 1.05, .006), out(x + dx * lean, y + r * .55, z + dz, a, r * 1.45, 0), .0048, a, n % 2 ? 0x8ca484 : 0x60784c, 0xb8c8a8) }
}
if (p.step) for (let k = 0; k < 6; k++) bead(p, out(x, .08 + (k % 3) * .01, z, .4 + k * .46, .052, 0), .0055, [0x14081c, 0x3c2448, 0x2c1834, 0x5c3c68])
},
}

export const tobacco = {
solid: true, wild: 2, lined: 3, reach: .08, gap: 0, single: true,
draw: (p, x, z, i, way, roll) => {
const high = .105 + roll(i + 3) * .028
p.paint(0x88a83c); p.tube([[x, -.004, z, .0055], [x, high, z, .0028]], 3)
for (let k = 0; k < (p.step ? 9 : 4); k++) {
const a = way + k * 2.2, tier = k / (p.step ? 9 : 4), y = .012 + tier * high * .72, far = .074 - tier * .034
strap(p, [x, y, z], out(x, y, z, a, far * .55, .028), out(x, y, z, a, far, .004), far * .34, a, k % 2 ? 0x74a830 : 0x90bc40, k % 2 ? 0x9cc850 : 0xb8d868)
}
for (let k = 0; k < (p.step ? 4 : 1); k++) { const a = way + k * 1.9, far = k ? .014 : 0; bead(p, out(x, high + (k ? .008 : .018), z, a, far, 0), p.step ? .0095 : .014, [0xb04870, 0xff8cb4, 0xe86894, 0xffc0d8], p.step ? 4 : 3) }
},
}

const wood = 0x8c6030, wicker = 0xc89848
const scatter = (p, count, x, y, z, w, d, colours, size) => {
for (let k = 0; k < count; k++) { const at = [x + (k * .618 % 1 - .5) * w, y + (k % 3) * .001, z + (k * .414 % 1 - .5) * d]; p.paint(colours[k % colours.length]); p.vane(add(at, [-size, 0, 0]), add(at, [0, 0, size * .7]), add(at, [size, .002, 0])); p.vane(add(at, [-size, 0, 0]), add(at, [size, .002, 0]), add(at, [0, 0, -size * .7])) }
}
const tray = (p, x, z, w, d, floor, colours, count) => {
p.paint(floor); p.box(x, -.006, z, w, .016, d)
p.paint(0xc89858, 'wood'); for (const side of [-1, 1]) { p.box(x, -.006, z + side * d / 2, w + .008, .024, .008); p.box(x + side * w / 2, -.006, z, .008, .024, d) }
scatter(p, p.step ? count : count / 5, x, .012, z, w * .86, d * .82, colours, p.step ? .0062 : .012)
}
const heap = (p, x, y, z, r, colours, count, size, kind) => { for (let i = 0; i < count; i++) { const a = i * 2.39996, far = r * Math.sqrt((i + .3) / count); bead(p, [x + Math.cos(a) * far, y + (r - far) * .65, z + Math.sin(a) * far], size, colours, 4, kind) } }
const basket = (p, x, z, r, high) => {
p.paint(wicker); p.cone(x, -.02, z, r * .74, r, high + .02, 9); p.paint(wood); p.cone(x, high, z, r * 1.08, r * 1.08, .008, 9)
heap(p, x, high + .004, z, r * .88, [0x3c8010, 0xa8e030, 0x70b820, 0xd4f460], p.step ? 9 : 4, p.step ? .012 : .018, 'plain')
}

export const treeProps = {
coffeeMat: (p) => tray(p, 0, 0, .15, .105, 0xf0d89c, [0x6c3410, 0x8c481c, 0x54280c], 60),
cocoaTray: (p) => tray(p, 0, 0, .125, .09, 0xd8b06c, [0x6c2c08, 0x8c4014, 0x501e0a], 50),
teaPicking: (p) => { basket(p, -.035, 0, .044, .055); basket(p, .05, .022, .032, .036) },
orangeCrate: (p) => {
p.paint(wood, 'wood'); p.box(0, -.02, 0, .115, .05, .085)
p.paint(0xc89858, 'wood'); for (const z of [-.043, .043]) p.box(0, -.004, z, .12, .012, .006)
heap(p, 0, .034, 0, .046, orange, p.step ? 12 : 5, p.step ? .015 : .022)
heap(p, .078, .004, .034, .018, orange, 3, .014)
},
olivePress: (p) => {
p.paint(0xb4aca0, 'stone'); p.cone(-.03, -.012, 0, .056, .056, .03, 10); p.paint(0x948c80, 'stone'); p.tube([[-.052, .046, 0, .032], [-.026, .046, 0, .032]], 9, true, true); p.paint(wood, 'wood'); p.box(-.012, .042, 0, .07, .008, .008)
for (const [x, z, s] of [[.056, -.012, 1], [.092, .018, .72]]) { p.paint(0xc4673a); p.cone(x, -.012, z, .016 * s, .03 * s, .04 * s, 8); p.cone(x, -.012 + .04 * s, z, .03 * s, .012 * s, .032 * s, 8); p.paint(0xe09060); p.cone(x, -.012 + .072 * s, z, .012 * s, .016 * s, .012 * s, 7) }
},
tobaccoRack: (p) => {
p.paint(wood, 'wood'); for (const x of [-.078, .078]) p.box(x, -.01, 0, .011, .13, .011); p.box(0, .116, 0, .172, .01, .012)
for (let i = 0; i < 7; i++) { const x = -.06 + i * .02, low = .036 + (i % 3) * .01, colours = [0xc87c24, 0x9c5414, 0xe0a038]; strap(p, [x, .116, .006], [x, .082, .014], [x, low, .01], .012, Math.PI / 2, colours[i % 3], colours[(i + 1) % 3]) }
},
spiceSacks: (p) => {
for (const [x, z, r, heapColour] of [[-.062, 0, .034, 0xc80800], [.012, -.014, .034, 0xf0a000], [.07, .022, .03, 0x70300a]]) {
p.paint(0xd0b27a, 'cloth'); p.tube([[x, -.006, z, r * .86], [x, .02, z, r * 1.14], [x, .04, z, r * .94]], 8)
p.paint(0xf0dcae, 'cloth'); p.tube([[x, .036, z, r * 1.02], [x, .052, z, r * 1.18]], 8)
p.paint(heapColour, 'glow'); p.cone(x, .046, z, r * 1.02, r * .1, r * .9, p.step ? 9 : 5)
}
},
}
