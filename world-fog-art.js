export const engravings = (pen, fine = 1) => {
const points = (d) => {
const parts = []
let at = [0, 0], run = []
for (const [, letter, rest] of d.matchAll(/([MLCQZHmlcqh])([^MLCQZHmlcqh]*)/g)) {
const given = rest.trim().split(/[\s,]+/).map(Number), rel = letter !== letter.toUpperCase(), moved = given.map((n, i) => rel ? n + at[i % 2] : n)
const verb = letter.toUpperCase() === 'H' ? 'L' : letter.toUpperCase(), v = letter === 'h' ? [moved[0], at[1]] : moved
if (verb === 'M') { at = v; parts.push(run = []) }
const to = verb === 'Z' ? parts.at(-1)[0]?.[0] ?? at : v.slice(-2)
if (verb !== 'M') {
const a = verb === 'C' ? v.slice(0, 2) : verb === 'Q' ? [at[0] + (v[0] - at[0]) * .667, at[1] + (v[1] - at[1]) * .667] : [at[0] + (to[0] - at[0]) / 3, at[1] + (to[1] - at[1]) / 3]
const b = verb === 'C' ? v.slice(2, 4) : verb === 'Q' ? [to[0] + (v[0] - to[0]) * .667, to[1] + (v[1] - to[1]) * .667] : [to[0] - (to[0] - at[0]) / 3, to[1] - (to[1] - at[1]) / 3]
run.push(Array.from({ length: 9 }, (_, i) => { const t = i / 8, s = 1 - t; return [0, 1].map((k) => s * s * s * at[k] + 3 * s * s * t * a[k] + 3 * s * t * t * b[k] + t * t * t * to[k]) }))
at = to
}
}
return parts.flat()
}
const ribbon = (run, wide, taper) => {
const left = [], right = []
run.forEach(([x, y], i) => {
const t = i / (run.length - 1), [ax, ay] = run[Math.max(0, i - 1)], [bx, by] = run[Math.min(run.length - 1, i + 1)], long = Math.hypot(bx - ax, by - ay) || 1
const half = wide * fine / 2 * (taper === 'out' ? 1 - .85 * t : taper === 'even' ? 1 : .35 + .65 * Math.sin(Math.PI * (.08 + .84 * t)))
left.push([x - (by - ay) / long * half, y + (bx - ax) / long * half])
right.push([x + (by - ay) / long * half, y - (bx - ax) / long * half])
})
pen.moveTo(...left[0])
for (let i = 1; i < left.length; i++) pen.lineTo(...left[i])
for (let i = right.length - 1; i >= 0; i--) pen.lineTo(...right[i])
pen.closePath()
}
const cut = (wide, d, taper) => {
pen.beginPath()
for (const run of points(d)) ribbon(run, wide, taper)
pen.fill()
}
const shape = (d, wide = 2.8) => {
const runs = points(d), all = runs.flat(), mid = all.reduce((sum, [x, y]) => sum + x + y, 0) / all.length
pen.fillStyle = '#000'
pen.beginPath()
for (const [x, y] of all) pen.lineTo(x, y)
pen.fill()
pen.fillStyle = '#fff'
pen.beginPath()
for (const run of runs) ribbon(run, wide * (run[run.length >> 1][0] + run[run.length >> 1][1] > mid ? 1.35 : .8), 'swell')
pen.fill()
}
const shade = (clip, d, count, dx, dy, wide = 1.3, taper = 'out') => {
pen.save()
pen.clip(new Path2D(clip))
const runs = points(d), times = Math.round(count / fine ** .5)
pen.beginPath()
for (let i = 0; i < times; i++) for (const run of runs) ribbon(run.map(([x, y]) => [x + dx * i * count / times, y + dy * i * count / times]), wide, taper)
pen.fill()
pen.restore()
}
const dot = (x, y, r) => {
pen.beginPath()
pen.arc(x, y, r * fine ** .5, 0, Math.PI * 2)
pen.fill()
}
const circle = (x, y, r) => `M${x + r} ${y} C${x + r} ${y + r * .552} ${x + r * .552} ${y + r} ${x} ${y + r} C${x - r * .552} ${y + r} ${x - r} ${y + r * .552} ${x - r} ${y} C${x - r} ${y - r * .552} ${x - r * .552} ${y - r} ${x} ${y - r} C${x + r * .552} ${y - r} ${x + r} ${y - r * .552} ${x + r} ${y} Z`
const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]
const at = (x, y, s, draw) => {
pen.save()
pen.translate(x, y)
pen.scale(s, s)
draw()
pen.restore()
}
const ground = (x, y, w) => {
cut(2, `M${x - w} ${y} Q${x} ${y - 3} ${x + w} ${y}`)
cut(1.5, `M${x - w * .7} ${y + 6} Q${x} ${y + 4} ${x + w * .5} ${y + 6}`)
for (const k of [-.75, .1, .8]) cut(1.8, `M${x + w * k} ${y} q-1 -6 -5 -9 M${x + w * k + 2} ${y} q0 -7 2 -11 M${x + w * k + 4} ${y} q2 -4 6 -7`, 'out')
}
const swell = (x, y, w) => {
cut(3, `M${x - w} ${y} C${x - w * .5} ${y - w * .1} ${x - w * .35} ${y - w * .72} ${x + w * .2} ${y - w * .62} C${x + w * .5} ${y - w * .55} ${x + w * .42} ${y - w * .22} ${x + w * .18} ${y - w * .3} C${x + w * .05} ${y - w * .36} ${x + w * .1} ${y - w * .48} ${x + w * .22} ${y - w * .44}`)
cut(2.4, `M${x + w * .2} ${y - w * .62} C${x + w * .42} ${y - w * .25} ${x + w * .65} ${y - w * .02} ${x + w} ${y}`)
for (const k of [1, 2, 3, 4]) cut(1.3, `M${x - w + k * w * .2} ${y + k * 2.6} C${x - w * .4 + k * w * .1} ${y - w * .5 + k * w * .11} ${x - w * .15} ${y - w * .58 + k * w * .12} ${x + w * .12 + k * w * .04} ${y - w * .56 + k * w * .13}`, 'out')
}
const tree = (x, y, s) => {
cut(2.4, `M${x - s * .08} ${y} Q${x - s * .03} ${y - s} ${x} ${y - s * 2}`, 'out')
cut(2.4, `M${x + s * .1} ${y} Q${x + s * .04} ${y - s} ${x} ${y - s * 2}`, 'out')
for (let i = 0; i < 7; i++) for (const side of [-1, 1]) {
const top = y - s * 1.86 + i * s * .23, wide = s * (.14 + .095 * i)
cut(2.2, `M${x} ${top} Q${x + side * wide * .4} ${top + s * .2} ${x + side * wide} ${top + s * .25}`)
for (let k = 1; k <= (side > 0 ? 6 : 3); k++) {
const t = k / (side > 0 ? 6.5 : 3.5), px = x + side * wide * (.8 * t * (1 - t) + t * t), py = top + s * (.4 * t * (1 - t) + .25 * t * t)
cut(side > 0 ? 1.7 : 1.3, `M${px} ${py} q${side * s * .02} ${s * .08} ${side * s * .09} ${s * .14}`, 'out')
}
}
for (const k of [.1, .2, .3]) cut(1.2, `M${x - s * .05} ${y - s * k} l${s * .1} ${-s * .03}`)
}
const palm = (x, y, top, lean) => {
const trunk = `M${x - 6} ${y} C${x - 4 + lean * .2} ${y - 30} ${x + lean * .7} ${top + 26} ${x + lean - 3} ${top} L${x + lean + 3} ${top} C${x + lean * .7 + 7} ${top + 28} ${x + 5 + lean * .2} ${y - 28} ${x + 6} ${y} Z`
shape(trunk, 2.4)
shade(trunk, `M${x - 20} ${y - 2} Q${x} ${y + 3} ${x + 20} ${y - 4}`, 18, lean * .055, (top - y) / 18, 1.5, 'swell')
for (const [dx, dy] of [[-40, 14], [-36, -10], [-14, -28], [16, -28], [38, -8], [40, 18]]) {
const tip = [x + lean + dx, top + dy], bend = [x + lean + dx * .45, top + dy - 17]
cut(2.4, `M${x + lean} ${top} Q${bend} ${tip}`, 'out')
for (let k = 1; k < 9; k++) {
const t = k / 9, px = (1 - t) ** 2 * (x + lean) + 2 * t * (1 - t) * bend[0] + t * t * tip[0], py = (1 - t) ** 2 * top + 2 * t * (1 - t) * bend[1] + t * t * tip[1]
cut(1.6, `M${px} ${py} q${dx * .03} 7 ${dx * .11} ${13 - t * 6}`, 'out')
}
}
for (const [dx, dy] of [[-5, 6], [5, 7], [0, 12]]) shape(circle(x + lean + dx, top + dy, 5), 1.8)
}
const peak = (x, y, w, h) => {
const body = `M${x - w} ${y} C${x - w * .62} ${y - h * .22} ${x - w * .34} ${y - h * .72} ${x} ${y - h} C${x + w * .2} ${y - h * .7} ${x + w * .52} ${y - h * .36} ${x + w} ${y} Z`
const dark = `M${x} ${y - h} C${x + w * .2} ${y - h * .7} ${x + w * .52} ${y - h * .36} ${x + w} ${y} L${x + w * .06} ${y} L${x + w * .2} ${y - h * .28} L${x - w * .06} ${y - h * .52} L${x + w * .08} ${y - h * .72} Z`
shape(body, 3)
shade(dark, `M${x - w * .2} ${y - h} Q${x + w * .12} ${y - h * .72} ${x + w * .14} ${y - h * .4}`, 16, w * .07, h * .065, 1.6, 'swell')
cut(2.2, `M${x} ${y - h} Q${x + w * .14} ${y - h * .8} ${x + w * .08} ${y - h * .72} L${x - w * .06} ${y - h * .52} L${x + w * .2} ${y - h * .28} L${x + w * .06} ${y}`)
cut(1.5, `M${x - w * .27} ${y - h * .66} l${w * .1} ${h * .08} l${w * .07} ${-h * .09} l${w * .09} ${h * .1}`)
for (const k of [.2, .35, .5, .66]) cut(1.3, `M${x - w * k * .3} ${y - h * (1 - k)} q${-w * .12} ${h * .14} ${-w * k * .5} ${h * .26}`, 'out')
}
const horse = () => {
const far = ['M-30 16 C-24 30 -34 36 -28 44 C-22 50 -16 54 -14 60 L-8 63 L-12 70 L-21 67 L-20 61 C-24 55 -34 50 -38 44 C-42 36 -40 26 -42 18 Z', 'M34 8 C42 22 56 22 62 30 C64 38 60 44 55 52 L62 56 L57 64 L48 60 C49 54 53 46 54 38 C46 32 32 30 26 18 Z']
for (const leg of far) {
shape(leg, 2.4)
shade(leg, 'M-60 8 Q0 14 70 6', 16, 0, 4, 1.5, 'even')
}
for (const [x, y, k] of [[-86, 24, 0], [-80, 34, 1], [-92, 14, 2], [-72, 40, 3], [-96, 40, 4]]) cut(3 - k * .3, `M-54 -10 C${x + 14} ${-20 + k * 5} ${x + 4} ${y - 20} ${x} ${y} C${x - 2} ${y + 6} ${x - 6} ${y + 9} ${x - 10} ${y + 9}`)
const body = 'M-56 -8 C-48 -24 -32 -25 -15 -19 C0 -14 14 -15 26 -23 C32 -40 42 -59 57 -69 L58 -84 L65 -72 L72 -82 L72 -68 C79 -62 84 -50 93 -39 C99 -32 95 -25 88 -27 C82 -29 78 -34 73 -37 C68 -39 65 -38 62 -35 C56 -24 55 -8 49 3 C45 13 38 17 30 18 C28 30 22 38 24 48 L23 60 L28 68 L14 68 L18 60 L17 46 C13 38 14 30 8 22 C-4 24 -14 23 -23 19 C-30 24 -38 23 -44 19 C-42 28 -46 34 -46 39 C-49 47 -55 54 -55 62 L-50 68 L-64 68 L-61 61 C-62 52 -56 45 -56 39 C-66 28 -66 16 -60 6 C-61 1 -60 -4 -56 -8 Z'
shape(body, 3)
shade(body, 'M-64 30 Q-48 14 -58 -6', 26, 6.2, 0, 1.6)
shade(body, 'M20 -12 Q40 -16 52 -34', 12, 3.2, -4.4, 1.3)
shade('M-66 4 L-40 -2 L-42 70 L-68 70 Z M8 20 L28 16 L30 70 L12 70 Z', 'M-70 10 Q-20 14 40 8', 14, 0, 4.6, 1.3, 'even')
cut(2, 'M-40 -18 C-24 -10 -20 8 -34 20 M-46 -12 C-34 -6 -32 6 -40 14 M28 -18 C44 -10 42 6 30 17 M22 -12 C32 -6 32 4 24 14 M-52 44 q5 1 8 -2 M18 46 q4 2 8 0')
for (let i = 0; i < 11; i++) {
const x = 58 - i * 3.3, y = -70 + i * 4.6
cut(2.6, `M${x} ${y} C${x - 8} ${y - 3} ${x - 12} ${y + 4} ${x - 20 + i % 3 * 3} ${y + 12 + i % 2 * 4}`, 'out')
}
cut(2.6, 'M62 -72 q10 4 8 16 M64 -73 q-4 8 -2 14', 'out')
cut(1.8, 'M67 -59 q5 -5 10 0 M66 -56 C62 -46 68 -38 76 -36 M84 -31 q5 -1 9 -4')
dot(72, -55, 2.8)
dot(91, -35, 2.2)
for (const [x, y] of [[-64, 68], [14, 68]]) cut(3.4, `M${x} ${y} h14`)
ground(-20, 77, 74)
}
const deer = () => {
for (const leg of ['M-24 14 L-18 34 L-24 46 L-20 64 L-26 66 L-31 45 L-27 34 L-36 16 Z', 'M28 14 L40 32 L34 46 L36 62 L30 64 L27 45 L32 34 L18 20 Z']) {
shape(leg, 2.2)
shade(leg, 'M-60 8 Q0 14 70 6', 16, 0, 4, 1.4, 'even')
}
const body = 'M-54 -10 C-44 -22 -28 -18 -10 -14 C4 -12 16 -14 24 -20 C32 -34 40 -52 54 -64 C52 -70 46 -74 44 -78 C52 -80 58 -76 62 -72 C70 -74 76 -68 80 -60 L94 -50 C98 -45 94 -40 88 -42 L70 -44 C64 -38 62 -24 56 -6 C52 8 46 14 38 16 L42 40 L40 60 L45 68 L34 68 L35 60 L33 40 C30 30 24 24 20 18 C4 20 -14 14 -28 18 L-34 22 C-38 32 -44 38 -46 44 L-44 60 L-40 68 L-52 68 L-50 60 L-53 43 C-54 36 -46 30 -48 22 C-58 14 -62 0 -54 -10 Z'
shape(body, 2.8)
shade(body, 'M-62 28 Q-46 12 -56 -8', 22, 6, 0, 1.5)
shade(body, 'M22 -10 Q40 -12 52 -30', 12, 2.8, -4.2, 1.3)
cut(1.8, 'M-40 -12 C-26 -4 -26 10 -38 18 M26 -14 C40 -6 40 6 32 14 M54 -58 C50 -46 44 -36 36 -28')
cut(3, 'M-54 -10 q-10 -8 -6 -18 q6 6 8 14')
cut(3.6, 'M58 -74 C52 -88 36 -86 34 -102 M62 -74 C64 -90 80 -90 78 -106', 'out')
cut(2.6, 'M50 -84 q-10 2 -18 -2 M42 -88 q0 -10 6 -16 M68 -86 q10 2 18 -4 M76 -92 q-6 -6 -6 -14', 'out')
cut(1.6, 'M70 -61 q4 -4 9 -1')
dot(74, -59, 2.6)
dot(93, -47, 2.4)
for (let i = 0; i < 14; i++) dot(-44 + i * 17 % 58, -12 + i * 7 % 13, 1.3)
ground(-6, 77, 72)
}
const rays = (core) => {
for (let i = 0; i < 32; i++) {
const a = i * Math.PI / 16
if (i % 4 === 0) {
shape(`M${polar(a - .13, core)} L${polar(a, 104)} L${polar(a + .13, core)} Z`, 2.2)
for (const k of [.03, .065, .095]) cut(1.3, `M${polar(a + k, core)} L${polar(a + k * .12, 100 - k * 200)}`, 'out')
} else if (i % 4 === 2) cut(3, `M${polar(a - .07, core)} C${polar(a + .15, core + 12)} ${polar(a - .14, core + 24)} ${polar(a + .03, core + 38)}`, 'out')
else cut(1.7, `M${polar(a, core + 2)} L${polar(a, core + (i % 2 ? 20 : 30))}`, 'out')
}
shape(circle(0, 0, core), 3)
cut(1.6, circle(0, 0, core - 6))
shade(circle(0, 0, core - 6), `M${core * .1} ${-core} C${core * .9} ${-core * .5} ${core * .9} ${core * .5} ${core * .1} ${core}`, 9, core * .085, 0, 1.4, 'swell')
cut(1.8, `M${-core * .55} ${-core * .18} q${core * .18} ${-core * .18} ${core * .36} 0 M${core * .12} ${-core * .18} q${core * .18} ${-core * .18} ${core * .36} 0 M0 ${-core * .12} q${-core * .02} ${core * .24} ${-core * .12} ${core * .3} l${core * .14} ${core * .02} M${-core * .25} ${core * .42} q${core * .25} ${core * .16} ${core * .5} 0`)
for (const s of [-1, 1]) dot(s * core * .34, -core * .08, 2)
}
const fish = () => {
const body = 'M-66 2 C-48 -34 8 -44 44 -10 C54 -18 64 -28 80 -36 C72 -14 72 14 80 36 C64 28 54 20 44 10 C8 42 -46 36 -66 2 Z'
for (const fin of ['M-22 -27 C-8 -52 18 -52 30 -22 Z', 'M-6 27 C4 46 20 48 30 24 Z']) {
shape(fin, 2.2)
shade(fin, 'M-30 -60 Q-16 -40 -18 -18', 10, 6, 0, 1.3)
shade(fin, 'M-14 56 Q-2 40 -4 22', 8, 6, 0, 1.3)
}
shape(body, 3)
for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) shade('M-30 -30 C0 -36 30 -22 44 -8 L44 8 C20 32 -10 34 -30 28 C-20 10 -20 -10 -30 -30 Z', `M${-26 + i * 11} ${-33 + j * 10 + i % 2 * 5} q9 5 0 10`, 1, 0, 0, 1.4, 'swell')
shade(body, 'M46 -34 Q66 -8 82 -22 M46 34 Q66 8 82 22 M46 -2 Q62 0 80 -6 M46 4 Q62 4 80 10', 1, 0, 0, 1.6)
shade(body, 'M-50 36 Q-44 26 -50 14', 16, 6, 0, 1.3)
cut(2.6, 'M-34 -24 C-20 -8 -20 10 -36 24 M-66 3 q10 5 20 2')
cut(1.5, circle(-48, -8, 7))
dot(-47, -8, 3.4)
}
const camel = () => {
const body = 'M-44 6 C-48 -6 -42 -12 -36 -14 C-34 -32 -18 -34 -12 -18 C-8 -14 -6 -14 -2 -18 C4 -36 22 -34 24 -14 C30 -10 34 -8 36 -12 C38 -24 36 -38 46 -44 L48 -50 L52 -44 C58 -46 66 -38 66 -34 L56 -30 C50 -30 48 -26 48 -20 C48 -4 44 6 34 8 L36 28 L32 44 L37 46 L27 46 L29 30 L24 14 L16 14 L18 30 L12 44 L16 46 L8 46 L12 28 L10 14 C0 16 -12 16 -20 13 L-22 30 L-18 44 L-14 46 L-24 46 L-26 30 L-30 16 L-36 30 L-36 44 L-32 46 L-42 46 L-40 28 Z'
shape(body, 2.6)
shade(body, 'M-48 22 Q-38 10 -44 -4', 20, 4.6, 0, 1.3)
shade(body, 'M-36 -20 Q-24 -36 -12 -20 M2 -24 Q12 -38 22 -22', 4, 0, 4.4, 1.2, 'swell')
cut(1.8, 'M-44 0 q-9 8 -6 22 M36 -6 q6 4 10 -2 M-18 -14 q12 8 22 -2')
dot(54, -39, 2)
}
const list = [
() => {
for (const [r, w] of [[84, 3], [79, 1.4], [70, 1.4], [30, 1.6], [25, 1.2]]) cut(w, circle(0, 0, r), 'even')
for (let i = 0; i < 96; i++) cut(i % 6 ? 1.2 : 2.2, `M${polar(i * Math.PI / 48, 70)} L${polar(i * Math.PI / 48, i % 6 ? 75 : 79)}`, 'even')
for (const [turn, long, wide, count] of [[Math.PI / 16, 52, 6, 8], [Math.PI / 8, 64, 9, 4], [Math.PI * 3 / 8, 64, 9, 4], [Math.PI / 4, 78, 12, 4], [0, 108, 16, 4]]) for (let i = 0; i < count; i++) {
const a = turn + i * Math.PI * 2 / count - Math.PI / 2, tip = polar(a, long), dark = polar(a + Math.PI / 4, wide * 1.3), side = polar(a - Math.PI / 4, wide * 1.3)
const [nx, ny] = [-Math.sin(a), Math.cos(a)]
shape(`M0 0 L${side} L${tip} L${dark} Z`, 1.8)
cut(1.3, `M0 0 L${tip}`, 'out')
shade(`M0 0 L${tip} L${dark} Z`, `M${-nx * 20} ${-ny * 20} L${nx * 20 + Math.cos(a) * 10} ${ny * 20 + Math.sin(a) * 10}`, Math.round(long / 4.5), Math.cos(a) * 4.5, Math.sin(a) * 4.5, 2, 'even')
}
for (const r of [11, 6]) shape(circle(0, 0, r), 1.8)
dot(0, 0, 2.5)
cut(2.6, 'M0 -108 C-6 -114 -4 -121 0 -127 C4 -121 6 -114 0 -108 M-2 -110 C-10 -108 -17 -113 -14 -121 C-9 -121 -7 -117 -8 -115 M2 -110 C10 -108 17 -113 14 -121 C9 -121 7 -117 8 -115 M-8 -108 h16')
},
() => {
peak(-54, 36, 44, 72)
peak(50, 40, 50, 80)
peak(-4, 60, 62, 122)
peak(-66, 68, 34, 36)
peak(62, 72, 38, 42)
for (const [x, s] of [[-34, 9], [-22, 12], [24, 11], [36, 8], [12, 7]]) tree(x, 76, s)
ground(-44, 82, 44)
ground(52, 86, 36)
cut(1.4, 'M-88 -52 q7 -7 14 0 q7 -7 14 0 M52 -74 q6 -6 12 0 q6 -6 12 0')
},
() => rays(38),
deer,
() => {
at(-18, -34, .9, fish)
at(22, 30, .7, fish)
swell(-62, 72, 32)
swell(60, -52, 28)
swell(72, 80, 26)
},
() => {
const body = 'M-92 6 C-86 -34 -22 -48 18 -28 C42 -16 56 2 68 -2 C76 -12 80 -26 68 -40 C82 -42 90 -34 92 -28 C96 -38 104 -42 114 -40 C110 -26 100 -18 90 -16 C90 14 60 36 20 42 C-30 50 -88 40 -92 6 Z'
const belly = 'M-92 8 C-52 16 -10 18 36 12 C22 34 -18 44 -52 36 C-76 30 -88 20 -92 8 Z'
shape(body, 3.2)
shade(body, 'M-100 -10 C-56 -30 -16 -36 30 -14', 8, 4, 5, 1.7, 'swell')
shade(body, 'M58 -6 Q76 -4 84 -30 M64 4 Q86 -2 94 -26', 6, 2, 5, 1.3)
shape(belly, 2.4)
shade(belly, 'M-92 6 C-52 20 -10 24 36 14', 8, -1, 5, 1.6, 'swell')
cut(2.8, 'M-92 6 C-62 14 -46 12 -30 6')
cut(1.6, circle(-60, -8, 6))
dot(-59, -8, 3)
shape('M-20 16 C-10 36 8 48 28 46 C16 40 8 30 10 18 Z', 2.4)
shade('M-20 16 C-10 36 8 48 28 46 C16 40 8 30 10 18 Z', 'M-20 20 C-8 36 6 44 26 46', 6, 3, -4, 1.2)
cut(2.8, 'M-46 -36 C-48 -60 -64 -76 -82 -66 M-46 -36 C-44 -66 -26 -80 -12 -68 M-48 -38 C-54 -56 -62 -62 -72 -58 M-44 -38 C-40 -58 -30 -64 -22 -58 M-46 -38 C-47 -56 -47 -68 -46 -84', 'out')
for (const [x, y] of [[-88, -60], [-8, -60], [-74, -50], [-22, -50], [-46, -92], [-60, -80], [-30, -82]]) dot(x, y, 2)
swell(-62, 78, 36)
swell(6, 84, 40)
swell(72, 70, 32)
},
horse,
() => {
const head = 'M-62 -8 C-86 -20 -76 -52 -52 -46 C-60 -74 -22 -86 -8 -64 C2 -86 46 -80 48 -54 C72 -66 92 -36 66 -22 C88 -10 78 22 52 14 C60 38 30 50 16 32 C10 54 -28 54 -38 32 C-62 46 -86 14 -62 -8 Z'
shape(head, 3.2)
shade(head, 'M-92 0 C-60 40 -10 40 20 24', 8, 9, -4, 1.3, 'swell')
for (const [x, y, s] of [[-58, -32, 1], [-30, -60, 1], [20, -62, -1], [52, -40, -1], [-62, 12, 1], [58, 0, -1], [34, 26, -1]]) cut(2.2, `M${x} ${y} c${10 * s} -12 ${26 * s} -2 ${16 * s} 8 c${-6 * s} 6 ${-14 * s} -2 ${-8 * s} -7`, 'out')
cut(3.4, 'M-44 -28 q16 -14 30 0 M2 -30 q14 -14 30 -2')
cut(2.4, 'M-40 -18 q10 8 22 0 M6 -20 q10 8 22 0 M-8 -20 C-10 -6 -18 2 -10 6 C-6 9 0 8 3 4 M-44 0 q8 14 22 10 M26 2 q-6 12 -18 10')
shape(circle(2, 24, 10), 2.6)
shade(circle(2, 24, 10), 'M-12 24 h28', 5, 0, 2.4, 1.3, 'even')
cut(2.6, 'M14 30 C38 48 68 36 110 50 M10 36 C26 66 60 62 92 86 M2 40 C10 68 30 80 44 106 M18 26 C46 34 70 20 106 26')
cut(1.5, 'M20 40 C40 52 62 50 88 62 M12 46 C22 62 40 70 56 86 M30 30 C50 34 62 30 82 34 M66 70 c14 2 20 -12 6 -14 c-8 0 -8 9 -1 9')
},
() => {
for (const [x, y, s] of [[-58, 2, 28], [52, -2, 30], [-14, -12, 40], [20, 28, 34], [-52, 60, 30], [68, 54, 26], [-10, 78, 32], [36, 86, 22]]) tree(x, y, s)
ground(-66, 72, 28)
ground(70, 70, 26)
},
() => {
const cone = 'M-100 68 C-64 44 -36 -10 -22 -34 L-10 -27 L2 -36 L12 -27 L24 -35 C38 -6 66 40 102 68 Z'
shape(cone, 3.2)
shade(cone, 'M-10 -40 C0 0 10 30 8 76', 18, 6, 0, 1.6, 'swell')
shade(cone, 'M-30 -20 C-40 6 -52 30 -76 54', 5, 7, 4, 1.2)
cut(3, 'M-8 -28 C-14 4 -32 20 -32 40 C-32 54 -44 58 -46 68 M2 -30 C8 0 2 14 14 30 C24 44 20 54 28 68 M-2 -18 C-4 0 4 6 -2 22')
for (const [x, y, r] of [[-12, -56, 17], [16, -70, 21], [-18, -86, 18], [20, -100, 15], [46, -82, 18], [62, -62, 13]]) {
shape(circle(x, y, r), 2.4)
shade(circle(x, y, r), `M${x - r} ${y + r * .4} Q${x} ${y + r * 1.2} ${x + r} ${y - r * .2}`, 4, 0, -3.4, 1.3, 'swell')
}
ground(-52, 80, 46)
ground(54, 84, 44)
},
() => {
for (const [x, top, lean] of [[-46, -44, -20], [0, -70, 0], [46, -44, 20]]) {
cut(3, `M${x * .25} 90 Q${x * .65} 30 ${x + lean * .3} ${top + 46}`, 'even')
for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
const [px, py] = [x + lean * (.3 + i * .15), top + 46 - i * 14]
const grain = `M${px} ${py} C${px + side * 17} ${py - 1} ${px + side * 19} ${py - 16} ${px + side * 13} ${py - 27} C${px + side * 4} ${py - 20} ${px - side * 1} ${py - 10} ${px} ${py} Z`
shape(grain, 2)
shade(grain, `M${px - 20} ${py - 8} l40 ${-side * 14 - 8}`, 6, 0, 4, 1.2, 'swell')
cut(1.2, `M${px + side * 13} ${py - 27} q${side * 6} -12 ${side * 8 + lean * .3} -26`, 'out')
}
cut(1.4, `M${x + lean} ${top - 20} q${lean * .2} -16 ${lean * .5} -34 M${x + lean} ${top - 22} q-6 -14 -6 -28 M${x + lean} ${top - 22} q8 -12 12 -26`, 'out')
}
for (const s of [-1, 1]) {
shape(`M${s * 8} 70 C${s * 30} 48 ${s * 62} 56 ${s * 92} 34 C${s * 70} 36 ${s * 34} 30 ${s * 8} 70 Z`, 2.2)
cut(1.4, `M${s * 10} 68 Q${s * 46} 46 ${s * 88} 36`)
}
cut(2.6, 'M-22 62 q22 6 44 0 M-22 70 q22 6 44 0')
},
() => {
for (const arm of ['M-14 20 L-34 20 C-52 20 -60 10 -60 -6 L-60 -34 C-58 -52 -38 -52 -36 -34 L-36 -8 C-36 -2 -32 -2 -26 -2 L-14 -2 Z', 'M14 2 L30 2 C36 2 38 0 38 -8 L38 -46 C40 -66 62 -66 64 -46 L64 -6 C64 16 52 26 34 26 L14 26 Z', 'M-16 74 L-16 -68 C-14 -94 16 -94 17 -68 L18 74 Z']) shape(arm, 3)
for (const [x, w] of [[-9, 1.3], [-2, 1.2], [6, 1.6], [11, 2.2]]) cut(w, `M0 -87 C${x * 1.2} -76 ${x} -60 ${x} -40 L${x * 1.1} 74`, 'even')
cut(1.5, 'M-48 -46 L-48 -2 C-48 8 -40 12 -30 12 L-16 12 M-54 -38 C-55 0 -54 14 -34 16 M51 -58 L51 -2 C51 10 44 14 34 14 L18 14 M58 -48 C58 4 54 20 32 20')
for (let i = 0; i < 26; i++) cut(1.2, `M${i % 2 ? 17 : -15} ${-70 + i * 5.4} l${i % 2 ? 7 : -7} -3`, 'out')
for (let i = 0; i < 9; i++) cut(1.2, `M-60 ${-30 + i * 5} l-6 -3 M64 ${-44 + i * 6} l6 -3`, 'out')
for (const [x, y, r] of [[-70, 76, 11], [56, 74, 15], [76, 78, 8]]) {
const rock = `M${x - r} ${y} C${x - r} ${y - r} ${x + r} ${y - r * 1.2} ${x + r * 1.2} ${y} Z`
shape(rock, 2.2)
shade(rock, `M${x} ${y - r * 1.4} l${r * .4} ${r * 1.6}`, 5, r * .26, 0, 1.3, 'swell')
}
ground(0, 80, 96)
},
() => {
at(-44, 20, .95, camel)
at(46, -4, .95, camel)
const robe = 'M36 -34 C38 -50 40 -58 48 -60 C56 -58 60 -48 62 -34 C54 -30 44 -30 36 -34 Z'
shape(robe, 2.2)
shade(robe, 'M30 -60 Q46 -46 42 -28', 7, 5, 0, 1.2, 'swell')
shape(circle(48, -66, 7), 2)
cut(2, 'M39 -68 q9 -12 18 0 M56 -50 Q66 -48 70 -42 M64 -38 L76 -84')
cut(1.6, 'M8 8 Q-2 14 -10 8')
ground(-48, 68, 44)
ground(46, 46, 42)
cut(1.5, 'M-96 -40 Q-60 -58 -20 -42 M-70 -48 Q-44 -62 -6 -52')
},
() => {
const leaf = 'M2 -58 C0 -80 14 -90 24 -86 C26 -98 46 -100 52 -88 C66 -96 78 -84 74 -72 C90 -68 86 -52 72 -52 C78 -38 62 -28 52 -38 C46 -24 28 -30 28 -42 C16 -36 4 -46 2 -58 Z'
shape(leaf, 2.6)
shade(leaf, 'M2 -56 Q40 -40 84 -56', 7, 0, 5, 1.3, 'swell')
cut(2, 'M2 -60 Q34 -66 70 -76 M16 -62 Q24 -76 24 -82 M32 -66 Q44 -80 50 -86 M46 -70 Q62 -70 76 -64 M28 -64 Q40 -52 48 -40')
cut(5, 'M-8 -96 C-4 -78 6 -68 0 -52', 'even')
cut(2.4, 'M-4 -72 C-30 -98 -66 -76 -52 -60 C-42 -48 -28 -66 -42 -70 C-50 -70 -50 -62 -44 -62', 'out')
for (const [x, y] of [[-40, -30], [-8, -36], [24, -24], [-56, -2], [-24, -6], [10, -8], [44, 2], [-40, 24], [-7, 22], [26, 24], [-22, 52], [11, 52], [-5, 80]]) {
const berry = circle(x, y, 17.5)
shape(berry, 2.6)
for (const r of [13, 8.5]) shade(berry, `M${x + r} ${y - r * .4} C${x + r * 1.2} ${y + r * .8} ${x - r * .2} ${y + r * 1.3} ${x - r * .8} ${y + r * .6}`, 1, 0, 0, r > 10 ? 2.2 : 1.3, 'swell')
cut(1.4, `M${x - 11} ${y - 2} q1 -8 9 -10`)
}
},
() => {
const moon = 'M22 -82 C-42 -86 -80 -42 -76 8 C-68 68 -8 92 46 70 C2 68 -28 38 -26 -2 C-24 -42 -6 -66 22 -82 Z'
shape(moon, 3.2)
for (const [r, w] of [[70, 1.6], [63, 1.3], [56, 1.1], [49, 1]]) shade(moon, `M${22 - r * .7} ${-r * .9} C${-r * 1.15} ${-r * .4} ${-r * 1.1} ${r * .7} ${22 - r * .2} ${r * 1.02}`, 1, 0, 0, w, 'swell')
shade(moon, 'M-76 20 l26 -8', 10, 3, 6.4, 1.2, 'swell')
cut(2.4, 'M-42 -26 q8 -7 16 0 M-27 -20 C-24 -8 -16 -2 -28 0 M-38 18 q8 6 14 2 M-34 30 q8 2 12 -2')
dot(-35, -20, 2.6)
for (const [x, y, r] of [[32, -34, 17], [64, 2, 11], [20, 20, 9], [60, 46, 14], [8, -10, 5], [76, -46, 7], [36, 62, 5]]) {
for (let i = 0; i < 8; i++) {
const a = i * Math.PI / 4, long = i % 2 ? r * .45 : r
shape(`M${x} ${y} L${x + Math.cos(a - .5) * r * .24} ${y + Math.sin(a - .5) * r * .24} L${x + Math.cos(a) * long} ${y + Math.sin(a) * long} L${x + Math.cos(a + .5) * r * .24} ${y + Math.sin(a + .5) * r * .24} Z`, 1.2)
}
dot(x, y, r * .2)
}
},
() => {
for (const [x, y, w] of [[-46, -44, 42], [48, -30, 52], [-32, 14, 62], [56, 40, 42], [-54, 60, 32], [10, 74, 48]]) swell(x, y, w)
cut(2, 'M6 -76 q9 -10 18 0 q9 -10 18 0 M48 -96 q7 -8 14 0 q7 -8 14 0 M-10 -92 q5 -6 10 0 q5 -6 10 0')
},
() => {
for (const leg of ['M-48 20 L-52 46 L-46 64 L-36 64 L-38 46 L-30 24 Z', 'M20 22 L16 46 L18 64 L28 64 L28 46 L38 20 Z']) shape(leg, 2.4)
const body = 'M-68 -20 C-48 -34 -24 -28 -8 -34 C10 -54 40 -50 50 -30 L66 -34 C82 -34 96 -20 98 -2 C100 14 90 22 80 20 C70 18 66 6 58 2 C56 16 50 22 46 26 L48 46 L46 62 L52 66 L38 66 L38 46 L34 30 C16 34 -12 30 -30 30 L-34 46 L-32 62 L-26 66 L-40 66 L-42 46 L-50 30 C-66 24 -76 -2 -68 -20 Z'
shape(body, 3)
for (let i = 0; i < 44; i++) cut(2, `M${-14 + i * 29 % 66} ${-44 + i * 17 % 52} q2 10 -4 17`, 'out')
shade(body, 'M-78 40 Q-62 18 -74 -8', 22, 6.4, 0, 1.4)
cut(2, 'M-46 -22 C-28 -12 -28 12 -44 24')
cut(5, 'M66 -32 C50 -40 46 -58 60 -68 M82 -32 C96 -40 100 -56 90 -68', 'out')
cut(2.4, 'M68 -22 L52 -20 L66 -12 M72 -14 q6 -4 10 0 M80 10 q6 4 12 0')
dot(77, -11, 2.8)
dot(94, 8, 2.2)
cut(3, 'M-68 -18 C-86 -8 -82 16 -88 36', 'even')
cut(2, 'M-88 36 l-9 14 M-88 36 l-2 17 M-88 36 l6 14', 'out')
ground(2, 74, 80)
},
() => {
for (const s of [-1, 1]) {
for (const [a, b, c] of [['32 10', '68 6', '92 36'], ['32 24', '62 38', '72 70'], ['22 36', '40 62', '34 88']]) {
const [x1, y1] = a.split(' ').map(Number), [x2, y2] = b.split(' ').map(Number), [x3, y3] = c.split(' ').map(Number)
const leg = `M${s * x1} ${y1 - 6} Q${s * x2} ${y2 - 10} ${s * (x2 + 6)} ${y2} L${s * x3} ${y3} L${s * (x2 - 4)} ${y2 + 8} Q${s * (x2 - 8)} ${y2 + 2} ${s * x1} ${y1 + 6} Z`
shape(leg, 2.2)
cut(1.4, `M${s * (x2 - 5)} ${y2 + 6} L${s * (x2 + 4)} ${y2 - 2}`)
}
shape(`M${s * 32} -2 L${s * 62} -12 L${s * 56} -40 L${s * 70} -42 L${s * 76} -10 C${s * 70} 0 ${s * 50} 6 ${s * 36} 10 Z`, 2.4)
const claw = `M${s * 58} -38 C${s * 34} -52 ${s * 34} -88 ${s * 62} -98 L${s * 56} -68 L${s * 68} -74 L${s * 76} -94 C${s * 100} -74 ${s * 88} -40 ${s * 58} -38 Z`
shape(claw, 2.8)
shade(claw, `M${s * 36} -40 Q${s * 66} -44 ${s * 96} -66`, 7, 0, -5.5, 1.4, 'swell')
cut(2.8, `M${s * 13} -12 L${s * 19} -36`, 'even')
shape(circle(s * 19, -40, 5), 2)
dot(s * 19, -40, 2)
}
const back = 'M-46 14 C-46 -14 -24 -22 0 -20 C24 -22 46 -14 46 14 C44 38 22 46 0 46 C-22 46 -44 38 -46 14 Z'
shape(back, 3.2)
shade(back, 'M-50 22 Q0 62 50 22', 5, 0, -5, 1.6, 'swell')
cut(1.8, 'M-34 -2 Q-24 -16 -12 -8 Q0 -18 12 -8 Q24 -16 34 -2 M-24 12 q10 -10 18 2 M6 14 q8 -12 18 -2 M-8 30 q8 6 16 0')
for (let i = 0; i < 34; i++) dot(-30 + i * 23 % 61, -8 + i * 13 % 34, 1.2)
},
() => {
const isle = 'M-88 46 C-72 18 -46 26 -28 8 C-6 -10 20 2 34 16 C58 14 74 26 90 46 C50 58 -46 60 -88 46 Z'
shape(isle, 3)
shade(isle, 'M-96 40 Q-30 2 10 8 Q50 20 100 36', 7, 2, 6, 1.4, 'swell')
palm(-22, 12, -56, -16)
palm(20, 14, -44, 24)
swell(-60, 72, 32)
swell(2, 80, 38)
swell(64, 72, 30)
},
() => {
for (const leg of ['M-42 18 L-40 58 C-34 62 -28 62 -22 58 L-22 22 Z', 'M28 24 L28 58 C34 62 40 62 46 58 L48 16 Z']) {
shape(leg, 2.6)
shade(leg, 'M-60 24 Q0 30 70 22', 9, 0, 4, 1.5, 'swell')
}
const body = 'M-72 6 C-80 -40 -42 -64 -6 -54 C12 -74 50 -76 68 -54 C84 -36 82 -12 78 6 C76 24 80 40 92 36 C96 32 90 26 96 22 C110 30 100 56 80 54 C58 50 56 28 54 10 L48 14 L52 58 C44 64 36 64 30 60 L30 32 C16 38 -2 36 -16 30 L-18 60 C-26 66 -36 66 -44 60 L-46 30 C-52 34 -54 40 -54 60 C-60 64 -68 64 -72 60 L-72 30 Z'
shape(body, 3)
shade(body, 'M-86 34 Q-66 8 -80 -30', 17, 6.6, 0, 1.4)
shade(body, 'M58 14 Q70 10 82 14', 7, 2, 6, 1.4, 'swell')
const ear = 'M4 -48 C32 -62 50 -40 42 -14 C38 8 18 16 8 -2 C-4 -16 -6 -34 4 -48 Z'
shape(ear, 3)
shade(ear, 'M-6 -20 Q14 -46 44 -46', 8, 1, 6, 1.4, 'swell')
cut(2, 'M56 -40 q6 -5 12 0 M74 0 C66 -8 64 -24 70 -36')
dot(62, -35, 2.6)
shape('M58 -2 C62 20 76 26 90 18 C78 34 58 26 50 6 Z', 2.2)
cut(3, 'M-72 2 C-86 10 -88 26 -86 40', 'even')
cut(1.8, 'M-86 40 l-6 12 M-86 40 l4 13', 'out')
for (const x of [-70, -44, 30]) cut(1.6, `M${x + 2} 60 q3 -6 7 0 q3 -6 8 0`)
ground(0, 74, 92)
},
]
return [...list, () => {
at(-52, -52, .5, horse)
at(52, -8, .5, horse)
at(-44, 56, .5, horse)
}, () => {
for (const [x, y, s] of [[-80, 8, 32], [-90, 72, 24], [-58, 66, 28]]) tree(x, y, s)
at(32, 10, .7, deer)
ground(-72, 80, 30)
}, () => {
at(2, -46, .52, () => rays(38))
for (const hill of ['M-110 62 C-70 18 -38 20 -4 52 C-28 56 -34 64 -38 70 C-62 74 -90 70 -110 62 Z', 'M-34 72 C4 14 46 8 108 66 C70 62 20 82 -34 72 Z']) {
shape(hill, 3)
shade(hill, 'M-118 62 C-82 26 -52 22 -20 44 M-34 66 C6 24 44 18 100 58', 9, 3, 6, 1.4, 'swell')
}
for (const [x, s] of [[-84, 9], [-70, 12], [62, 10], [78, 8]]) tree(x, 66, s)
ground(-48, 84, 50)
ground(48, 88, 46)
}]
}
