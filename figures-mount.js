import { rgb, lerp } from './kit.js'
import { palette } from './people.js'
import { scale } from './figures-base.js'
import { coats, steed } from './figures-horse.js'

const tall = 1.55
const others = { bay: 'chestnut', chestnut: 'brown', brown: 'bay', black: 'brown', dun: 'bay', dapple: 'white', white: 'dapple' }

export const mount = (m, { coat = 'bay', saddle = 0xffffff } = {}) => {
const name = [coat, others[coat], others[others[coat]]][m.stance ?? 0]
m.pivot = 1.12 * scale
steed(m, { ...coats[name], pose: ['walk', 'high', 'alert'][m.stance ?? 0], height: tall, tack: saddle === null ? collar : (mesh, trunk, level) => saddled(mesh, trunk, { ...level, saddle }) })
}

const around = (trunk, z, angle, lift) => {
const i = Math.max(1, trunk.findIndex((row) => (row[0] + row[2]) / 2 >= z)), a = trunk[i - 1], b = trunk[i]
const t = (z - (a[0] + a[2]) / 2) / ((b[0] + b[2] - a[0] - a[2]) / 2), [, top, , bottom, wide] = a.map((v, k) => lerp(v, b[k], t))
const bend = (v) => Math.sign(v) * Math.abs(v) ** .84
return [bend(Math.sin(angle)) * (wide + lift), (top + bottom) / 2 + bend(Math.cos(angle)) * ((top - bottom) / 2 + lift), z]
}

const strap = (m, trunk, z, radius, sides) => m.tube(Array.from({ length: 13 }, (_, i) => [...around(trunk, z, i / 12 * Math.PI * 2, .006), radius]), { sides, caps: false })

const saddled = (m, trunk, { far, lean, saddle }) => {
if (saddle === 0xffffff) m.paint(0xb3a893, 'owner'); else m.paint(saddle, 'cloth')
const cloth = m.c, edge = rgb(palette.gold)
const [across, along] = far ? [6, 2] : lean ? [8, 4] : [14, 7]
m.sheet((u, v) => around(trunk, lerp(-.14, .16, v), lerp(-1.7, 1.7, u), .017), across, along, { colour: (p, u, v) => !far && (u < .09 || u > .91 || v < .12 || v > .88) ? edge : cloth })
m.paint(palette.darkLeather, 'leather').sheet((u, v) => around(trunk, lerp(-.1, .12, v), lerp(-.85, .85, u), .03), far ? 3 : 6, far ? 1 : 3)
if (far) return
for (const [z, rise] of [[-.11, .075], [.125, .06]]) m.tube([-.6, 0, .6].map((a) => { const [x, y, at] = around(trunk, z, a, .03); return [x, y + (a ? 0 : rise), at, a ? .014 : .022] }), { sides: lean ? 3 : 5 })
strap(m, trunk, .09, .012, 3)
if (!lean) for (const x of [-1, 1]) m.tube([.13, .28, .42].map((z, i) => [x * [.19, .165, .09][i], [.79, .74, .72][i], z + [0, .05, .09][i], .012]), { sides: 3 })
}

const collar = (m, trunk, { far }) => {
if (far) return
m.paint(palette.darkLeather, 'leather')
strap(m, trunk, .04, .016, 3)
m.tube(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [Math.cos(a) * .19, .72 + .09 * (1 - Math.sin(a)), .36 + .2 * Math.sin(a), .024] }), { sides: 4 })
}
