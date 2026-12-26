import { builtList, rises } from './district-list.js'
import { costOf } from './stores.js'
import { moodMark, moodSources } from './mood.js'
import { $, choosable, fill, fine, game, icon, inTurns, itemName, narrow, nationName, ownCities, turnsFor, yieldNames, yields, stat } from './page.js'
import { effect, factLine, growth, panelHead, tileName } from './panels.js'
import { queueList } from './queue.js'
import { routeLines } from './routes.js'
import { sourceTable } from './why.js'

const signed = (v) => v > 0 ? `+${v}` : `${v}`

export const cityPanel = (c) => {
if (c.owner !== 0) return otherCity(c)
$('side').style.setProperty('--era-pic', `url(bg-era-${Math.min(5, Math.max(0, ...game.state.techs.map((t) => game.rules.techs[t].era)))}.webp)`)
const { rows, toggle } = queueList(c), queuing = game.queuing === c.id
const queue = rows ? fill('queue', { full: queuing ? ' full' : '', rows }) : ''
const now = nowRow(c)
const buying = game.sel.kind === 'land' ? choosable(c).filter((hex) => game.tiles[hex]).map((hex) => fill('offered-tile', { act: 'buytile', hex, verb: 'Buy', name: tileName(game.tiles[hex]), yields: yields(game.tiles[hex].yields) })).join('') : ''
const top = `${buying ? fill('city-tiles', { text: `${game.state.tilePrice} gold each. Choose a tile.`, rows: buying }) : ''}${c.strikes.length ? fill('order-line', { text: `City can strike: ${fine.matches ? 'right-click' : 'tap'} a red tile.` }) : ''}${game.why ? sourceTable(c) : ''}${game.moodOpen ? moodSources(c) : ''}${queuing ? queue : ''}`
const trade = routeLines(c)
return fill('city-panel', {
grip: narrow.matches ? fill('grip', { label: game.full ? 'Show less' : 'Show more' }) : '',
head: head(c),
make: now ? fill('city-make', { now, queue: queuing ? '' : queue }) : '',
top, list: trade.send + buildList(c, toggle) + trade.running,
built: about(c) + builtList(c),
foot: fill('foot', { buttons: ['Balanced', ...yieldNames].map((name, i) => fill('focus', { i: i - 1, b: i, chosen: String(i === c.focus), name, face: i ? icon(name) : name })).join('') + fill('citizens', { chosen: String(game.manage === c.id) }) }),
})
}

const otherCity = (c) => {
const facts = [['Citizens', c.people], [stat('strength', 'Defence'), c.power], ['Health', `${c.health}\u2009/\u2009${game.rules.tuning.cityHealth}`]]
if (c.wallMax) facts.push([c.urban ? 'Urban Defences' : 'Walls', `${c.wall}\u2009/\u2009${c.wallMax}`])
const nation = game.state.nations[c.owner]
return fill('city-other', { head: panelHead(c.owner, 'city', c.name), nation: nationName(c.owner), facts: factLine(facts) + (nation?.alive && !game.pair && !game.state.ending ? fill('deal-open', { nation: c.owner, label: nation.war ? nation.offered ? 'Accept peace' : 'Offer peace' : 'Make a deal' }) : '') })
}

