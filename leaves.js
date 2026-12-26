const wide = 256

export const paintLeaves = (gl) => {
const sheet = new OffscreenCanvas(wide * 4, wide * 4), pen = sheet.getContext('2d', { willReadFrequently: true })
let seed = 7
const roll = () => (seed = seed * 16807 % 2147483647) / 2147483647
const leaf = (x, y, long, thin, turn, light) => {
pen.fillStyle = `rgb(${light},${light},${light})`
pen.beginPath(); pen.moveTo(x - Math.cos(turn) * long, y - Math.sin(turn) * long)
for (const side of [1, -1]) pen.quadraticCurveTo(x - Math.sin(turn) * thin * side * 2, y + Math.cos(turn) * thin * side * 2, x + Math.cos(turn) * long * side, y + Math.sin(turn) * long * side)
pen.fill()
}
for (const variant of [0, 1, 2]) {
const left = variant % 2 * wide, top = Math.floor(variant / 2) * wide
const clumps = [0, 1, 2, 3, 4].map((i) => { const a = i * 1.5708 + variant * .7 + roll() * .6, far = i < 4 ? .2 + roll() * .07 : 0; return [left + wide * (.5 + Math.cos(a) * far), top + wide * (.5 + Math.sin(a) * far)] })
for (const [layer, count] of [[0, 34], [1, 26], [2, 14]]) for (const [cx, cy] of clumps) for (let i = 0; i < count; i++) {
const a = roll() * Math.PI * 2, far = Math.sqrt(roll()) * wide * (.19 - layer * .035), x = cx + Math.cos(a) * far - layer * 3, y = cy + Math.sin(a) * far - layer * 6
leaf(x, y, wide * (.052 + .022 * roll()), wide * (.024 + .01 * roll()), a + (roll() - .5) * 1.4, Math.round(104 + layer * 34 + 44 * roll()))
}
}
for (let i = 0; i < 230; i++) {
const down = roll(), side = (roll() - .5) * (.22 + .72 * down), x = wide * (1.5 + side), y = wide * (1.08 + .76 * down + .1 * Math.abs(side))
leaf(x, y, wide * (.05 + .025 * roll()), wide * .013, Math.PI / 2 - side * 2.2 + (roll() - .5) * .7, Math.round(115 + 70 * roll() + 60 * (1 - down)))
}
for (const [variant, locks, strands, sway, solid] of [[0, 18, 90, .2, .4], [1, 16, 60, .12, .62], [2, 10, 60, .14, .24], [3, 9, 40, .1, .26]]) {
const left = variant % 2 * wide, top = (2 + Math.floor(variant / 2)) * wide
const flow = (from, long, drift) => [[left + wide * from, top], [left + wide * (from + drift * .7), top + wide * long * .34], [left + wide * (.5 + (from - .5) * .85 - drift * .5), top + wide * long * .68], [left + wide * (.5 + (from - .5) * .75 + drift), top + wide * long]]
pen.fillStyle = 'rgb(132,132,132)'; pen.beginPath(); pen.moveTo(left + wide * .16, top); pen.lineTo(left + wide * .84, top); for (let k = 8; k >= 0; k--) pen.lineTo(left + wide * (.18 + .08 * k), top + wide * solid * (k % 2 ? 1.25 : .5 + .4 * roll())); pen.fill()
for (let i = 0; i < locks; i++) {
const from = .12 + .76 * (i + roll()) / locks, long = .55 + .43 * roll(), [a, b, c, d] = flow(from, long, (roll() - .3) * sway), half = wide * (.034 + .024 * roll()), light = Math.round(92 + 100 * roll())
pen.fillStyle = `rgb(${light},${light},${light})`
pen.beginPath(); pen.moveTo(a[0] - half, a[1]); pen.bezierCurveTo(b[0] - half, b[1], c[0] - half * .7, c[1], d[0], d[1]); pen.bezierCurveTo(c[0] + half * .7, c[1], b[0] + half, b[1], a[0] + half, a[1]); pen.fill()
}
for (let i = 0; i < strands; i++) {
const [a, b, c, d] = flow(.14 + .72 * roll(), .4 + .58 * roll(), (roll() - .3) * sway * 1.4), light = Math.round(70 + 180 * roll() * roll() + (i % 7 ? 0 : 35))
pen.strokeStyle = `rgb(${light},${light},${light})`; pen.lineWidth = 1.8 + 2.4 * roll()
pen.beginPath(); pen.moveTo(...a); pen.bezierCurveTo(...b, ...c, ...d); pen.stroke()
}
}
for (const [cell, tears, deep] of [[0, 8, .8], [1, 13, .94]]) {
const left = wide * (2 + cell), top = 0
const reach = (v) => wide * .97 * Math.min(1, .16 + v * 3.2) * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - .62) / .37) ** 2.2))
const at = (u, v) => [left + u, top + v * wide]
const grey = (value) => `rgb(${value},${value},${value})`
pen.save(); pen.beginPath(); pen.rect(left, top, wide, wide); pen.clip()
pen.beginPath(); pen.moveTo(...at(0, 0))
for (let i = 1; i <= 40; i++) pen.lineTo(...at(reach(i / 40) * (.95 + .05 * roll()), i / 40))
pen.lineTo(...at(0, 1)); pen.closePath(); pen.fillStyle = grey(162); pen.fill(); pen.clip()
for (let i = 0; i < 46; i++) { const v = i / 46; pen.strokeStyle = grey(Math.round(112 + 104 * roll())); pen.lineWidth = 2 + 3 * roll(); pen.beginPath(); pen.moveTo(...at(4, v - .04)); pen.quadraticCurveTo(...at(wide * .55, v + .02), ...at(wide, v + .15 + .03 * roll())); pen.stroke() }
for (let i = 0; i < 26; i++) { pen.fillStyle = `rgba(${roll() < .5 ? '90,90,90' : '222,222,222'},.22)`; pen.beginPath(); pen.ellipse(...at(wide * (.15 + .8 * roll()), roll()), 8 + 22 * roll(), 4 + 8 * roll(), .5, 0, Math.PI * 2); pen.fill() }
pen.strokeStyle = grey(112); pen.lineWidth = 9; pen.beginPath(); pen.moveTo(...at(reach(.04), .04)); for (let i = 2; i <= 40; i++) pen.lineTo(...at(reach(i / 40) - 3, i / 40)); pen.stroke()
pen.fillStyle = grey(228); pen.beginPath(); pen.moveTo(...at(0, 0)); pen.lineTo(...at(21, 0)); pen.lineTo(...at(3, 1)); pen.lineTo(...at(0, 1)); pen.fill()
pen.globalCompositeOperation = 'destination-out'
for (let i = 0; i < tears; i++) {
const v = .12 + .8 * (i + roll() * .8) / tears, inner = wide * (1 - deep * (.3 + .7 * roll())), gap = (.02 + .034 * roll()) * (1 + cell * .4)
pen.beginPath(); pen.moveTo(...at(Math.max(20, inner), v)); pen.lineTo(...at(wide + 8, v + .12 - gap)); pen.lineTo(...at(wide + 8, v + .12 + gap)); pen.fill()
}
pen.restore()
}
const image = pen.getImageData(0, 0, wide * 4, wide * 4), data = image.data
for (let i = 0; i < data.length; i += 4) if (data[i + 3] < 8) data[i] = data[i + 1] = data[i + 2] = 150
gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wide * 4, wide * 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data.buffer))
gl.generateMipmap(gl.TEXTURE_2D)
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
}
