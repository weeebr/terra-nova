import { rulePages } from './pedia-rules.js'
import { slotsOf } from './promote.js'
import { sayings } from './sayings.js'
import standIns from './pictures.js'
import { $, eras, fill, game, nationName, paint, stat, yieldNames } from './page.js'
import { effect } from './panels.js'
import { perks, role } from './tips.js'
import { culture } from './tree.js'
import { buildingShapes, worshipShapes, wonderShapes } from './world-tables.js'

const sections = {
Units: ['i-melee', 'Units'], Districts: ['i-district', 'Districts'], Buildings: ['i-building', 'Buildings'], Wonders: ['i-great', 'Wonders'],
Resources: ['i-o-harvest', 'Resources'], Land: ['i-o-improve', 'Land'], Technologies: ['i-science', 'Technologies'], Civics: ['i-culture', 'Civics'],
'Government and cards': ['i-government', 'Governments', 'Cards'], 'Nations and city-states': ['i-nations', 'Nations', 'City-states'],
'Ages and worlds': ['i-age-golden', 'Ages', 'Great deeds', 'Worlds'], Rules: ['i-help', 'Rules'],
}

const sectionOf = (id) => Object.keys(sections).find((name) => sections[name].includes(id.split(':')[0]))

const trail = [], warmed = []

let history = {}, made = {}, seenAt = 0

export const warmPedia = () => warmed.push(...game.rules.units.slice(0, 16).map((u) => {
const file = `unit-${u.name.toLowerCase().replace(/ /g, '-')}`
const picture = Object.assign(new Image(), { src: `${standIns[file] ?? file}.webp` })
picture.decode().catch(() => {})
return picture
}))

export const openPedia = (at) => {
trail.length = 0
seenAt = 0
$('pedia-find').value = ''
delete $('pedia').dataset.entry
if (at) Object.assign($('pedia').dataset, { kind: sectionOf(at), entry: at })
$('pedia').showModal()
if (matchMedia('(pointer: coarse)').matches) document.activeElement.blur()
requestAnimationFrame(() => setTimeout(() => {
drawPedia()
if (matchMedia('(pointer: coarse)').matches) $('pedia-kinds').firstElementChild.focus({ focusVisible: false })
if (!history.Units) import('./history.js').then((module) => {
history = module.default
drawPedia()
})
}))
}

export const followPedia = (id) => {
trail.push($('pedia').dataset.entry)
pickPedia(id)
}

export const backPedia = () => trail.length ? pickPedia(trail.pop()) : closePedia()

export const closePedia = () => {
const left = $('pedia').dataset.entry
trail.length = 0
delete $('pedia').dataset.entry
drawPedia()
$('pedia-list').scrollTop = seenAt
$('pedia-list').querySelector(`[data-b="${left}"]`)?.focus({ preventScroll: true, focusVisible: false })
}

export const stepPedia = (by) => {
const ids = [...$('pedia-list').querySelectorAll('.pedia-card')].map((card) => card.dataset.b), at = ids.indexOf($('pedia').dataset.entry)
if (at < 0) return
trail.length = 0
pickPedia(ids[(at + by + ids.length) % ids.length])
}

export const pickPedia = (id) => {
if (!$('pedia').dataset.entry) seenAt = $('pedia-list').scrollTop
Object.assign($('pedia').dataset, { entry: id, ...!$('pedia-find').value && { kind: sectionOf(id) } })
drawPedia()
$('pedia-page').scrollTop = 0
}

export const pickKind = (kind) => {
trail.length = 0
$('pedia').dataset.kind = kind
delete $('pedia').dataset.entry
$('pedia-find').value = ''
drawPedia()
$('pedia-list').scrollTop = 0
}

