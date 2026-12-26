import { shape, seeded } from './models-base.js'
import { coffee, tea, cocoa, chilli, citrus, olive, tobacco, treeProps } from './models-cropland-trees.js'
import { goods } from './models-cropland-goods.js'
import { wheat, rice, maize, cane, vine, cotton, dyeRed, dyeBlue, dyeYellow, harvestModels } from './models-cropland-plants.js'

const cast = [2.3, 1.3, 1, 1]
const part = (p, count) => Math.max(1, Math.round(count * [.22, .82, 1, 1][p.step]))

const spiral = (count, reach, roll, draw) => {
for (let i = 0; i < count; i++) { const a = i * 2.39996 + roll(i) * .7, r = reach * Math.sqrt((i + .5) / count); draw(Math.cos(a) * r, Math.sin(a) * r, i, a) }
}

const plant = (p, crop, x, z, ...rest) => p.at(x, 0, z, 0, crop.big ?? 1, () => crop.draw(p, 0, 0, ...rest))

const stand = (crop, seed, share) => shape((p) => {
const roll = seeded(seed), reach = crop.reach * Math.sqrt(share)
if (crop.pond) crop.pond(p, Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2, r = (reach + .03) * (.78 + roll(i + 40) * .45); return [Math.cos(a) * r, Math.sin(a) * r * .8] }))
p.move('sway', 0)
spiral(part(p, crop.wild * share), reach, roll, (x, z, i, a) => plant(p, crop, x, z, i, a, roll, cast[p.step]))
p.move()
})

const comb = (p, crop, roll) => {
p.paint(crop.mass)
for (let i = 0; i < 12; i++) {
const x = -.105 + Math.floor(i / 2) * .042, z = (i % 2 - .5) * .042
p.vane([x - .027, .006, z], [x + .027, .006, z], [x + (roll(i + 50) - .5) * .02, crop.body * (1 + roll(i + 60) * .6), z])
}
}

const row = (crop, seed, soil, ridge) => shape((p) => {
const roll = seeded(seed), count = p.step || crop.pond ? part(p, crop.lined) : 1
if (crop.pond) crop.pond(p, [[-.128, -.078], [.128, -.078], [.128, .078], [-.128, .078]])
else if (!p.step) {
p.paint(soil); p.face3([-.135, .003, -.03], [.135, .003, -.03], [.135, .003, .03], [0, 1, 0]); p.face3([-.135, .003, -.03], [.135, .003, .03], [-.135, .003, .03], [0, 1, 0])
if (!crop.solid) comb(p, crop, roll)
} else { p.paint(soil); p.box(0, -.02, 0, .27, .023, ridge, .8) }
p.move('sway', 0)
if (crop.pond) for (let i = 0; i < count; i++) crop.draw(p, (i % 4 - 1.5) * .062, (Math.floor(i / 4) - (p.step ? 1 : 0)) * .048, i, roll(i) * 6.3, roll, cast[p.step])
else for (let i = 0; i < count; i++) for (const side of crop.single ? [0] : [-1, 1]) {
const x = (i + .5 + side * .18) / count * .25 - .125, z = side * crop.gap * .5 + (roll(i * 5 + side) - .5) * .014
plant(p, crop, x, z, i * 2 + (side > 0), roll(i * 3 + side) * 6.3, roll, cast[p.step])
}
p.move()
})

const family = (name, crop, soil, ridge = .08) => ({
[`${name}Stand0`]: stand(crop, 3, 1), [`${name}Stand1`]: stand(crop, 11, .65), [`${name}Stand2`]: stand(crop, 29, .4),
[`${name}Row0`]: row(crop, 5, soil, ridge), [`${name}Row1`]: row(crop, 17, soil, ridge),
})

export const modelsCropland = {
...family('wheat', wheat, 0xd4b04c),
...family('rice', rice, 0),
...family('maize', maize, 0xb08c54),
...family('cane', cane, 0xac8a54),
...family('vine', vine, 0xb89058, .06),
...family('cotton', cotton, 0xb48c58),
...family('dyeRed', dyeRed, 0xb08c54),
...family('dyeBlue', dyeBlue, 0xb08c54),
...family('dyeYellow', dyeYellow, 0xb08c54),
...family('coffee', coffee, 0xb08c54),
...family('tea', tea, 0xb89c60, .06),
...family('cocoa', cocoa, 0xac8450),
...family('chilli', chilli, 0xb08c54),
...family('citrus', citrus, 0xac8c54),
...family('olive', olive, 0xc0a46c),
...family('tobacco', tobacco, 0xac8450),
...Object.fromEntries(Object.entries({ ...treeProps, ...harvestModels, ...goods }).map(([name, draw]) => [name, shape(draw)])),
}

