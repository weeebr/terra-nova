import { shape } from './models-base.js'
import { pole, crown } from './models-shapes.js'
import { modelsBanana } from './models-banana.js'
import { modelsCropland } from './models-cropland.js'

export const modelsCrops = {
spice: shape((p) => {
for (const [x, z, r, heap] of [[-.056, 0, .044, 0xc4180c], [.05, -.008, .042, 0xffb30f], [.004, .058, .036, 0xd8420e]]) {
p.paint(0xd0b27a, 'cloth'); p.tube([[x, -.006, z, r * .86], [x, .024, z, r * 1.16], [x, .048, z, r * .94]], 8)
p.paint(0xf0dcae, 'cloth'); p.tube([[x, .044, z, r * 1.02], [x, .062, z, r * 1.2]], 8)
p.paint(heap); p.ball(x, .056, z, r * .96, r * .72, r * .96, 9, 4); for (let i = 0; p.step && i < 5; i++) { const a = i * 2.4; p.ball(x + Math.cos(a) * r * .5, .056 + r * .55, z + Math.sin(a) * r * .5, r * .16, r * .14, r * .16, 4, 3) }
}
if (!p.step) return
p.paint(0xc4180c); for (const [x, z] of [[-.052, .056], [-.034, .074], [-.078, .046]]) p.tube([[x - .012, .006, z, .002], [x, .008, z + .004, .007], [x + .012, .006, z, .001]], 4)
}),
spiceBush: shape((p) => {
pole(p, [0, -.01, 0], [0, .045, 0], .005, 0x6a4a34)
p.move('sway', .02)
crown(p, [0x58782e, 0x719038, 0x8aa846], [[0, .058, 0, .048, .04], [-.028, .04, .022, .028, .024]], 16)
for (let i = 0; i < (p.step ? 10 : 4); i++) { const a = i * 2.4, r = .042 + (i % 3) * .01, x = Math.cos(a) * r, z = Math.sin(a) * r, y = .038 + (i % 5) * .013; p.paint(i % 3 ? 0xc41a0c : 0x9c100a); p.tube([[x, y + .012, z, .004], [x * 1.08, y - .002, z * 1.08, .0075], [x * 1.18, y - .024, z * 1.18, .001]], 4) }
p.paint(0xffc22c); for (let i = 0; i < (p.step ? 7 : 2); i++) { const a = i * 2.4 + 1, r = .008 + (i % 3) * .014; p.ball(Math.cos(a) * r, .098 - r * .45, Math.sin(a) * r, .008, .007, .008, 5, 3) }
p.move()
}),
citrus: shape((p) => { p.paint(0x6b4a2f); p.tube([[0, 0, 0, .011], [.004, .05, 0, .008]], 6); crown(p, [0x2c5a30, 0x3c7036, 0x55863c], [[0, .082, 0, .042, .03], [-.028, .072, .016, .028, .022], [.027, .078, -.014, .03, .024], [.008, .106, .008, .026, .022]]); for (let i = 0; i < 17; i++) { const a = i * 2.39996, y = .06 + (i % 6) * .01, r = .046 + (i % 3) * .006 - (i % 6) * .003; p.paint(i % 4 ? 0xff8a0a : 0xffc21a); p.ball(Math.cos(a) * r, y, Math.sin(a) * r, .0092, .0092, .0092, 6, 4) } }),
cocoaTree: shape((p) => { p.paint(0x7a5232); p.cone(0, 0, 0, .012, .007, .09, 6); p.paint(0x477a32); p.ball(0, .11, 0, .056, .03, .056, 7, 4); for (let i = 0; i < 5; i++) { const a = i * 2.4; p.paint([0xc25a24, 0xd89a2a, 0x8a3a1e][i % 3]); p.ball(Math.cos(a) * .017, .03 + i * .013, Math.sin(a) * .017, .01, .019, .01, 6, 4) } }),
coffeeBush: shape((p) => { p.paint(0x2f5a2c); p.ball(0, .035, 0, .045, .042, .045, 7, 4); p.ball(.02, .065, .008, .026, .024, .026, 6, 3); for (let i = 0; i < 12; i++) { const a = i * 2.39996, y = .018 + (i % 5) * .012; p.paint(i % 4 ? 0xb3231c : 0xd9702a); p.ball(Math.cos(a) * .043, y, Math.sin(a) * .043, .0075, .0075, .0075, 5, 3) } }),
incenseTree: shape((p) => { p.paint(0x9a8266); p.tube([[0, 0, 0, .014], [-.012, .05, 0, .011], [.006, .085, 0, .008]], 6); for (const [x, y, z] of [[-.04, .1, .01], [.035, .11, -.012], [.004, .13, .014]]) { p.paint(0x9a8266); p.tube([[0, .065, 0, .005], [x, y, z, .003]], 4); p.paint(0x8a9450); p.ball(x, y + .006, z, .03, .012, .03, 7, 3) } p.paint(0xb08a50, 'stone'); p.cone(.055, -.004, .045, .018, .026, .024, 8); p.paint(0xe9a84a, 'glow'); p.ball(.055, .022, .045, .016, .008, .016, 6, 3); p.paint(0xd8d8d4, 'glow'); for (let k = 0; k < 3; k++) p.ball(.055 + .008 * k, .045 + k * .022, .045, .007 + k * .003, .008, .007 + k * .003, 5, 3) }),
olive: shape((p) => { p.paint(0x8a755a); p.tube([[0, 0, 0, .022], [.01, .03, .004, .014], [-.006, .06, 0, .011]], 7); for (const [x, y, z, r] of [[-.035, .082, 0, .036], [.032, .09, -.012, .034], [.002, .104, .022, .032]]) { p.paint(0x8d9c6c); p.ball(x, y, z, r, r * .72, r, 7, 4); p.paint(0x2e2a36); for (let i = 0; i < 4; i++) p.ball(x + Math.cos(i * 2.2) * r * .9, y - .008, z + Math.sin(i * 2.2) * r * .9, .006, .007, .006, 4, 3) } }),
mulberry: shape((p) => { p.paint(0x6b4a2f); p.cone(0, 0, 0, .012, .009, .055, 6); p.paint(0x5f9a3c); p.ball(0, .09, 0, .056, .048, .056, 7, 4); p.paint(0xfaf6e6, 'glow'); for (let i = 0; i < 9; i++) { const a = i * 2.39996, y = .07 + (i % 4) * .013; p.ball(Math.cos(a) * .052, y, Math.sin(a) * .052, .008, .012, .008, 6, 3) } }),
teaRows: shape((p) => { p.paint(0x8a6238); p.box(0, -.012, 0, .2, .016, .17); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { p.paint((i + j) % 2 ? 0x3f7a3a : 0x589a44); p.ball(-.075 + i * .03, .018, -.05 + j * .05, .019, .019, .017, 6, 3) } }),
tobaccoPlant: shape((p) => { p.paint(0x7c9a3c); p.cone(0, 0, 0, .006, .004, .09, 5); for (let k = 0; k < 8; k++) { const a = k * 2.39996, y = .008 + k * .009, r = .075 - k * .005; p.paint(k % 3 ? 0x5f9a3a : 0x9aa63c); p.vane([0, y, 0], [Math.cos(a - .35) * r * .7, y + .02, Math.sin(a - .35) * r * .7], [Math.cos(a) * r, y + .012, Math.sin(a) * r]); p.vane([0, y, 0], [Math.cos(a) * r, y + .012, Math.sin(a) * r], [Math.cos(a + .35) * r * .7, y + .02, Math.sin(a + .35) * r * .7]) } p.paint(0xe8a0b4); p.ball(0, .1, 0, .012, .009, .012, 6, 3) }),
...modelsBanana,
...modelsCropland,
coffeeSacks: shape((p) => { for (const [x, z, h] of [[-.045, -.008, .062], [.035, -.03, .05]]) { p.paint(0xc9a86a); p.cone(x, -.005, z, .038, .032, h, 9); p.paint(0x5a2e1a); p.ball(x, h - .004, z, .029, .014, .029, 8, 3) } p.paint(0xd8251c, 'glow'); for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = .0085 * Math.sqrt(i) * 1.4; p.ball(.03 + Math.cos(a) * r, .006 + .014 * (1 - i / 16), .048 + Math.sin(a) * r, .01, .01, .01, 5, 3) } }),
leafRack: shape((p) => { p.paint(0x6b4a2f); for (const x of [-.1, 0, .1]) p.box(x, -.01, 0, .012, .135, .012); p.box(0, .122, 0, .23, .012, .014); for (let i = 0; i < 9; i++) { const x = -.088 + i * .022, low = .03 + (i % 3) * .009; p.paint([0xb8742a, 0x8a4e1c, 0xd09a3a][i % 3]); p.vane([x, .122, .004], [x - .017, .075, .01], [x, low, .006]); p.vane([x, .122, .004], [x, low, .006], [x + .017, .075, .01]) } }),
dyeCloths: shape((p) => { p.paint(0x6b4a2f); for (const x of [-.12, .12]) p.box(x, -.01, 0, .011, .17, .011); p.box(0, .157, 0, .25, .008, .008); [0xd0202c, 0x8a2aa8, 0x1f5fd0, 0xf0a818].forEach((c, i) => { const x = -.084 + i * .056, low = .055 + (i % 2) * .018; p.paint(c, 'glow'); p.vane([x - .023, .157, 0], [x - .023, low, .012], [x + .023, low, .012]); p.vane([x - .023, .157, 0], [x + .023, low, .012], [x + .023, .157, 0]) }) }),
}
