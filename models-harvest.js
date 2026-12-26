import { shape } from './models-base.js'

const wicker = 0xc0904e, rim = 0x8a5f2c, wood = 0x6b4a2f
const heap = (p, x, y, z, r, colours, count, size) => { for (let i = 0; i < count; i++) { const a = i * 2.39996, far = r * Math.sqrt((i + .3) / count); p.paint(colours[i % colours.length]); p.ball(x + Math.cos(a) * far, y + (r - far) * .65, z + Math.sin(a) * far, size, size * .8, size, 5, 3) } }
const basket = (p, x, z, r, high, colours, size) => {
p.paint(wicker); p.cone(x, -.02, z, r * .76, r, high + .02, 10); p.paint(rim); p.cone(x, high, z, r * 1.08, r * 1.08, .008, 10)
heap(p, x, high + .004, z, r * .9, colours, p.step ? 11 : 4, p.step ? size : size * 1.6)
}

const ingots = (colour, shine) => shape((p) => {
p.paint(wood); p.box(0, -.03, 0, .2, .045, .13)
for (const [x, y, z] of [[-.062, .015, -.028], [0, .015, -.028], [.062, .015, -.028], [-.062, .015, .03], [0, .015, .03], [.062, .015, .03], [-.031, .045, 0], [.031, .045, 0], [0, .075, 0]]) { p.paint(colour); p.box(x, y, z, .056, .03, .048, .74); p.paint(shine); p.box(x, y + .03, z, .034, .002, .024) }
})

