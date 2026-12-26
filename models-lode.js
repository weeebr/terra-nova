import { shape, seeded } from './models-base.js'
import { timber } from './models-shapes.js'

const block = (p, rock, x, z, wide, deep, high, lean, turn, seed, y = 0) => {
const rand = seeded(seed), sides = p.step ? 6 : 5, cos = Math.cos(turn), sin = Math.sin(turn)
const rim = Array.from({ length: sides }, (_, i) => { const a = (i + (rand(i) - .5) * .7) / sides * Math.PI * 2, far = .82 + .36 * rand(i + 9), c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** .7 * far, Math.sign(s) * Math.abs(s) ** .7 * far] })
const outline = !p.step ? rim : rim.flatMap((at, i) => [rim[(i + sides - 1) % sides], rim[(i + 1) % sides]].map((next) => [at[0] + (next[0] - at[0]) * .13, at[1] + (next[1] - at[1]) * .13]))
const tip = [(rand(31) - .5) * .9, (rand(32) - .5) * .9]
const point = (u, v, up) => { const a = u * wide, b = v * deep, h = up * high; return [x + a * cos + b * sin + lean[0] * h, y + h, z + b * cos - a * sin + lean[1] * h] }
const ring = (up, out, slant, jag) => outline.map(([u, v], i) => point(u * out * (1 + jag * (rand(i + up * 50) - .5)), v * out * (1 + jag * (rand(i + up * 70) - .5)), up + slant * (u * tip[0] + v * tip[1])))
const rows = p.step ? [ring(-.3, 1.08, 0, 0), ring(.4, 1.04, .2, .34), ring(.47, .9, .2, .34), ring(.88, .9, .7, .26), ring(1, .7, .8, .26)] : [ring(-.3, 1.08, 0, 0), ring(.5, 1, .2, .12), ring(1, .82, .8, .1)]
const count = outline.length, mid = point(0, 0, .5), crown = point((rand(40) - .5) * .5, (rand(41) - .5) * .5, 1.03 + rand(42) * .08)
for (let i = 0; i < count; i++) {
const j = (i + 1) % count, out = [(rows[1][i][0] + rows[1][j][0]) / 2 - mid[0], 0, (rows[1][i][2] + rows[1][j][2]) / 2 - mid[2]], chamfer = p.step && !(i % 2)
for (let r = 1; r < rows.length; r++) {
const edge = p.step && r === 4, ledge = p.step && r === 2
p.paint(edge ? rock.edge : ledge ? rock.shade : chamfer ? rock.edge : rock.faces[(i >> (p.step ? 1 : 0)) % rock.faces.length], rock.kind, rock.other)
const hint = edge ? [out[0], Math.hypot(out[0], out[2]), out[2]] : out
p.face3(rows[r - 1][i], rows[r - 1][j], rows[r][j], hint); p.face3(rows[r - 1][i], rows[r][j], rows[r][i], hint)
}
p.paint(rock.faces[0], rock.kind, rock.other); p.face3(rows[rows.length - 1][i], rows[rows.length - 1][j], crown, [0, 1, 0])
}
}

const earth = (p, hex, x, z, radius, seed) => {
const rand = seeded(seed), sides = p.step ? 14 : 8, rim = (i, far, y) => { const a = (i % sides) / sides * Math.PI * 2; return [x + Math.cos(a) * radius * far, y, z + Math.sin(a) * radius * far] }
p.paint(hex, 'soil')
for (let i = 0; i < sides; i++) {
p.face3([x, .022 + rand(1) * .004, z], rim(i, .6, .018), rim(i + 1, .6, .018), [0, 1, 0])
p.face3(rim(i, .6, .018), rim(i, 1, -.012), rim(i + 1, 1, -.012), [0, 1, 0]); p.face3(rim(i, .6, .018), rim(i + 1, 1, -.012), rim(i + 1, .6, .018), [0, 1, 0])
}
}

