import { draw } from './hud.js'
import { adopt, receive, request } from './link.js'
import { $, css, fill, fixedColours, game, narrow, paint } from './page.js'
import { drawNews } from './panels.js'
import { gap } from './play.js'
import { openEnd } from './screens.js'
import { endReplay, replay } from './sim-follow.js'

export const simulate = async (body) => {
const sim = game.sim
if (!sim) return
if (sim.busy) {
if (body.do !== 'step') {
sim.pending = body
sim.cut = true
}
return
}
if (body.do === 'start') body.on = sim.full
sim.busy = true
sim.cut = false
clearTimeout(sim.timer)
try {
const state = await request('/sim', body)
if (game.sim !== sim) return
if (body.do === 'step') {
const before = game.state
const played = sim.follow && await replay(state, sim)
if (game.sim !== sim) return
game.news = []
receive(state)
draw()
if (!played && sim.follow) follow(before)
if (!sim.follow) endReplay()
} else {
const view = sim.begun && game.world.view(), stay = body.do !== 'start' && (body.do === 'reveal' || !sim.follow)
sim.begun = true
await adopt(state)
const home = game.state.cities.find((c) => c.owner === 0) ?? game.state.units.find((u) => u.owner === 0)
if (view) game.world.restore(view)
if (home && !(view && stay)) game.world.jump(home.hex, view ? view.away : narrow.matches ? 13 : 11)
}
if (game.sim !== sim) return
drawSim()
if (state.ending) {
openEnd()
sim.timer = setTimeout(pulse, 8000)
} else sim.timer = setTimeout(pulse, (sim.follow ? { slow: 800, normal: 300, fast: 100 } : { slow: 2500, normal: 1200, fast: 600 })[sim.pace])
} catch (error) {
if (game.sim !== sim) return
game.error = error.message
drawNews()
sim.timer = setTimeout(() => simulate({ do: 'start' }), 5000)
} finally {
sim.busy = false
if (game.sim === sim && sim.pending) {
const pending = sim.pending
sim.pending = null
sim.cut = false
simulate(pending)
}
}
}

export const toggleFollow = () => {
const sim = game.sim
sim.follow = !sim.follow
drawSim()
if (!sim.follow) {
sim.cut = true
if (document.body.matches('.sim-order, .sim-choice')) game.sel = null
endReplay()
return draw()
}
game.world.release()
const hex = game.state.watch.orders.findLast((o) => o.hex >= 0)?.hex ?? (game.state.cities.find((c) => c.owner === 0) ?? game.state.units.find((u) => u.owner === 0))?.hex
if (hex !== undefined) game.world.focus(hex)
if (!sim.busy) pulse()
}

export const toggleFull = () => {
game.sim.full = !game.sim.full
drawSim()
simulate({ do: 'reveal', on: game.sim.full })
}

export const pulse = () => {
if (!game.sim || game.sim.paused) return
clearTimeout(game.sim.timer)
if (game.state.ending) simulate({ do: 'start' })
else if (document.hidden || document.querySelector('dialog[open], #menu:popover-open')) game.sim.timer = setTimeout(pulse, 500)
else simulate({ do: 'step' })
}

export const pauseSim = () => {
const sim = game.sim
sim.paused = !sim.paused
clearTimeout(sim.timer)
drawSim()
if (sim.paused) return
game.world.release()
pulse()
}

export const drawSim = () => {
const { view, nations } = game.state.watch, paused = !!game.sim?.paused
paint($('sim-nations'), nations.map(([type, alive], i) => fill(alive ? 'sim-nation' : 'sim-gone', { i, on: i === view, nation: fill('nation', { colour: css(game.colours[i] ?? fixedColours[game.rules.nations[type].name]) }), name: game.rules.nations[type].name })).join(''))
for (const button of $('sim-pace').children) button.setAttribute('aria-pressed', button.dataset.b === game.sim?.pace)
for (const [act, on] of [['simfollow', game.sim?.follow], ['simfull', game.sim?.full]]) document.querySelector(`#simbar [data-act="${act}"]`).setAttribute('aria-checked', !!on)
const hold = $('sim-hold')
hold.setAttribute('aria-pressed', !!paused)
hold.setAttribute('aria-label', paused ? 'Play' : 'Pause')
hold.title = paused ? 'Play. Key: Space' : 'Pause. Key: Space'
hold.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause')
$('simbar').hidden = false
document.body.style.setProperty('--simbar-h', `${$('simbar').offsetHeight + 8}px`)
}

export const stopSim = () => {
if (!game.sim) return false
clearTimeout(game.sim.timer)
game.sim = null
endReplay()
$('simbar').hidden = true
document.body.classList.remove('sim')
return true
}

const follow = (before) => {
if (game.world.steered()) return
const hex = happened(before, game.state)
if (hex === undefined) return
const spare = game.sim.pace === 'slow' ? .2 : 0, [x, y] = game.world.place(hex)
if (x > innerWidth * spare && x < innerWidth * (1 - spare) && y > innerHeight * spare && y < innerHeight * (1 - spare) - $('simbar').offsetHeight) return
game.world.focus(hex)
}

const happened = (before, state) => {
const held = (cities, hex) => cities.some((c) => c.owner === 0 && c.hex === hex)
const town = state.cities.find((c) => c.owner === 0 && !held(before.cities, c.hex)) ?? before.cities.find((c) => c.owner === 0 && !held(state.cities, c.hex))
if (town) return town.hex
const fight = state.acts?.find((a) => a.k === 'hit' && (a.by === 0 || a.foe === 0))
if (fight) return fight.at
const wonder = state.cities.find((c) => c.owner === 0 && c.built?.some((b) => game.rules.buildings[b].wonder && before.cities.find((o) => o.hex === c.hex)?.built?.includes(b) === false))
if (wonder) return wonder.hex
return state.units.filter((u) => u.owner === 0).map((u) => [u.hex, before.units.find((o) => o.owner === 0 && o.id === u.id)?.hex, game.rules.units[u.type].name === 'Settler'])
.filter(([hex, was]) => was !== undefined && was !== hex)
.map(([hex, was, settler]) => [settler ? Infinity : gap(was, hex), hex])
.sort(([a], [b]) => b - a)[0]?.[1]
}