const head = (c) => {
const ended = !!game.state.ending
const hurt = [c.health < game.rules.tuning.cityHealth && `Health ${c.health}/${game.rules.tuning.cityHealth}`, c.wallMax && `${c.urban ? 'Defences' : 'Walls'} ${c.wall}/${c.wallMax}`].filter(Boolean)
const short = c.surplus > 0 && !c.held ? `Grows in ${inTurns(turnsFor(c.need - c.food, c.surplus))}` : c.surplus < 0 ? 'Starving' : c.held ? 'Occupied' : c.people >= c.housing ? 'Full: needs housing' : 'No spare food'
const words = [...ended ? [] : [fill(c.surplus < 0 || c.people >= c.housing ? 'city-bad' : 'city-word', { text: short })], ...hurt.map((text) => fill('city-word', { text }))]
const affordable = c.buyable.length, on = game.sel.kind === 'land'
const reach = c.nextTile > 0 ? `The border takes new land in ${inTurns(c.nextTile)}.` : ''
return fill('city-head', {
pop: fill('city-pop', { people: c.people, housing: c.housing, share: Math.max(0, Math.min(1, c.food / c.need)), tip: `${ended ? '' : `${growth(c)}\n`}Food ${c.food} / ${c.need}, ${signed(c.surplus)} a turn · room for ${c.housing}${c.grid?.[1] ? ` · power ${c.grid[0]} of ${c.grid[1]}` : ''}` }),
crown: c.capital ? fill('city-crown') : '',
name: ended ? c.name : fill(game.renaming === `c${c.id}` ? 'rename-field' : 'rename-name', { key: `c${c.id}`, name: c.name }),
defence: fill('city-defence', { power: c.power }),
steps: ownCities().length > 1 ? fill('city-steps') : '',
line: (!ended && c.offer.length ? fill('city-offer') : '') + (ended ? '' : moodMark(c, 'button', game.moodOpen)) + words.join(''),
land: ended ? '' : fill('city-land', { tip: [affordable ? `${affordable} ${affordable === 1 ? 'tile' : 'tiles'} to buy for ${game.state.tilePrice} gold.` : c.tileRefusal, reach].filter(Boolean).join(' '), price: game.state.tilePrice, coin: icon(yieldNames[2]), why: affordable ? '' : c.tileRefusal, off: String(!affordable), share: c.tileFill, count: affordable, on: String(on) }),
numbers: fill('yields-why', { list: yields(c.yield, true), open: String(!!game.why) }),
})
}

const nowRow = (c) => {
if (c.item < 0) return ''
const building = c.item >= game.rules.firstBuilding ? game.rules.buildings[c.item - game.rules.firstBuilding] : null
const project = !!building?.convert
const time = project ? 'Repeats' : c.stock < c.cost ? `${inTurns(turnsFor(c.cost - c.stock, c.rate ?? c.yield[1]))} · ${c.stock} / ${c.cost}` : c.people < 2 && game.rules.units[c.item]?.name === 'Settler' ? 'waits for a second citizen' : 'waits for room'
const why = c.buy ? `Buy now${building ? '' : ', moves next turn'}` : c.price > game.state.gold ? `Needs ${c.price - game.state.gold} more gold` : c.buyRefusal || 'Not possible this turn'
return fill('now', { item: c.item, name: itemName(c.item), time, share: project ? 1 : Math.max(0, Math.min(1, c.stock / c.cost)),
buy: project || building?.wonder || building?.district || c.stock >= c.cost ? '' : fill(c.buy ? 'buy' : 'buy-off', { price: c.price, why, coin: icon(yieldNames[2]) }) })
}

const about = (c) => {
const seated = game.state.council?.seats.findIndex((x) => x.city === c.id) ?? -1
const list = `${c.creed >= 0 ? fill('small', { text: `Follows ${game.rules.faith.names[game.state.faith.creeds[c.creed].name]}.` }) : ''}${seated < 0 ? '' : fill('small', { text: `${game.rules.governors[seated].name}, ${game.rules.governors[seated].title}: ${game.state.council.seats[seated].left ? `arrives in ${inTurns(game.state.council.seats[seated].left)}` : 'in office'}` })}`
return list ? fill('city-about', { list }) : ''
}

const gives = (i) => {
const gain = (key, name, value) => fill('gain', { key, name, value })
if (i < game.rules.firstBuilding) {
const u = game.rules.units[i]
const cost = costOf(u)
return u.strength ? gain('strength', 'Strength', u.strength) + (u.ranged ? gain('ranged', 'Ranged', u.ranged) : '') + (cost ? `<span>${cost}</span>` : gain('moves', 'Moves', u.move)) : effect(i)
}
const b = game.rules.buildings[i - game.rules.firstBuilding]
const list = (b.yield ?? []).map((v, k) => v ? gain(yieldNames[k], yieldNames[k], `+${v}`) : '').join('') + (b.housing ? `<span>+${b.housing} housing</span>` : '') + (b.defence ? gain('strength', 'City defence', `+${b.defence}`) : '')
return list || effect(i)
}

