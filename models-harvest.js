import { shape } from './models-base.js'

const wicker = 0xc0904e, rim = 0x8a5f2c, wood = 0x6b4a2f
const heap = (p, x, y, z, r, colours, count, size) => { for (let i = 0; i < count; i++) { const a = i * 2.39996, far = r * Math.sqrt((i + .3) / count); p.paint(colours[i % colours.length]); p.ball(x + Math.cos(a) * far, y + (r - far) * .65, z + Math.sin(a) * far, size, size * .8, size, 5, 3) } }
const basket = (p, x, z, r, high, colours, size) => {
p.paint(wicker); p.cone(x, -.02, z, r * .76, r, high + .02, 10); p.paint(rim); p.cone(x, high, z, r * 1.08, r * 1.08, .008, 10)
heap(p, x, high + .004, z, r * .9, colours, p.step ? 11 : 4, p.step ? size : size * 1.6)
}

const ingots = (colour, shine) => shape((p) => {
p.paint(wood, 'wood'); p.box(0, -.03, 0, .2, .045, .13)
for (const [x, y, z] of [[-.062, .015, -.028], [0, .015, -.028], [.062, .015, -.028], [-.062, .015, .03], [0, .015, .03], [.062, .015, .03], [-.031, .045, 0], [.031, .045, 0], [0, .075, 0]]) { p.paint(colour, 'glow'); p.box(x, y, z, .056, .03, .048, .74); p.paint(shine, 'glow'); p.box(x, y + .03, z, .034, .002, .024) }
})