export const modelsHarvest = {
goldBars: ingots(0xcf9a35, 0xf2d58a),
silverBars: ingots(0xa9b1bb, 0xeef1f5),
copperBars: ingots(0xb4633a, 0xe0a27c),
oliveJars: shape((p) => {
for (const [x, z, s] of [[-.075, -.02, 1.1], [-.02, -.045, .85]]) { p.paint(0xc4673a); p.cone(x, -.02, z, .024 * s, .042 * s, .06 * s, 10); p.cone(x, -.02 + .06 * s, z, .042 * s, .016 * s, .048 * s, 10); p.paint(0xf1e2bd); p.cone(x, -.02 + .108 * s, z, .02 * s, .022 * s, .018 * s, 8) }
basket(p, .052, .01, .06, .034, [0x2a2038, 0x7d9a2c, 0x41305a, 0xa8bc3c], .017)
}),
citrusCrates: shape((p) => {
for (const [x, z, colours] of [[-.062, 0, [0xdd8526, 0xe59a3e]], [.062, -.012, [0xdcb83a, 0xe8cc62]]]) { p.paint(0xa9743c); p.box(x, -.02, z, .11, .055, .085); heap(p, x, .045, z, .048, colours, p.step ? 11 : 4, p.step ? .022 : .034) }
heap(p, 0, .004, .068, .034, [0xdd8526, 0xdcb83a], p.step ? 4 : 2, .022)
}),
jadeCarving: shape((p) => {
p.paint(0x6b3f28); p.box(0, -.03, 0, .2, .055, .1)
p.paint(0x2f8a63); p.tube([[-.075, .04, 0, .014], [-.04, .095, 0, .028], [0, .05, 0, .03], [.04, .1, 0, .028], [.046, .165, 0, .022]], 8, true, true); p.ball(.062, .178, 0, .038, .028, .028, 8, 5)
p.paint(0x8cc9a6); for (const x of [.048, .072]) p.cone(x, .198, 0, .008, 0, .03, 5); p.cone(-.04, .12, 0, .014, 0, .026, 5)
p.paint(0x4a9d77); p.cone(-.07, .025, .03, .022, .022, .014, 12); p.paint(0x1d5a40); p.cone(-.07, .04, .03, .007, .007, .002, 8)
}),
amberGems: shape((p) => {
p.paint(0x4a3628, 'stone'); p.ball(0, -.004, 0, .12, .028, .08, 8, 3)
for (const [x, z, r, h] of [[0, -.012, .046, .11], [-.072, .016, .032, .07], [.07, .01, .034, .08]]) { p.paint(0xb9681c); p.cone(x, .012, z, r * .7, r, h * .35, 8); p.paint(0xdb9434); p.cone(x, .012 + h * .35, z, r, 0, h * .65, 8); p.paint(0xf6dc9c); p.ball(x - r * .3, .012 + h * .4, z + r * .8, r * .2, r * .25, r * .1, 5, 3) }
}),
pearlShell: shape((p) => {
p.paint(0xc9a08a); p.ball(0, .006, 0, .1, .02, .08, 10, 3); p.paint(0xf6d8d0); p.ball(0, .02, .004, .084, .01, .064, 10, 3)
for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; p.paint(i % 2 ? 0xe8b8ac : 0xfadcd2); p.face3([0, .016, -.056], [Math.sin(a - .2) * .11, .115 * Math.cos(a * .7), -.092], [Math.sin(a + .2) * .11, .115 * Math.cos(a * .7), -.092], [0, .2, 1]) }
p.paint(0xffffff); p.ball(0, .056, .008, .034, .034, .034, 10, 7); p.ball(.052, .034, .026, .014, .014, .014, 7, 5); p.ball(-.048, .034, .02, .012, .012, .012, 7, 5)
}),
crystals: shape((p) => {
p.paint(0x3a3a46, 'stone'); p.ball(0, -.004, 0, .11, .03, .075, 8, 3)
for (const [x, z, r, h] of [[0, -.01, .042, .15], [-.062, .012, .03, .095], [.062, .006, .032, .11], [-.02, .045, .022, .062], [.038, .046, .018, .05]]) { p.paint(0x9dbfd4); p.cone(x, .012, z, r * .75, r, h * .62, 6); p.paint(0xeaf6ff, 'glow'); p.cone(x, .012 + h * .62, z, r, 0, h * .38, 6) }
}),
niterBowl: shape((p) => {
p.paint(0x7a4a2c); p.cone(0, -.02, 0, .055, .085, .06, 12)
for (const [x, z, r, h] of [[0, 0, .034, .09], [-.04, .01, .024, .06], [.038, -.008, .026, .066], [.008, .038, .02, .045], [-.012, -.038, .022, .05]]) { p.paint(0xe8e2cd); p.cone(x, .034, z, r, 0, h, 5) }
}),
resinBowls: shape((p) => {
for (const [x, z, r] of [[0, 0, .056], [-.11, -.01, .038], [.108, .006, .04]]) { p.paint(0x9c5a34); p.cone(x, -.02, z, r * .5, r, .06, 10); p.paint(0xd9a13a); p.cone(x, .04, z, r * 1.08, r * 1.08, .008, 10); heap(p, x, .05, z, r * .85, [0xdca94c, 0xc07f2e, 0xecc988], p.step ? 10 : 3, r * .3) }
p.move('sway', -.02); p.paint(0xf4f0ea); for (let i = 0; i < 4; i++) p.ball(Math.sin(i * 1.7) * .014, .11 + i * .034, 0, .012 + i * .004, .018, .012 + i * .004, 5, 3); p.move()
}),
silkBales: shape((p) => {
for (const [x, y, z, colour] of [[-.015, .026, -.02, 0x9c2f3d], [-.01, .026, .034, 0x2f7d78], [-.012, .072, .006, 0xc78a9b]]) { p.paint(colour); p.tube([[x - .085, y, z, .026], [x + .085, y, z, .026]], 9, true, true); p.paint(0xd8b45c); for (const side of [-.05, .05]) p.tube([[x + side - .006, y, z, .0275], [x + side + .006, y, z, .0275]], 9) }
p.paint(0x9c2f3d); p.face3([.06, .07, .05], [.12, .004, .08], [.055, .004, .095], [0, 1, 1])
basket(p, .122, -.02, .038, .03, [0xffffff, 0xf8f0d8], .015)
}),
saltHeaps: shape((p) => {
p.paint(0x9a7448); p.box(0, -.03, 0, .27, .042, .2); p.paint(0xb4cdd4); p.box(0, .012, 0, .24, .004, .17)
for (const [x, z, r, h] of [[-.055, -.01, .062, .098], [.052, -.025, .048, .074], [.04, .048, .036, .052]]) { p.paint(0xf1ede2); p.cone(x, .012, z, r, r * .08, h, 9) }
p.paint(wood); p.tube([[.1, .012, .06, .005], [.135, .1, .02, .004]], 4); p.box(.099, .012, .062, .036, .014, .022)
}),
}