const buildList = (c, toggle) => {
const settler = game.rules.units.findIndex((u) => u.name === 'Settler')
const shop = new Map(c.shop?.map(([i, ...deal]) => [i, deal]))
const row = (i, turns, off) => {
const site = off ? null : rises(c, i)
const sub = off ? turns : site ? site.words : gives(i)
const button = fill('produce', { item: i, chosen: String(i === c.item), queued: c.queue.indexOf(i) + 1 || '', advised: String(i === game.state.advice?.works[c.id]?.[0]), name: itemName(i), gives: sub, turns: off ? '' : turns, tip: `${site ? `${site.tip}. ` : ''}${off ? `${turns}. ` : ''}${effect(i)}`, off: off ? 'disabled' : '' })
const [price, refusal] = shop.get(i) ?? []
return fill('item', { rises: site ? ' rises' : '', state: off ? ' locked' : i === c.item ? ' chosen' : '', hex: site?.hex ?? '', row: button, other: site?.choice ? fill('other-tile', { item: i, name: itemName(i) }) : '', price: price === undefined ? '' : fill(refusal ? 'price-off' : 'price', { item: i, price, why: refusal || 'Buy now', coin: icon(yieldNames[2]) }) })
}
const groups = [['Units', (i) => i < game.rules.firstBuilding], ['Buildings', (i) => i >= game.rules.firstBuilding && !game.rules.buildings[i - game.rules.firstBuilding].wonder && !game.rules.buildings[i - game.rules.firstBuilding].convert], ['Wonders', (i) => i >= game.rules.firstBuilding && game.rules.buildings[i - game.rules.firstBuilding].wonder], ['Projects', (i) => i >= game.rules.firstBuilding && !!game.rules.buildings[i - game.rules.firstBuilding].convert]]
const best = game.state.advice?.works[c.id]?.[0], place = (i) => ((b) => 2 * game.rules.buildings.findIndex((x) => x.name === (b.in ?? (b.district && b.name))) + !!b.in)(game.rules.buildings[i - game.rules.firstBuilding])
const work = ([i, cost, have, speed]) => row(i, game.rules.buildings[i - game.rules.firstBuilding]?.convert ? 'Repeats' : inTurns(turnsFor(cost - have, speed)))
let first = true
return groups.map(([title, fits]) => {
const held = (c.locks ?? []).flatMap(([i, why]) => i >= 0 ? [[i, why]] : game.queuing === c.id ? [[-i, why]] : [])
const rows = [...c.options.filter(([i]) => fits(i) && !held.some(([h]) => h === i)).map((o) => [o[0], work(o)]), ...[...c.wants ?? [], ...held].filter(([i]) => fits(i)).map(([i, why]) => [i, row(i, why, true)])]
.sort(([a], [b]) => title === 'Buildings' ? !!c.plots?.[b] - !!c.plots?.[a] || place(a) - place(b) : (b === best) - (a === best)).map(([, html]) => html)
if (title === 'Units' && c.people < 2) rows.push(row(settler, 'needs 2 citizens', true))
if (!rows.length) return ''
const lead = first
first = false
const bought = title === 'Units' && c.shop?.some(([, , why]) => why.startsWith('Only one')) ? fill('small', { text: 'One soldier bought this turn' }) : ''
return fill('group', { title, count: rows.length, label: lead && c.item < 0 ? 'Choose production' : title, note: bought + (lead ? toggle : ''), open: String(!game.folded.has(title)), rows: game.folded.has(title) ? '' : rows.join('') })
}).join('')
}
