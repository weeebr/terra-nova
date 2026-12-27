import { draw } from './hud.js'
import { perform, tileOf, voice } from './link.js'
import { $, game, itemName, narrow, nationName, verbs } from './page.js'
import { gap } from './play.js'

const headings = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']
const budget = [4000, 8000, 9500]

export const replay = async (state, sim) => {
const orders = state.watch.orders
if (!orders?.length || !state.nations[0].alive) return false
const steps = plan(state, orders), fixed = steps.reduce((sum, s) => sum + (s.panel ? s.ms : 0), 0), loose = steps.reduce((sum, s) => sum + (s.panel ? 0 : s.ms), 0)
const fit = loose ? Math.max(.35, Math.min(1.8, (Math.max(budget[0], Math.min(budget[1], fixed + loose)) - fixed) / loose)) : 1
const alive = () => game.sim === sim && !sim.cut && sim.follow
const wait = async (ms) => {
for (let left = ms; alive();) {
const held = sim.paused || document.hidden || !!document.querySelector('dialog[open], #menu:popover-open')
if (!held && left <= 0) return
await new Promise((done) => setTimeout(done, 40))
if (!held) left -= 40
}
}
const played = new Set(), shown = game.state
let spent = 0
for (const step of steps) {
await wait(0)
if (!alive()) break
const factor = { slow: 1.6, normal: 1, fast: .5 }[sim.pace], scale = fit * factor
const began = performance.now(), rushed = spent > (budget[2] - 1500) * factor, ms = rushed ? 0 : step.panel ? step.ms * factor : step.ms * scale
if (!rushed) await aim(step, wait)
if (!alive()) break
$('simline').textContent = words(step, state, shown)
$('simline').hidden = false
for (const i of step.indices) played.add(i)
const gone = apply(step, state, shown)
draw()
$('side').querySelector('.picked')?.classList.remove('picked')
if (step.lit) light(step.lit)
const moving = perform(shown, step.acts, voice(step.acts), scale < .8 && !step.acts.some((act) => act.k === 'hit'))
if (!rushed && step.acts.length) await Promise.race([moving, wait(3000)])
await wait(ms - (performance.now() - began))
shown.units = shown.units.filter((u) => !gone.has(u.id))
spent += performance.now() - began
}
game.world.finish()
game.sel = null
document.body.classList.remove('sim-order', 'sim-choice')
state.acts = state.acts.filter((_, i) => !played.has(i))
return true
}

export const endReplay = () => {
$('simline').hidden = true
document.body.classList.remove('sim-order', 'sim-choice')
}

const plan = (state, orders) => {
const steps = [], cities = new Set()
let panels = 0
for (const order of orders) {
const { v, a, b } = order, indices = [], acts = []
for (let i = order.from; i < order.to; i++) {
indices.push(i)
acts.push(state.acts[i])
}
if (v === verbs.move && !acts.some((act) => act.k === 'move' && act.id === a)) continue
const step = { order, acts, indices, ms: 600 }
const town = [verbs.produce, verbs.queue, verbs.buy, verbs.purchase].includes(v), study = [verbs.research, verbs.goal, verbs.civic].includes(v)
if (town && cities.has(a) && (v === verbs.queue || v === verbs.produce)) continue
if (town) cities.add(a)
if ((town || study) && panels < 4) {
panels++
step.panel = town ? { kind: 'city', id: a } : { kind: v === verbs.civic ? 'civics' : 'research' }
step.lit = v === verbs.civic ? `[data-act="civic"][data-b="${a}"]` : study ? `[data-act="study"][data-b="${a}"]` : `[data-act="produce"][data-b="${b}"]`
step.ms = 1200
} else if (town || study) step.ms = 300
else if (acts.some((act) => act.k === 'hit')) step.ms = 1500
else if (v === verbs.found) step.ms = 1200
else if (v === verbs.move) step.ms = 700
const last = steps.at(-1)
if (last && v === verbs.move && last.order.v === v && last.order.a === a) {
last.indices.push(...indices)
const walk = last.acts.find((act) => act.k === 'move' && act.id === a), more = acts.find((act) => act.k === 'move' && act.id === a)
last.acts = last.acts.map((act) => act === walk ? { ...walk, path: [...walk.path, ...more.path.slice(1)] } : act)
continue
}
steps.push(step)
}
return steps
}

const spot = ({ order, acts }) => {
const walk = acts.find((act) => act.k === 'move' && act.id === order.a), hit = acts.find((act) => act.k === 'hit')
if (walk && order.v === verbs.move) return [walk.path[0], walk.path.at(-1)]
if (hit) return [hit.from >= 0 ? hit.from : hit.at, hit.at]
return order.hex >= 0 ? [order.hex] : []
}