export const drawPedia = () => {
const all = entries(), want = $('pedia-find').value.trim().toLowerCase()
const byName = new Map(all.toReversed().map((e) => [e.name, e]))
const dialog = $('pedia'), kind = dialog.dataset.kind ?? 'Units'
const listed = want ? all.filter((e) => e.name.toLowerCase().includes(want)) : sections[kind].slice(1).flatMap((one) => all.filter((e) => e.kind === one))
const shown = all.find((e) => e.id === dialog.dataset.entry)
const heads = new Set(listed.map((e) => e.group ?? e.kind)).size > 1
paint($('pedia-title'), want && !shown ? 'Search' : kind)
$('pedia-back').hidden = !shown
paint($('pedia-kinds'), Object.entries(sections).map(([name, [sign]]) => fill('pedia-kind', { name, sign, pressed: String(!want && name === kind) })).join(''))
$('pedia-kinds').querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
paint($('pedia-list'), listed.map((e, i) => {
const group = e.group ?? e.kind, src = e.art || photo(e.photos?.[0], '-small'), other = e.art && photo(e.photos?.[0], '-small')
const picture = src ? fill('pedia-picture', { part: e.kind === 'Resources' ? 'pedia-badge' : e.kind === 'Nations' ? 'pedia-face' : '', src, other }) : ''
return (heads && group !== (listed[i - 1]?.group ?? listed[i - 1]?.kind) ? fill('pedia-head', { name: group }) : '') + fill('pedia-card', { id: e.id, name: e.name, state: e.state ?? '', picture })
}).join('') || fill('small', { text: 'Nothing by that name.' }))
const facts = shown?.facts.filter(([, value]) => value || value === 0).map(([label, value]) => fill('pedia-fact', { label, value })).join('')
const links = shown?.links.map(([label, names]) => {
const found = [...new Set(names)].flatMap((name) => byName.has(name) ? [fill('pedia-link', { id: byName.get(name).id, name })] : [])
return found.length ? fill('pedia-links', { label, links: found.join('') }) : ''
}).join('')
paint($('pedia-page'), shown ? fill('pedia-entry', {
main: shown.art && fill('pedia-picture', { part: shown.kind === 'Resources' ? 'pedia-main pedia-badge' : 'pedia-main', src: shown.art }),
name: shown.name, note: shown.note, saying: sayings[shown.name] ? fill('pedia-saying', { line: sayings[shown.name] }) : '', text: shown.text,
shots: (shown.photos ?? []).map((id) => fill('pedia-shot', { id, name: shown.name })).join(''),
facts, links, history: history[shown.kind]?.[shown.name] ? fill('pedia-history', { text: history[shown.kind][shown.name] }) : '',
}) : '')
}

const photo = (id, size) => id ? `gallery/photos/${id}${size}.webp` : ''