const rubble = (p, rocks, count, x, z, reachX, reachZ, size, seed) => {
const rand = seeded(seed)
for (let i = 0; i < count; i++) {
if (!p.step && i % 3) continue
const a = i * 2.39996 + seed, far = Math.sqrt((i + .6) / count), wide = size * (.6 + .9 * rand(i))
block(p, rocks[i % rocks.length], x + Math.cos(a) * far * reachX, z + Math.sin(a) * far * reachZ, wide, wide * (.6 + rand(i + 3) * .5), wide * (.7 + rand(i + 5) * .6), [(rand(i + 7) - .5) * .8, (rand(i + 8) - .5) * .8], rand(i + 9) * 6, seed * 7 + i)
}
}

const stand = (p, look, parts, seed) => { for (const [i, [x, z, wide, deep, high, turn, ore]] of parts.entries()) block(p, ore ? look.ore : look.host, x, z, wide * 1.18, deep * 1.15, high * (ore ? .55 : .68), [.52 + (i % 3) * .1, -.14], turn, seed + i * 3.7) }

const crags = [
[[-.1, -.06, .15, .11, .37, .2], [.035, -.03, .075, .12, .46, .35, true], [.14, -.02, .1, .1, .27, -.2], [-.24, .05, .09, .09, .2, .7], [.0, .09, .17, .06, .15, .1, true], [.24, .07, .09, .08, .12, .9], [-.13, .14, .11, .07, .075, -.5]],
[[-.03, -.08, .1, .1, .4, -.3], [.1, -.02, .06, .11, .31, -.1, true], [-.16, .02, .11, .1, .22, .5], [.21, .03, .08, .09, .17, .3], [.02, .11, .13, .07, .1, -.2, true], [-.11, -.13, .09, .07, .24, 1.1, true]],
[[.0, -.02, .17, .12, .2, .1], [-.06, -.1, .07, .08, .33, .4, true], [.1, .08, .12, .05, .13, -.3, true], [-.17, .07, .08, .08, .1, .8], [.2, -.06, .07, .07, .22, -.6]],
]

const lodeModels = (name, look) => ({
...Object.fromEntries(crags.map((parts, v) => [name + 'Crag' + v, shape((p) => {
p.lean()
earth(p, look.soil, .01, .03, .48, v + 1)
stand(p, look, parts, v * 11 + 3)
rubble(p, [look.host, look.ore, look.host], 18, 0, .08, .42, .26, .024, v + 2)
})])),
[name + 'Lumps']: shape((p) => { p.lean(); rubble(p, [look.ore, look.ore, look.host], 9, 0, 0, .14, .09, .034, 5) }),
[name + 'Face']: shape((p) => {
p.lean()
earth(p, look.soil, 0, .12, .52, 4)
for (const [i, [x, z, wide, deep, high, turn, ore]] of [[-.3, .03, .09, .12, .24, .5], [-.19, -.06, .11, .09, .38, .12], [-.02, -.11, .12, .09, .45, 0], [.14, -.08, .08, .09, .42, -.15, true], [.26, -.02, .09, .1, .3, -.45], [-.09, -.17, .1, .08, .5, .3, true], [.35, .08, .07, .08, .15, -.8, true]].entries()) block(p, ore ? look.ore : look.host, x, z, wide * 1.1, deep, high * .72, [.12, -.08], turn, i * 4.1 + 2)
block(p, look.host, -.34, .14, .07, .06, .1, [.2, 0], .9, 31)
p.paint(0x17120e); p.box(-.03, -.02, -.012, .12, .14, .03)
p.paint(timber); for (const x of [-.1, .04]) p.box(x, -.02, .012, .022, .17, .026); p.box(-.03, .148, .012, .19, .026, .034); p.box(-.03, .176, .004, .15, .012, .022)
rubble(p, [look.ore, look.ore, look.host], 14, .2, .2, .15, .11, .033, 9)
block(p, look.ore, .2, .2, .09, .07, .07, [0, 0], .4, 51)
rubble(p, [look.host, look.ore], 8, -.26, .2, .12, .08, .022, 12)
}),
})

const cut = (p, rock, x, z, wide, deep, high, turn, tone = 0, y = 0) => p.at(x, y, z, turn, 1, () => {
p.paint(rock.faces[tone % rock.faces.length], rock.kind, rock.other); p.box(0, -.02, 0, wide, high + .02, deep, .97)
p.paint(rock.edge, rock.kind, rock.other); p.box(0, high, 0, wide * .94, .007, deep * .94)
p.paint(rock.shade, rock.kind, rock.other); if (p.step) p.box(0, high * .46, 0, wide * 1.004, .006, deep * 1.004)
})