const patches = [[-.5, -.2, 0, 1.15], [-.36, -.34, 2, 1], [-.56, -.04, 1, .9], [-.1, -.46, 1, 1.1], [.04, -.36, 0, 1], [.2, -.5, 2, .9], [.46, -.22, 0, 1.1], [.56, -.06, 2, 1], [-.22, .1, 0, 1.2], [-.08, .2, 1, 1], [-.34, .34, 1, 1.05], [-.2, .46, 2, .95], [.3, .2, 0, 1.15], [.44, .32, 1, .95], [.18, .46, 2, 1.1], [.08, -.06, 2, .85]]
const thicket = [[-.46, -.2, 0, 1.15], [-.3, -.34, 2, 1], [.02, -.44, 0, 1], [.18, -.36, 1, .95], [.48, -.12, 0, 1.05], [-.26, .14, 0, 1.1], [-.1, .24, 1, 1], [.26, .22, 0, 1], [.4, .34, 2, .95], [-.12, .48, 2, .9]]
const paddies = [[-.4, -.22, 0, 1], [.02, -.42, 1, 1.05], [.44, -.18, 0, .95], [-.3, .24, 1, 1.1], [.3, .28, 0, 1], [-.02, .02, 2, .9], [-.04, .5, 2, 1]]

const orchard = [[-.46, -.18, 0, 1.1], [-.18, -.42, 1, 1], [.22, -.44, 0, .95], [.5, -.12, 1, 1.05], [-.3, .22, 2, 1], [.3, .24, 0, 1.1], [0, .46, 1, .95], [-.02, -.06, 2, .85]]

const lines = [[-.46, -.36, .12], [-.27, -.5, .2], [-.08, -.56, .2], [.11, -.56, .2], [.3, -.5, .12], [.47, -.34, .12]]
const behind = [[-.46, -.2, 0, 1.15], [-.3, -.36, 2, 1], [-.08, -.46, 1, 1], [.14, -.44, 0, 1.05], [.36, -.34, 1, .95], [.5, -.12, 0, 1.05], [-.5, .1, 2, .9]]
const backLines = [[-.46, -.38, .14], [-.28, -.52, .22], [-.1, -.55, .2], [.12, -.58, -.38]]

const terraces = [[-.34, -.45, .09], [-.13, -.57, .21], [.08, -.57, .21], [.29, -.49, .05]]