const aim = async (step, wait) => {
const hexes = spot(step)
if (hexes.length && centre(hexes.at(-1), step.panel)) await wait(450)
}

export const centre = (hex, panel) => {
if (game.world.steered()) return false
const left = panel && !narrow.matches ? $('side').getBoundingClientRect().right : 0, low = panel && narrow.matches ? innerHeight * .55 : innerHeight - $('simbar').offsetHeight
const [x, y, depth] = game.world.place(hex), across = x - (innerWidth + left) / 2, down = y - low / 2
if (depth > 0 && Math.abs(across) < (innerWidth - left) * .15 && Math.abs(down) < low * .15) return false
game.world.focus(hex, undefined, left / 2, (low - innerHeight) / 2)
return true
}

const apply = ({ order, acts, panel }, after, shown) => {
const { v, a, b, hex } = order, gone = new Set()
const unit = (id) => {
const found = shown.units.find((u) => u.id === id)
if (found) return found
const born = after.units.find((u) => u.id === id)
if (born) shown.units.push({ ...born })
return shown.units.at(-1)?.id === id ? shown.units.at(-1) : null
}
const near = new Set(spot({ order, acts }))
for (const act of acts) {
if (act.k === 'move') {
const u = unit(act.id)
if (u) u.hex = act.path.at(-1)
near.add(act.path.at(-1))
}
if (act.k === 'hit') {
for (const id of [act.id, act.target]) {
const u = id >= 0 && unit(id), now = after.units.find((o) => o.id === id)
if (u && now) Object.assign(u, { health: now.health, hex: now.hex })
}
if (act.dead === 1) gone.add(act.target)
if (act.dead === 2) gone.add(act.id)
}
}
if (v === verbs.found) {
shown.units = shown.units.filter((u) => u.id !== a)
const town = after.cities.find((c) => c.hex === hex)
if (town && !shown.cities.some((c) => c.hex === hex)) shown.cities.push({ ...town })
}
if (v === verbs.disband) gone.add(a)
if (v === verbs.upgrade) {
const u = unit(a)
if (u) u.type = b
}
const city = [verbs.produce, verbs.queue, verbs.buy, verbs.purchase].includes(v) && shown.cities.find((c) => c.id === a)
if (city && v === verbs.produce) {
const [, cost, stock] = city.options?.find(([i]) => i === b) ?? []
Object.assign(city, { item: b, cost: cost ?? city.cost, stock: stock ?? city.stock, price: 0, buy: false })
}
if (city && v === verbs.queue) city.queue = [...city.queue, b]
if (v === verbs.research) shown.research = a
if (v === verbs.civic && shown.civics) shown.civics = { ...shown.civics, current: a }
const changed = after.tiles.filter(([at]) => [...near].some((from) => gap(at, from) < 4)).map((row) => tileOf(after, row))
for (const t of changed) game.tiles[t.hex] = t
if (v === verbs.found) game.mapRev = (game.mapRev ?? 0) + 1
const walker = !panel && shown.units.find((u) => u.id === a && u.hex !== undefined && [verbs.move, verbs.attack, verbs.improve, verbs.fortify, verbs.pillage, verbs.clear, verbs.harvest, verbs.plant, verbs.pave, verbs.labour, verbs.upgrade, verbs.train, verbs.patrol, verbs.paradrop, verbs.airlift].includes(v))
game.sel = panel ? { ...panel } : walker ? { kind: 'unit', id: a, type: walker.type, owner: 0 } : null
document.body.classList.toggle('sim-order', !!walker)
document.body.classList.toggle('sim-choice', !!panel)
game.world.update({ changed, units: shown.units, cities: shown.cities, roads: after.roads, rails: after.rails, tunnels: after.tunnels, burnt: after.burnt, fallout: after.fallout, nations: after.nations, wonders: after.wonders, cityStates: after.cityStates })
return gone
}

const light = (selector) => {
const row = $('side').querySelector(selector)
if (!row) return
row.classList.add('picked')
row.scrollIntoView({ block: 'center' })
}