const entries = () => {
const r = game.rules
if (made.rules === r) return made.list
const art = (file) => `${(standIns[file] ?? file).replace('medal-', '')}.webp`
const named_ = (prefix, name) => `${prefix}-${name.toLowerCase().replace(/ /g, '-')}`
const slug = (prefix, name) => art(standIns[named_(prefix, name)] ?? named_(prefix, name).normalize('NFD').replace(/\p{M}/gu, ''))
const shot = (group, name) => `${group}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
const shapes = { ...buildingShapes, ...worshipShapes, Temple: 'temple', Walls: 'rampart', 'Medieval Walls': 'wall', 'Renaissance Walls': 'gate', Lighthouse: 'lighthouse', Shipyard: 'shipway', Seaport: 'dockcrane' }
const gain = (values) => values?.flatMap((n, y) => n ? [`${n > 0 ? '+' : ''}${n} ${yieldNames[y].toLowerCase()}`] : []).join(', ')
const named = (list, test) => list.filter(test).map((x) => x.name)
const eraOf = (name) => (r.eras ?? eras)[name]
const s = game.state, civic = s && culture()
const raised = new Map(s?.raised)
const wonderState = (b, i) => {
if (!s) return {}
const holder = raised.get(i)
if (holder === 0) return { state: 'mine', note: 'Stands in your land' }
if (holder !== undefined) return { state: 'taken', note: holder < 0 ? 'Built by a nation you have not met' : `Built by ${nationName(holder)}` }
if (s.cities.some((c) => c.owner === 0 && c.options?.some(([item]) => item === game.rules.firstBuilding + i))) return { state: 'open', note: 'You can build this now' }
const unlocked = (!b.tech || s.techs.includes(r.techs.findIndex((t) => t.name === b.tech))) && (!b.civic || civic.known.includes(r.civics.findIndex((c) => c.name === b.civic)))
return unlocked ? {} : { state: 'later', note: `Needs ${b.tech || b.civic}` }
}
const word = (text) => text ? text[0].toUpperCase() + text.slice(1) : ''
const entry = (kind, x, i, rest) => ({ id: `${kind}:${i}`, kind, name: x.name, text: x.text ?? '', note: '', art: '', facts: [], links: [], ...rest })
const age = (u) => (r.techs.find((t) => t.name === u.tech) ?? r.civics.find((c) => c.name === u.civic))?.era ?? 0
made = { rules: r, list: [
...r.units.map((u, i) => [u, i]).sort(([a], [b]) => age(a) - age(b)).map(([u, i]) => entry('Units', u, i, {
art: slug('unit', u.name), photos: [shot('units', u.name)], text: [...new Set([role(u, r.tuning.spearEdge ?? 8), u.text])].filter(Boolean).join(' '), note: [word(u.class), u.nation].filter(Boolean).join(' \u00b7 '),
facts: [['Cost', `${u.cost} ${stat('production', 'production')}`], ['From stock', u.price && `${u.price} ${u.resource}${u.burns ? `, then ${u.burns} every turn` : ''}`], ['Strength', u.strength && `${u.strength} ${stat('strength', 'strength')}`], ['Ranged strength', u.ranged && `${u.ranged} ${stat('ranged', 'ranged strength')}`], ['Range', u.range || u.volley], ['Moves', u.move && `${u.move} ${stat('moves', 'moves')}`], ['Upkeep', u.upkeep && `${u.upkeep} ${stat('gold', 'gold')}`], ['Only for', u.nation], ['In battle', [u.shield && `+${u.shield} defending against shooting`, u.assault && `+${u.assault} storming a city`, u.steady && 'fights at full strength when wounded', u.openMove && `moves ${u.openMove} further from flat open ground`, u.dread && `enemies beside it lose ${u.dread} strength`, u.still && 'cannot move and shoot in one turn', u.heals && 'heals every turn', u.slaver && 'may take builders from the beaten', u.rested && `+${u.rested} attacking for each move not yet used`, u.comrade && `+${u.comrade} for every friend you have`].filter(Boolean).join('; ')]],
links: [['How it works', u.name === 'Military Engineer' ? ['Roads and railroads'] : u.class === 'air' ? ['Aircraft'] : u.class === 'civil' ? u.name === 'Builder' ? ['Builders', 'Escort formation'] : ['Escort formation'] : u.name === 'Battering Ram' || u.name === 'Siege Tower' ? ['Walls and sieges'] : ['Battle', 'Healing and levels', 'Zone of control', ...u.resource ? ['Strategic resources'] : []]], ['Needs', [u.tech, u.civic, u.resource]], ['Replaces', [u.replaces]], ['Upgrades to', [u.upgrade]], ['Upgraded from', named(r.units, (x) => x.upgrade === u.name)]],
})),
...r.buildings.map((b, i) => entry(b.wonder ? 'Wonders' : b.district ? 'Districts' : 'Buildings', b, i, {
art: slug('b', b.name), photos: b.wonder ? wonderShapes[b.name] && [shot('wonders', wonderShapes[b.name])] : b.district ? [shot('districts', b.name)] : shapes[b.name] && [shot('buildings', shapes[b.name])], note: b.convert ? 'City project' : b.wonder ? 'Wonder, one in the world' : b.district ? b.free ? 'District, on a tile the game picks' : 'District, rises with its first building' : 'Building', ...b.wonder && wonderState(b, i),
text: [b.text, b.district ? effect(game.rules.firstBuilding + i, true) : perks(b, r.tuning), b.repairs && 'The city\'s production mends its walls or Urban Defences until they are whole.', b.calms && `War weariness falls by ${b.calms} more each turn.`, b.convert && !b.repairs && 'It never finishes: the city works on it until you choose something else.'].filter(Boolean).map((t) => word(/[.!?]$/.test(t) ? t : `${t}.`)).join(' '),
facts: [['Cost', !b.convert && `${b.cost} ${stat('production', 'production')}`], ['Per citizen', gain([0, 0, 0, b.peopleScience, b.peopleCulture])], ['Card slot', [b.slot && `+${b.slot} military`, b.econSlot && `+${b.econSlot} economic`, b.wildSlot && `+${b.wildSlot} wildcard`].filter(Boolean).join(', ')], ['Treasury', b.hoard && `+${b.hoard}% once`], ['Eurekas', b.eurekas && 'All Ancient and Classical'], ['Growth everywhere', b.allGrowth && `+${b.allGrowth}%`], ['Wonder envoys', b.wonderEnvoys && `+${b.wonderEnvoys} for each wonder here`], ['At sea', b.sail && `+${b.sail} movement`], ['Soldiers', b.promote && 'All you have rise one level'], ['Citizens', b.people && `+${b.people} in every city`], ['Room everywhere', b.allHousing && `+${b.allHousing} in every city`], ['Free civics', b.freeCivics], ['Inspirations', b.boostCivics && `for ${b.boostCivics} ${b.boostCivics > 1 ? 'civics' : 'civic'}`], ['Worked tiles', b.tiles && `${gain(b.tileYield)} from each ${b.tiles.replace('|', ' or ').toLowerCase()} tile ${b.empire ? 'in every city' : 'of this city'}`], ['All your cities', gain(b.empirePercent) && `${gain(b.empirePercent)} percent`], ['Far cities', b.far && `${gain(b.farPercent)} percent more than ${b.far} tiles from here`], ['Routes from here', b.routeBonus && `+${b.routeBonus} gold for each bonus resource here, per route`], ['Routes to others', b.routeLuxury && `+${b.routeLuxury} gold for each luxury at the far end`], ['Routes arriving', b.routeIn && `+${b.routeIn} science each`], ['Trade routes', b.routes && `+${b.routes}`], ['Envoys', b.envoys && `+${b.envoys}`], ['Builds only with', b.site && ({ river: 'a river or lake beside it', coast: 'water beside it', desert: 'flat desert in its land', 'desert hills': 'desert hills in its land', hills: 'hills in its land', mountain: 'a mountain in its land', snow: 'snow in its land', rainforest: 'rainforest in its land', floodplains: 'floodplains in its land', wetland: 'floodplains or marsh in its land' }[b.site] ?? `${b.site.toLowerCase()} in its land`)], ['Upkeep', b.upkeep && `${b.upkeep} gold`], ['Only for', b.nation]],
links: [['How it works', b.wonder ? ['Wonders'] : b.device || b.once && !b.influence ? ['Atomic and nuclear weapons'] : []], ['Needs', [b.tech, b.civic, b.after]], ['Then', named(r.buildings, (x) => x.after === b.name)], ['Stands in', [b.in]], ['Holds', named(r.buildings, (x) => x.in === b.name)]],
})),
...r.techs.map((t, i) => entry('Technologies', t, i, {
art: slug('t', t.name), note: `${eraOf(t.era)} technology`,
state: s && (s.techs.includes(i) && !s.studies.some(([x]) => x === i) ? 'known' : i === s.research ? 'studied' : s.studies.some(([x]) => x === i) ? 'open' : 'later'),
facts: [['Cost', t.cost ? `${t.cost} ${stat('science', 'science')}` : 'Known from the start'], ['Eureka', t.eureka?.deed], ['Builders may', [named(r.clearing.map((c) => ({ ...c, name: c.feature.toLowerCase() })), (c) => c.tech === t.name).map((name) => `clear ${name}`), named(r.harvests.map((h) => ({ ...h, name: h.resource.toLowerCase() })), (h) => h.tech === t.name).map((name) => `harvest ${name}`)].flat().join(', ')], ['Also', [t.name === 'Sailing' && 'land units can cross coasts and lakes', t.name === 'Astronomy' && 'land units can cross the open sea', t.name === r.urbanTech && 'every city gets Urban Defences (400) and shoots without walls; walls can no longer be built', ...r.improvements.flatMap((x) => (x.upgrades ?? []).filter((u) => u.tech === t.name).map((u) => `${x.name}: ${gain(u.yield)} more`))].filter(Boolean).join('; ')], ['Wins the game', t.victory && 'Yes']],
links: [['Needs', t.needs], ['Leads to', named(r.techs, (x) => x.needs.includes(t.name))], ['Unlocks', [r.units, r.buildings, r.improvements].flatMap((list) => named(list, (x) => x.tech === t.name))], ['Shows on the map', named(r.resources, (x) => x.revealedBy === t.name)]],
})),
...r.civics.map((c, i) => entry('Civics', c, i, {
art: slug('c', c.name), note: `${eraOf(c.era)} civic`,
state: civic && (civic.known.includes(i) ? 'known' : i === civic.current ? 'studied' : civic.open.some(([x]) => x === i) ? 'open' : 'later'),
facts: [['Cost', `${c.cost} ${stat('culture', 'culture')}`], ['Inspiration', c.deed?.replace(/^./, (x) => x.toUpperCase())], ['Builders may', c.name === r.plant.civic && `plant ${r.plant.feature.toLowerCase()}`], ['Envoys', c.envoys && `+${c.envoys}`], ['Trade routes', c.routes && `+${c.routes}`]],
links: [['Needs', c.needs], ['Leads to', named(r.civics, (x) => x.needs.includes(c.name))], ['Unlocks', [r.governments, r.cards, r.buildings, r.improvements, r.units].flatMap((list) => named(list, (x) => x.civic === c.name))]],
})),
...r.governments.map((g, i) => entry('Governments', g, i, {
art: slug('gov', g.name), note: 'Government',
facts: [['Military slots', g.military], ['Economic slots', g.economic], ['Wildcard slots', g.wildcard]],
links: [['Needs', [g.civic]]],
})),
...r.cards.map((c, i) => entry('Cards', c, i, {
art: c.legacy ? slug('gov', c.legacy) : slug('card', c.name), note: `${word(c.kind)} card`,
links: [['Needs', [c.civic ?? c.legacy].filter(Boolean)], ['Replaced by', [c.next]], ['Replaces', named(r.cards, (x) => x.next === c.name)]],
})),
...rulePages(r.tuning).map((x, i) => entry('Rules', x, i, { note: 'How it works', links: [['See also', x.links]] })),
...Object.entries(r.unitPromotions.trees).map(([tree, slots], i) => entry('Rules', { name: `Promotions: ${({ light: 'light mounted', heavy: 'heavy mounted', fighter: 'fighters', bomber: 'bombers' })[tree] ?? tree}`, text: 'Two columns, taken from the first tier up. The fourth tier follows either third.' }, `p${i}`, { note: 'Promotions', facts: slotsOf(slots).flatMap((s, at) => s ? [[`${s.name} ${['I', 'II', 'III', 'I', 'II', 'III', 'IV'][at]}`, s.text]] : []) })),
...r.nations.map((n, i) => entry('Nations', n, i, {
art: art(`portrait-${i}`), note: 'Nation',
facts: [['Leader', `${n.leader.name}, ${n.leader.years}. ${n.leader.who}`], ['Cities', n.cities.slice(0, 4).join(', ')], ['Agenda', n.agenda && `${n.agenda.name}: ${n.agenda.text}`]],
links: [['Own units', named(r.units, (x) => x.nation === n.name)], ['Own buildings', named(r.buildings, (x) => x.nation === n.name)], ['Own tile works', named(r.improvements, (x) => x.nation === n.name)], ['Starts knowing', [n.startTech]], ['How it works', ['Rival agendas']]],
})),
...r.resources.map((x, i) => entry('Resources', x, i, {
art: slug('r', x.name), photos: [shot('resources', x.name), shot('resources', `${x.name} worked`)], note: `${word(x.kind)} resource`,
text: { bonus: 'Extra yield for the city that works it.', luxury: `Once you hold it, every city of yours gains ${r.tuning.luxuryPercent} percent to every yield but food and twice that to growth, ${r.tuning.luxuryCap} percent at most for all luxuries together.`, strategic: `Each improved source adds ${x.income} a turn to your stores, which hold ${r.tuning.stockCap} and 10 more for each Barracks, Stable, Armory and Military Academy.` }[x.kind],
facts: [['Gives', gain(x.yield)], ['Found on', [...x.on ?? [], x.feature].filter(Boolean).join(', ')], ['Harvest', gain(r.harvests.find((h) => h.resource === x.name)?.yield)]],
links: [['How it works', [...x.sea ? ['Oil at sea'] : [], ...named(r.units, (u) => u.resource === x.name).length ? ['Strategic resources'] : []]], ['Improved by', [x.improvement, x.sea]], ['Shown by', [x.revealedBy]], ['Needed for', named(r.units, (u) => u.resource === x.name)]],
})),
...[...r.improvements, ...r.features, ...r.terrains, ...r.naturalWonders].map((x, i) => entry('Land', x, i, {
art: r.improvements.includes(x) ? slug('land', x.name) : r.naturalWonders.includes(x) ? slug('nw', x.name) : '',
photos: r.improvements.includes(x) ? [shot('improvements', x.name)] : r.naturalWonders.includes(x) ? [shot('natural', x.name)] : [],
group: r.improvements.includes(x) ? 'Tile works' : r.features.includes(x) ? 'Features' : r.terrains.includes(x) ? 'Terrain' : 'Natural wonders',
note: r.improvements.includes(x) ? x.engineer ? 'Built by a Military Engineer' : 'Built by a builder' : r.features.includes(x) ? 'Feature of the land' : r.terrains.includes(x) ? 'Land' : 'Natural wonder',
facts: [['Gives', gain(x.yield ?? x.own) || !r.naturalWonders.includes(x) && 'nothing'], ['Gives beside it', gain(x.beside)], ['Tiles beside it', x.double && 'give twice as much'], ['Size', x.tiles && `${x.tiles} tiles`], [r.improvements.includes(x) ? 'Built on' : 'Found on', x.on?.join(', ')], ['Only', x.flat && 'flat land' || x.hilly && 'hills'], ['Only for', x.nation], ['From Castles, beside another', x.later && gain(x.later)], ['A soldier on it', x.guard && `+${x.guard} strength`], ['Beside a wonder city', x.wonderCulture && `+${x.wonderCulture} culture`], ['Only on', x.border && 'the edge of your land'], ...(x.upgrades ?? []).map((u) => [`With ${u.tech ?? u.civic}`, `${gain(u.yield)} more`]), ['Cleared', gain(r.clearing.find((c) => c.feature === x.name)?.yield)], ['To cross', x.name === 'Mountains' ? 'no unit enters; a tunnel passes through' : ['Forest', 'Rainforest', 'Marsh', 'Reef'].includes(x.name) && '2 moves, 3 on hills, 1 on a road'], ['Defending here', ['Forest', 'Rainforest', 'Reef'].includes(x.name) ? `+${r.tuning.roughDefence} strength` : ['Marsh', 'Floodplains'].includes(x.name) && '-2 strength']],
links: [['Needs', [x.tech, x.civic]], ['Better with', (x.upgrades ?? []).map((u) => u.tech ?? u.civic)]],
})),
...r.cityStates.names.map((c, i) => {
const type = r.cityStates.types.find((x) => x.name === c.type)
return entry('City-states', c, i, {
note: `${c.type} city-state`, text: c.gift ?? '',
facts: [['1 envoy', `${gain(type.bonus)} in your capital`], ['3 envoys', `the same in every ${type.first.join(' and ')}`], ['6 envoys', `the same again in every ${type.second.join(' and ')}`], ['Suzerain', `from ${r.cityStates.suzerain} envoys, with more than anyone else`]],
})
}),
...r.ambitions.map((a, i) => entry('Great deeds', a, i, {
note: 'Great deed', text: `The first nation with ${a.text} claims it.`,
facts: [['Points', r.tuning.ambitionPoints]],
})),
...r.dedications.map((d, i) => entry('Ages', d, i, {
group: 'Dedications', note: 'Dedication', text: {
Monumentality: 'Buying settlers and builders costs less and builders move further.',
'Free Inquiry': 'Eurekas give more, and the bonus beside a Commercial Hub or Harbour also counts as science.',
'Pen, Brush and Voice': 'Every specialty district adds culture, and inspirations give more.',
'Reform the Coinage': 'Trade routes pay more gold and cannot be cut.',
'Heartbeat of Steam': 'Wonders are built faster, and the bonus beside a Campus also counts as production.',
'To Arms': 'Soldiers are built faster.',
'Sky and Stars': 'The last technologies come cheaper.',
'Hic Sunt Dracones': 'Units move further at sea, and a town founded across the water starts with three more citizens.',
'Automaton Warfare': 'A Giant Death Robot joins you at your capital, and you have its fuel.',
}[d.name],
facts: [['Offered', `from the ${eraOf(d.from)} era${d.to < 99 ? ` to the ${eraOf(Math.min(d.to, 8))} era` : ''}`]], links: [['How it works', ['Ages']]],
})),
...[...r.worlds.map((w) => ({ name: w.name, note: 'Kind of world', text: {
Temperate: 'Mild land with a bit of everything.',
Wet: 'Plenty of rain, forests and rivers.',
Arid: 'Dry and warm, water is precious.',
Cold: 'Long winters and much tundra.',
'Great continent': 'One wide land where everybody meets.',
'Two lands': 'Two shores with sea between them.',
'Inland sea': 'Land around a sea in the middle.',
'High plateau': 'Broad dry heights.',
'Broken coast': 'Bays, capes and narrow ways.',
Islands: 'Many islands in a wide sea.',
}[w.name] })), ...r.conditions.map((c) => ({ ...c, note: 'Condition of the land' }))].map((x, i) => entry('Worlds', x, i, { note: x.note })),
] }
return made.list
}