const ledges = [
[[-.17, -.09, .13, .11, .13], [-.02, -.1, .17, .11, .22], [.15, -.095, .17, .1, .17], [-.13, .01, .19, .1, .085], [.07, .005, .21, .1, .12], [-.06, .1, .24, .08, .042], [.13, .09, .12, .08, .025]],
[[-.15, -.085, .16, .11, .18], [.04, -.09, .22, .12, .24], [.19, -.07, .08, .11, .12], [-.1, .025, .22, .1, .1], [.11, .025, .2, .1, .15], [0, .12, .2, .08, .05]],
[[-.11, -.07, .22, .11, .15], [.11, -.08, .19, .12, .19], [-.08, .035, .23, .1, .075], [.13, .035, .15, .1, .1], [-.15, .125, .09, .08, .035]],
]

const loose = (p, look, spots) => { for (const [i, [x, z, side, turn, y = 0]] of spots.entries()) cut(p, look.ore, x, z, side * 1.25, side, side * .85, turn, i, y) }

const stoneModels = (name, look) => ({
...Object.fromEntries(ledges.map((parts, v) => [name + 'Crag' + v, shape((p) => {
p.lean()
earth(p, look.soil, .01, .02, .4, v + 1)
p.at(0, 0, 0, .28, 1, () => { for (const [i, [x, z, wide, deep, high]] of parts.entries()) cut(p, look.host, x, z, wide, deep, high, (i % 3 - 1) * .025, i) })
loose(p, look, [[.24, .15, .065, .7], [-.24, .15, .055, -.35]])
})])),
[name + 'Lumps']: shape((p) => { p.lean(); loose(p, look, [[-.075, .0, .085, .25], [.055, -.015, .085, .18], [-.008, -.008, .08, .2, .072], [.085, .11, .072, -.6]]) }),
[name + 'Face']: shape((p) => {
p.lean()
earth(p, look.soil, 0, .06, .44, 4)
for (const [tier, back, high, ...ends] of [[0, .005, .035, -.23, -.05, .1, .23], [1, -.065, .085, -.24, -.11, .09, .23], [2, -.135, .135, -.23, -.02, .13, .22], [3, -.2, .2, -.2, -.08, .08, .19]]) for (let i = 1; i < ends.length; i++) cut(p, look.host, (ends[i - 1] + ends[i]) / 2, back, ends[i] - ends[i - 1] - .006, .07, high + ((i + tier) % 3) * .008, 0, i + tier)
loose(p, look, [[.17, .13, .075, .5], [-.19, .16, .068, -.3]])
}),
})

const band = (tint) => ({ kind: 'lode', other: tint })

export const modelsLode = {
...lodeModels('iron', {
host: { ...band(-0x363b48), faces: [0x86543c, 0x744534, 0x946646], shade: 0x503227, edge: 0xa88566 },
ore: { kind: 'metal', other: -0x6f4430, faces: [0x54555c, 0x45464d, 0x626369], shade: 0x2e2f34, edge: 0x86888f },
soil: 0x8a5c42,
}),
...lodeModels('copper', {
host: { ...band(0x3cf096), faces: [0x7e6c5c, 0x6c5c4f, 0x8e7c6a], shade: 0x473c34, edge: 0xab9a86 },
ore: { kind: 'metal', other: 0x46a878, faces: [0xf2601a, 0xc8420e, 0xff8026], shade: 0x7e2a0a, edge: 0xffb060 },
soil: 0x77694e,
}),
...stoneModels('stone', {
host: { ...band(0), faces: [0xaea38a, 0x9e937c, 0xbaaf96], shade: 0x6e6552, edge: 0xdcd2b8 },
ore: { ...band(0), faces: [0xc0b59c, 0xb2a78f, 0xcabfa6], shade: 0x857a65, edge: 0xeae0c6 },
soil: 0xa29a86,
}),
}