export const modelsHarvest = {
goldBars: ingots(0xf5b81c, 0xfff0a0),
silverBars: ingots(0xdfe6f0, 0xffffff),
copperBars: ingots(0xe0662a, 0xffb27a),
oliveJars: shape((p) => {
for (const [x, z, s] of [[-.075, -.02, 1.1], [-.02, -.045, .85]]) { p.paint(0xc4673a); p.cone(x, -.02, z, .024 * s, .042 * s, .06 * s, 10); p.cone(x, -.02 + .06 * s, z, .042 * s, .016 * s, .048 * s, 10); p.paint(0xf1e2bd); p.cone(x, -.02 + .108 * s, z, .02 * s, .022 * s, .018 * s, 8) }
basket(p, .052, .01, .06, .034, [0x2a2038, 0x7d9a2c, 0x41305a, 0xa8bc3c], .017)
}),
citrusCrates: shape((p) => {
for (const [x, z, colours] of [[-.062, 0, [0xff9410, 0xffa62a]], [.062, -.012, [0xffd91c, 0xffe650]]]) { p.paint(0xa9743c, 'wood'); p.box(x, -.02, z, .11, .055, .085); heap(p, x, .045, z, .048, colours, p.step ? 11 : 4, p.step ? .022 : .034) }
heap(p, 0, .004, .068, .034, [0xff9410, 0xffd91c], p.step ? 4 : 2, .022)
}),
jadeCarving: shape((p) => {
p.paint(0x6b3f28, 'wood'); p.box(0, -.03, 0, .2, .055, .1)
p.paint(0x1fae6c, 'glow'); p.tube([[-.075, .04, 0, .014], [-.04, .095, 0, .028], [0, .05, 0, .03], [.04, .1, 0, .028], [.046, .165, 0, .022]], 8, true, true); p.ball(.062, .178, 0, .038, .028, .028, 8, 5)
p.paint(0x8ff0bc, 'glow'); for (const x of [.048, .072]) p.cone(x, .198, 0, .008, 0, .03, 5); p.cone(-.04, .12, 0, .014, 0, .026, 5)
p.paint(0x2fc47e, 'glow'); p.cone(-.07, .025, .03, .022, .022, .014, 12); p.paint(0x0f6a42); p.cone(-.07, .04, .03, .007, .007, .002, 8)
}),
amberGems: shape((p) => {
p.paint(0x4a3628, 'stone'); p.ball(0, -.004, 0, .12, .028, .08, 8, 3)
for (const [x, z, r, h] of [[0, -.012, .046, .11], [-.072, .016, .032, .07], [.07, .01, .034, .08]]) { p.paint(0xe8820c, 'glow'); p.cone(x, .012, z, r * .7, r, h * .35, 8); p.paint(0xffa81c, 'glow'); p.cone(x, .012 + h * .35, z, r, 0, h * .65, 8); p.paint(0xfff0b0, 'glow'); p.ball(x - r * .3, .012 + h * .4, z + r * .8, r * .2, r * .25, r * .1, 5, 3) }
}),
pearlShell: shape((p) => {
p.paint(0xc9a08a); p.ball(0, .006, 0, .1, .02, .08, 10, 3); p.paint(0xf6d8d0, 'glow'); p.ball(0, .02, .004, .084, .01, .064, 10, 3)
for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; p.paint(i % 2 ? 0xe8b8ac : 0xfadcd2); p.face3([0, .016, -.056], [Math.sin(a - .2) * .11, .115 * Math.cos(a * .7), -.092], [Math.sin(a + .2) * .11, .115 * Math.cos(a * .7), -.092], [0, .2, 1]) }
p.paint(0xffffff, 'glow'); p.ball(0, .056, .008, .034, .034, .034, 10, 7); p.ball(.052, .034, .026, .014, .014, .014, 7, 5); p.ball(-.048, .034, .02, .012, .012, .012, 7, 5)
}),
crystals: shape((p) => {
p.paint(0x3a3a46, 'stone'); p.ball(0, -.004, 0, .11, .03, .075, 8, 3)
for (const [x, z, r, h] of [[0, -.01, .042, .15], [-.062, .012, .03, .095], [.062, .006, .032, .11], [-.02, .045, .022, .062], [.038, .046, .018, .05]]) { p.paint(0x9fdcff, 'glow'); p.cone(x, .012, z, r * .75, r, h * .62, 6); p.paint(0xffffff, 'glow'); p.cone(x, .012 + h * .62, z, r, 0, h * .38, 6) }
}),
niterBowl: shape((p) => {
p.paint(0x7a4a2c); p.cone(0, -.02, 0, .055, .085, .06, 12)
for (const [x, z, r, h] of [[0, 0, .034, .09], [-.04, .01, .024, .06], [.038, -.008, .026, .066], [.008, .038, .02, .045], [-.012, -.038, .022, .05]]) { p.paint(0xfffbe0, 'glow'); p.cone(x, .034, z, r, 0, h, 5) }
}),
resinBowls: shape((p) => {
for (const [x, z, r] of [[0, 0, .056], [-.11, -.01, .038], [.108, .006, .04]]) { p.paint(0x9c5a34); p.cone(x, -.02, z, r * .5, r, .06, 10); p.paint(0xd9a13a); p.cone(x, .04, z, r * 1.08, r * 1.08, .008, 10); heap(p, x, .05, z, r * .85, [0xffc247, 0xe8931c, 0xffdc85], p.step ? 10 : 3, r * .3) }
p.move('sway', -.02); p.paint(0xf4f0ea); for (let i = 0; i < 4; i++) p.ball(Math.sin(i * 1.7) * .014, .11 + i * .034, 0, .012 + i * .004, .018, .012 + i * .004, 5, 3); p.move()
}),
teaBaskets: shape((p) => {
basket(p, -.06, 0, .058, .05, [0x8fd14a, 0x6bb534, 0xb6e269], .018); basket(p, .05, -.035, .044, .042, [0x8fd14a, 0x6bb534], .015)
p.paint(0xc0392b); p.ball(.075, .034, .048, .036, .032, .036, 9, 5); p.cone(.075, .062, .048, .018, .006, .016, 7); p.tube([[.105, .03, .048, .007], [.135, .062, .048, .004]], 4); p.tube([[.045, .05, .048, .005], [.028, .034, .048, .005], [.043, .018, .048, .005]], 4)
for (const x of [.0, .032]) { p.paint(0xf4efe4); p.cone(x, -.01, .085, .011, .015, .028, 7); p.paint(0x9bbd3a); p.cone(x, .018, .085, .012, .012, .003, 7) }
}),
cocoaPods: shape((p) => {
for (const [x, y, z, turn, colour] of [[-.07, .022, .0, .4, 0xe8912a], [0, .022, -.022, -.5, 0xc8422a], [.066, .022, .004, .9, 0xf0b92c], [-.034, .024, .042, -1.1, 0xf0b92c], [-.03, .06, .004, .2, 0xc8422a], [.032, .058, .006, -.9, 0xe8912a]]) p.at(x, y, z, turn, 1, () => { p.paint(colour); p.tube([[-.05, 0, 0, .004], [-.028, .002, 0, .026], [.012, .002, 0, .029], [.05, 0, 0, .002]], 7, true, true) })
p.paint(0x7a3f22); p.ball(.064, .008, .06, .036, .016, .028, 8, 4); heap(p, .064, .022, .06, .026, [0xfdf6e8, 0xf0e2c8], p.step ? 7 : 3, .009)
}),
coffeeHarvest: shape((p) => {
for (const [x, z, r, h] of [[-.062, -.006, .052, .07], [.056, -.022, .044, .058]]) { p.paint(0xd8bd86); p.cone(x, -.02, z, r, r * .86, h, 10); p.paint(0xb99a62); p.cone(x, h - .022, z, r * .94, r * .94, .012, 10); heap(p, x, h - .014, z, r * .74, [0x5a2a14, 0x6e361a, 0x45200f], p.step ? 12 : 4, r * .24) }
heap(p, .02, .006, .058, .045, [0xd8251c, 0xe84a2a, 0xa81818], p.step ? 12 : 4, .012)
}),
silkBales: shape((p) => {
for (const [x, y, z, colour] of [[-.015, .026, -.02, 0xc8203a], [-.01, .026, .034, 0x14a39a], [-.012, .072, .006, 0xf06fa8]]) { p.paint(colour, 'glow'); p.tube([[x - .085, y, z, .026], [x + .085, y, z, .026]], 9, true, true); p.paint(0xf6d36a); for (const side of [-.05, .05]) p.tube([[x + side - .006, y, z, .0275], [x + side + .006, y, z, .0275]], 9) }
p.paint(0xc8203a, 'glow'); p.face3([.06, .07, .05], [.12, .004, .08], [.055, .004, .095], [0, 1, 1])
basket(p, .122, -.02, .038, .03, [0xffffff, 0xf8f0d8], .015)
}),
saltHeaps: shape((p) => {
p.paint(0x9a7448, 'wood'); p.box(0, -.03, 0, .27, .042, .2); p.paint(0xbfe3ee, 'glow'); p.box(0, .012, 0, .24, .004, .17)
for (const [x, z, r, h] of [[-.055, -.01, .062, .098], [.052, -.025, .048, .074], [.04, .048, .036, .052]]) { p.paint(0xffffff, 'glow'); p.cone(x, .012, z, r, r * .08, h, 9) }
p.paint(wood, 'wood'); p.tube([[.1, .012, .06, .005], [.135, .1, .02, .004]], 4); p.box(.099, .012, .062, .036, .014, .022)
}),
sugarLoaves: shape((p) => {
for (const [x, z, s] of [[-.06, -.01, 1.15], [-.005, -.03, 1], [.0, .032, .8]]) { p.paint(0x2f5fb0); p.cone(x, -.02, z, .032 * s, .03 * s, .05 * s, 9); p.paint(0xffffff, 'glow'); p.cone(x, .03 * s - .02 * (1 - s), z, .027 * s, .006, .09 * s, 9) }
for (let i = 0; i < 6; i++) { const z = .015 + (i % 3) * .024, y = .006 + Math.floor(i / 3) * .022; p.paint(i % 2 ? 0xb8d05a : 0x86a838); p.tube([[.04, y, z + (i > 2 ? .012 : 0), .011], [.17, y, z - .02, .01]], 6, true, true) }
p.paint(0xd23a2a, 'cloth'); p.tube([[.1, .02, -.012, .016], [.108, .02, .066, .016]], 6)
}),
}