export const cropland = {
Wheat: { name: 'wheat', size: 1.35, wild: patches, lines, step: .27, beside: ({ set, house, tint, roam }) => {
set('barn', .5, -.04, 1.2, -1.57, { tint })
for (const [x, z, s] of [[.36, .2, 1.45], [.48, .25, 1.25], [.42, .32, 1.35]]) set('sheaf', x, z, s, x * 20)
set('cart', .5, .1, 1.15, .4)
roam('worker', .3, -.14, .7, .1)
} },
Rice: { name: 'rice', size: 1.3, facing: true, wild: paddies, lines: terraces, step: .27, beside: ({ set, house, tint, roam }) => {
set(house('a'), .5, -.06, 1.2, -1.57, { tint })
for (const [x, z] of [[.42, .2], [.5, .25]]) set('sheaf', x, z, 1.1, x * 20)
roam('worker', .34, .1, .7, .08)
roam('worker', -.24, -.03, .66, .14)
} },
Maize: { name: 'maize', size: 1.3, wild: patches, lines, step: .27, beside: ({ set, house, tint, roam }) => {
set(house('b'), .5, -.08, 1, -1.57, { tint })
set('cornCrib', .43, .18, 1.6, -.2)
set('cart', .42, .34, 1.1, .5)
roam('worker', .3, -.14, .7, .1)
} },
Sugar: { name: 'cane', size: 1.3, wild: thicket, lines, step: .27, beside: ({ set, house, tint, roam }) => {
set('barn', .5, -.06, 1.2, -1.57, { tint })
set('caneStack', .45, .18, 1.5, .2)
set('cart', .42, .34, 1.15, -.4)
roam('worker', .3, .08, .7, .1)
} },
Grapes: { name: 'vine', size: 1.45, facing: true, wild: patches, lines: lines.filter((_, i) => i !== 5), step: .27, beside: ({ set, house, tint, roam }) => {
set(house('a'), .5, -.06, 1.3, -1.57, { tint })
for (const [x, z] of [[.4, .18], [.48, .23], [.41, .28]]) set('barrels', x, z, 1.2, x * 9)
roam('worker', .3, -.14, .7, .1)
} },
Cotton: { name: 'cotton', size: 1.45, wild: patches, lines, step: .27, beside: ({ set, house, tint, roam }) => {
set('barn', .5, -.08, 1.15, -1.57, { tint })
set('cottonBales', .43, .18, 1.5, -.2)
set('cart', .42, .34, 1.1, .5)
roam('worker', .3, -.1, .7, .1)
} },
Coffee: { name: 'coffee', size: 1.3, goods: ['coffeeGoods', -.04, .24, 1.38], wild: behind, lines: backLines, step: .27, beside: ({ set, house, tint, roam }) => {
set(house('a'), .52, -.14, 1.1, -1.57, { tint })
set('coffeeMat', .46, .1, 1.9, .15)
roam('worker', .28, -.06, .7, .08)
} },
Tea: { name: 'tea', size: 1.35, wild: patches, lines, step: .27, curve: .42, beside: ({ set, house, tint, roam }) => {
set(house('b'), .54, -.16, 1, -1.57, { tint })
set('teaPicking', .42, .22, 2.1, .1)
roam('worker', .28, -.04, .7, .08)
roam('worker', -.14, .1, .66, .1)
} },
Cocoa: { name: 'cocoa', size: 1.55, facing: true, wild: orchard, lines: lines.filter((_, i) => i % 2 === 0), step: .27, beside: ({ set, house, tint, roam }) => {
set(house('a'), .52, -.14, 1.1, -1.57, { tint })
set('cocoaTray', .42, .22, 1.9, .1)
roam('worker', .26, .02, .7, .08)
} },
Spices: { name: 'chilli', size: 1.45, wild: thicket, lines, step: .27, beside: ({ set, house, tint, roam }) => {
set(house('b'), .54, -.16, 1, -1.57, { tint })
set('spiceSacks', .41, .19, 2, .05)
roam('worker', .28, -.06, .7, .08)
} },
Citrus: { name: 'citrus', size: 1.45, wild: orchard, lines: lines.filter((_, i) => i % 2 === 0), step: .27, beside: ({ set, house, tint, roam }) => {
set(house('a'), .52, -.14, 1.1, -1.57, { tint })
set('orangeCrate', .42, .22, 1.9, .15)
roam('worker', .26, .02, .7, .08)
} },
Olives: { name: 'olive', size: 1.45, wild: orchard, lines: lines.filter((_, i) => i % 2 === 0), step: .27, beside: ({ set, house, tint, roam }) => {
set(house('b'), .54, -.16, 1, -1.57, { tint })
set('olivePress', .4, .22, 1.8, .1)
roam('worker', .26, .02, .7, .08)
} },
Tobacco: { name: 'tobacco', size: 1.45, wild: thicket, lines, step: .27, beside: ({ set, house, tint, roam }) => {
set('barn', .52, -.14, 1.1, -1.57, { tint })
set('tobaccoRack', .42, .2, 1.8, .15)
roam('worker', .26, -.04, .7, .08)
} },
Dyes: { tones: ['dyeRed', 'dyeBlue', 'dyeYellow'], size: 1.45, wild: patches, lines, step: .27, beside: ({ set, house, tint, roam }) => {
set(house('a'), .52, -.14, 1.1, -1.57, { tint })
set('dyeCloths', .42, .1, 1.9, .1)
set('dyeVats', .38, .32, 2.1, .3)
roam('worker', .26, -.1, .7, .08)
} },
}

const toneOf = (crop, share) => crop.tones?.[Math.min(2, Math.floor(share * 3))] ?? crop.name

export const plantCrop = (crop, worked, { set, roll, house, tint, roam }) => {
if (crop.goods) set(...crop.goods)
if (!worked) {
for (const [i, [x, z, kind, size]] of crop.wild.entries()) set(`${toneOf(crop, Math.atan2(z, x) / Math.PI / 2 + .5)}Stand${kind}`, x + (roll(i, 56) - .5) * .09, z + (roll(i, 58) - .5) * .09, crop.size * size * (.9 + roll(i, 55) * .2), crop.facing ? (roll(i, 57) - .5) * 1.2 : roll(i, 57) * 6)
return
}
for (const [i, [z, from, to]] of crop.lines.entries()) {
const count = Math.max(1, Math.round((to - from) / crop.step))
for (let k = 0; k < count; k++) {
const x = from + (to - from) * (k + .5) / count, bend = crop.curve ?? 0
set(`${toneOf(crop, i / crop.lines.length)}Row${(i + k) % 2}`, x, z + bend * (x * x - .08), (to - from) / count / .27 * 1.03, -Math.atan(2 * bend * x))
}
}
crop.beside({ set, house, tint, roam })
}