const words = ({ order, acts }, after, shown) => {
const { v, a, b, hex } = order, rules = game.rules, me = nationName(0)
const owned = (name) => `${name}${name.endsWith('s') ? "'" : "'s"}`
const unitName = () => rules.units[(shown.units.find((u) => u.id === a) ?? after.units.find((u) => u.id === a))?.type ?? acts.find((act) => act.id === a)?.type]?.name ?? 'unit'
const some = (name) => `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`
const town = (id) => (after.cities.find((c) => c.id === id) ?? shown.cities.find((c) => c.id === id))?.name ?? 'a city'
const nearby = () => shown.cities.filter((c) => c.owner === 0).sort((x, y) => gap(x.hex, hex) - gap(y.hex, hex))[0]?.name
const beside = (text) => nearby() ? `${text} near ${nearby()}` : text
const other = () => after.cityStates?.find((s) => s.i === a)?.name ?? 'a city-state'
const move = () => {
const path = acts.find((act) => act.k === 'move' && act.id === a).path, place = (at) => [game.world?.X[at] ?? 0, game.world?.Z[at] ?? 0]
const [x, z] = place(path[0]), [toX, toZ] = place(path.at(-1))
const way = headings[(Math.round(Math.atan2(toZ - z, toX - x) / (Math.PI / 4)) + 8) % 8]
const name = unitName()
return name === 'Scout' ? `${me} scouts to the ${way}` : `${me} ${name === 'Settler' || name === 'Builder' ? 'sends' : 'moves'} ${some(name)} ${way}`
}
const attack = () => {
const hit = acts.find((act) => act.k === 'hit')
if (!hit) return `${me} attacks with ${some(unitName())}`
const foe = hit.foeType >= 0 ? `${owned(nationName(hit.foe))} ${rules.units[hit.foeType].name}` : shown.cities.find((c) => c.hex === hit.at)?.name ?? 'a city'
return `${owned(me)} ${unitName()} attacks ${foe}`
}
const builds = () => `${me} ${b < rules.firstBuilding ? `trains ${some(itemName(b))}` : `builds ${rules.buildings[b - rules.firstBuilding].wonder || rules.buildings[b - rules.firstBuilding].convert ? '' : 'a '}${itemName(b)}`} in ${town(a)}`
const told = {
[verbs.move]: move,
[verbs.attack]: attack,
[verbs.found]: () => `${me} founds ${after.cities.find((c) => c.hex === hex)?.name ?? 'a city'}`,
[verbs.improve]: () => beside(`${me} builds ${some(rules.improvements[b].name)}`),
[verbs.produce]: builds,
[verbs.queue]: () => `${me} plans ${itemName(b)} next in ${town(a)}`,
[verbs.buy]: () => `${me} buys ${some(itemName(b))} in ${town(a)}`,
[verbs.purchase]: () => `${me} buys ${some(itemName(b))} in ${town(a)}`,
[verbs.buytile]: () => `${me} buys land for ${town(a)}`,
[verbs.strike]: () => `${town(a)} fires on the enemy`,
[verbs.research]: () => `${me} studies ${rules.techs[a].name}`,
[verbs.goal]: () => `${me} aims for ${rules.techs[a].name}`,
[verbs.civic]: () => `${me} turns to ${rules.civics[a].name}`,
[verbs.government]: () => `${me} adopts ${rules.governments[a].name}`,
[verbs.card]: () => `${me} takes up the card ${rules.cards[b].name}`,
[verbs.envoy]: () => `${me} sends an envoy to ${other()}`,
[verbs.levy]: () => `${me} calls up the army of ${other()}`,
[verbs.route]: () => `${me} opens a trade route from ${town(a)} to ${town(b)}`,
[verbs.war]: () => `${me} declares war on ${nationName(a)}`,
[verbs.peace]: () => `${me} offers ${nationName(a)} peace`,
[verbs.denounce]: () => `${me} denounces ${nationName(a)}`,
[verbs.upgrade]: () => beside(`${me} upgrades a unit to ${some(rules.units[b].name)}`),
[verbs.train]: () => `${me} promotes ${some(unitName())}`,
[verbs.pillage]: () => beside(`${me} pillages`),
[verbs.clear]: () => beside(`${me} clears land`),
[verbs.harvest]: () => beside(`${me} harvests`),
[verbs.plant]: () => beside(`${me} plants a forest`),
[verbs.pave]: () => beside(`${me} lays a road`),
[verbs.labour]: () => beside(`${owned(me)} ${unitName()} speeds up work`),
[verbs.dedicate]: () => `${me} makes a dedication for the new age`,
[verbs.recruit]: () => `${me} recruits a great person`,
[verbs.patron]: () => `${me} pays for a great person`,
[verbs.appoint]: () => `${me} appoints a governor`,
[verbs.pantheon]: () => `${me} chooses a pantheon`,
[verbs.religion]: () => `${me} founds a religion`,
[verbs.spy]: () => `${me} sends a spy on a mission`,
[verbs.nuke]: () => `${me} drops a nuclear bomb`,
[verbs.fusion]: () => `${me} drops a thermonuclear bomb`,
[verbs.use]: () => beside(`${owned(me)} great person acts`),
[verbs.patrol]: () => beside(`${me} sends an aircraft on patrol`),
[verbs.paradrop]: () => beside(`${me} drops paratroops`),
[verbs.airlift]: () => beside(`${me} airlifts ${some(unitName())}`),
}
return told[v]?.() ?? `${me} gives an order`
}
