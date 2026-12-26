import { shape } from './models-base.js'
import { modelsBanana } from './models-banana.js'
import { modelsCropland } from './models-cropland.js'

export const modelsCrops = {
incenseTree: shape((p) => { p.paint(0x9a8266); p.tube([[0, 0, 0, .014], [-.012, .05, 0, .011], [.006, .085, 0, .008]], 6); for (const [x, y, z] of [[-.04, .1, .01], [.035, .11, -.012], [.004, .13, .014]]) { p.paint(0x9a8266); p.tube([[0, .065, 0, .005], [x, y, z, .003]], 4); p.paint(0x8a9450); p.ball(x, y + .006, z, .03, .012, .03, 7, 3) } p.paint(0xb08a50, 'stone'); p.cone(.055, -.004, .045, .018, .026, .024, 8); p.paint(0xe9a84a, 'glow'); p.ball(.055, .022, .045, .016, .008, .016, 6, 3); p.paint(0xd8d8d4, 'glow'); for (let k = 0; k < 3; k++) p.ball(.055 + .008 * k, .045 + k * .022, .045, .007 + k * .003, .008, .007 + k * .003, 5, 3) }),
mulberry: shape((p) => { p.paint(0x6b4a2f); p.cone(0, 0, 0, .012, .009, .055, 6); p.paint(0x5f9a3c); p.ball(0, .09, 0, .056, .048, .056, 7, 4); p.paint(0xfaf6e6, 'glow'); for (let i = 0; i < 9; i++) { const a = i * 2.39996, y = .07 + (i % 4) * .013; p.ball(Math.cos(a) * .052, y, Math.sin(a) * .052, .008, .012, .008, 6, 3) } }),
...modelsBanana,
...modelsCropland,
dyeCloths: shape((p) => { p.paint(0x6b4a2f); for (const x of [-.12, .12]) p.box(x, -.01, 0, .011, .17, .011); p.box(0, .157, 0, .25, .008, .008); [0xc81018, 0x1048d0, 0xf0ac00].forEach((c, i) => { const x = -.074 + i * .074, low = .055 + (i % 2) * .018; p.paint(c, 'glow'); p.vane([x - .031, .157, 0], [x - .031, low, .012], [x + .031, low, .012]); p.vane([x - .031, .157, 0], [x + .031, low, .012], [x + .031, .157, 0]) }) }),
}
