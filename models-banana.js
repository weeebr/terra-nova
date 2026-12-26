import { shape } from './models-base.js'
import { leaf, bunch } from './models-plant-kit.js'

const deep = 0x2e6c20, mid = 0x438a24, fresh = 0x72ae2a, worn = 0x6e8420, yellowed = 0xac9214, dead = 0x6c5010, dry = 0x8c6e14
const skins = [0xa4bc00, 0xf0c400, 0xfcc800, 0xffcc00]
const spin = (a, far, y) => [Math.cos(a) * far, y, Math.sin(a) * far]

const trunk = (p, high, girth) => {
const bands = [[0, .26, 0x6a5232], [.26, .52, 0x7c7438], [.52, .78, 0x749036], [.78, 1, 0x8cac42]]
for (const [from, to, colour] of p.step ? bands : [[0, 1, 0x767838]]) { p.paint(colour); p.tube([from, to].map((t) => [0, t * high - .012 * (1 - t), 0, girth * (1.12 - .5 * t)]), 7) }
if (!p.step) return
for (let i = 0; i < 9; i++) {
const a = i * 2.39996, y = high * (.04 + .07 * i), far = girth * (1.16 - .5 * y / high)
leaf(p, { base: spin(a, far, y), turn: a, rise: 1.46, long: high * (.34 + .02 * (i % 3)), wide: girth * 1.7, droop: -.04, fold: -.5, cell: 1, colour: [0x6e5a18, 0x6a8428, 0x767020][i % 3] })
}
}

const floor = (p, reach) => {
if (!p.step) return
for (let i = 0; i < 6; i++) { const a = i * 2.39996, far = reach * (.25 + .75 * ((i * .37) % 1)); p.paint([0x5c7c34, 0x6c8a3c, 0x7c8c42][i % 3], 'leaf'); p.card(spin(a, far, .012 + i * .0009), [0, 1, 0], reach * (.7 + .2 * (i % 2)), i * 2.1, i % 3, () => [0, 1, 0], () => 1) }
for (let i = 0; i < 3; i++) { const a = i * 2.3 + .4; leaf(p, { base: spin(a, reach * .2, .013), turn: a + .9, rise: .08, long: reach * .62, wide: reach * .2, droop: .12, fold: .2, cell: 1, colour: i % 2 ? 0x84681c : 0x9c8428 }) }
}

const plant = ({ high, girth, leaves, bunches = [], reach = .09 }) => shape((p) => {
floor(p, reach)
p.move('sway', .03)
trunk(p, high, girth)
for (const [a, rise, long, wide, droop, colour, tip = colour, cell = 0, at = 1] of leaves) {
p.paint(0x7a9c3a)
const foot = spin(a, girth * .5, high * at - .008), stalk = spin(a, girth * .5 + Math.cos(rise) * long * .2, high * at - .008 + Math.sin(rise) * long * .2)
if (p.step && at > .9) p.tube([[...foot, .0034], [...stalk, .0022]], 4)
leaf(p, { base: stalk, turn: a, rise, long: long * 1.06, wide: wide * 1.14, droop, colour, tip, cell, roll: Math.sin(a * 5) * .3 })
}
for (const [a, far, y, size] of bunches) {
const top = spin(a, far, y), end = spin(a, far + .016 * size, y - .07 * size)
p.paint(0x6c8a2e); p.tube([[...spin(a, girth * .4, high), .0042], [...spin(a, far * .7, high + .008), .0036], [...top, .0034]], 5)
bunch(p, { top, end, girth: .0165 * size, long: .028 * size, thick: .0052 * size, hands: size > .8 ? 4 : 3, each: 6, shades: skins, turn: a })
const bud = spin(a, far + .022 * size, y - .094 * size)
p.paint(0x6c8a2e); p.tube([[...end, .0028], [...bud, .002]], 4)
p.paint(0x7a1c48); p.tube([[...bud, .0022], [bud[0], bud[1] - .008 * size, bud[2], .0088 * size], [bud[0], bud[1] - .019 * size, bud[2], .0064 * size], [bud[0], bud[1] - .03 * size, bud[2], .0004]], 6)
}
p.move()
})

export const modelsBanana = {
bananaPlant: plant({ high: .165, girth: .0135, bunches: [[1.3, .032, .128, .95], [2.8, .028, .118, .67]], leaves: [
[4.3, 1.42, .1, .034, .5, fresh], [.3, 1.2, .12, .046, .8, fresh],
[5.3, .92, .14, .06, 1.5, mid], [3.5, .8, .145, .062, 1.6, deep, mid], [-.25, .66, .14, .06, 1.6, mid, yellowed], [2.15, 1.12, .13, .056, 1.1, deep], [4.6, .5, .135, .058, 1.5, deep, worn],
[3.0, .12, .12, .048, 1.5, worn, yellowed, 1], [.35, -.9, .095, .03, .6, dead, dry, 1, .82], [4.0, -1.15, .085, .028, .4, dry, dead, 1, .76],
] }),
bananaOld: plant({ high: .14, girth: .013, bunches: [[1.8, .032, .106, .9]], leaves: [
[4.9, 1.3, .095, .036, .7, mid], [3.9, .85, .13, .058, 1.7, deep], [.2, .7, .135, .058, 1.7, deep, worn], [5.7, .45, .13, .054, 1.6, mid, yellowed],
[2.9, .4, .125, .054, 1.7, worn, yellowed, 1], [-.4, .05, .11, .044, 1.3, yellowed, dead, 1], [3.4, -.95, .09, .03, .5, dead, dry, 1, .85], [.9, -1.2, .08, .026, .3, dry, dead, 1, .7], [5.2, -1.05, .075, .026, .4, dead, dead, 1, .8],
] }),
bananaYoung: plant({ high: .082, girth: .0095, reach: .07, leaves: [
[1.4, 1.45, .085, .032, .35, fresh], [.1, .75, .11, .05, 1.4, deep], [3.0, .5, .1, .048, 1.3, mid], [3.6, 1.05, .1, .046, 1.0, fresh], [5.9, .9, .105, .048, 1.2, mid], [2.4, .7, .1, .044, 1.3, mid, fresh], [4.8, .55, .095, .042, 1.4, deep], [.6, .25, .085, .034, 1.2, worn, yellowed, 1],
] }),
bananaCut: shape((p) => {
for (const [a, colour] of [[2.9, deep], [.35, mid]]) leaf(p, { base: [-Math.cos(a) * .018, .004, -Math.sin(a) * .018], turn: a, rise: .06, long: .095, wide: .048, droop: .12, fold: .14, colour })
bunch(p, { top: [-.036, .024, .006], end: [.034, .02, -.004], girth: .016, long: .027, thick: .0052, hands: 4, each: 6, shades: skins })
p.paint(0x58702a); p.tube([[-.052, .026, .008, .0045], [-.036, .024, .006, .0038]], 5, true, true)
}),
}
