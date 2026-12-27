import { aimAt } from './aim.js'
import { adopt, receive, request } from './link.js'
import { draw } from './hud.js'
import { game, narrow } from './page.js'
import { choose } from './play.js'
import { load } from './screens.js'

const shown = /^(forecast|attack|move|strike|rest)\b/

export const openCase = async (text) => {
const [first, ...lines] = decodeURIComponent(text).replaceAll('+', ' ').split(';').filter(Boolean)
await load('/new', { ...Object.fromEntries(first.split(' ').map((word) => word.split('='))), scene: true })
const begin = lines.findIndex((line) => shown.test(line)), acts = begin < 0 ? [] : lines.slice(begin)
let state = game.state
for (const line of begin < 0 ? lines : lines.slice(0, begin)) state = await send(state, line)
await adopt(await request('/game'))
const at = place(lines.some((line) => line.startsWith('arena')) ? '0,0' : acts.find((line) => line !== 'rest')?.split(' ').at(-1)) ?? place('last')
if (at >= 0) game.world.jump(at, narrow.matches ? 13 : 11)
for (const label of ['Choose research', 'Choose civic', 'Choose cards']) game.passed.add(`auto:${label}:${game.state.turn}`)
choose(null)
for (const line of acts) {
await pause(1500)
await show(line)
}
}

const send = (state, line) => request('/play', { say: /^(watch|step)\b/.test(line) ? line.split(' ') : ['scene', line], run: state.run, rev: state.rev })

const show = async (line) => {
const [word, from, to] = line.split(' ')
if (word === 'forecast') {
const unit = game.state.units.find((one) => one.owner === 0 && one.hex === place(from))
if (!unit) return
choose({ kind: 'unit', id: unit.id, type: unit.type, owner: 0 })
return aimAt(place(to))
}
receive(await send(game.state, line))
draw()
await game.motion
}

const place = (word = '') => {
if (word === 'last') return game.state.units.filter((unit) => unit.owner === 0).at(-1)?.hex
if (!word.includes(',')) return game.state.cities.find((city) => word && city.capital && city.owner === +word)?.hex
const [q, r] = word.split(',').map(Number), radius = game.state.radius
let hex = r + Math.min(radius, radius + q)
for (let column = -radius; column < q; column++) hex += 2 * radius + 1 - Math.abs(column)
return hex
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms))
