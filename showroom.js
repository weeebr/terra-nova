import { createWorld } from './world.js'
import { drawOverlay } from './overlay.js'
import { badgeOf } from './pins.js'
import { $, game } from './page.js'

const colours = [0x2f6fc0, 0xb23a2e, 0xd9a02a]

export const open = async () => {
const rules = await (await fetch('rules.json').then((reply) => reply.ok ? reply : fetch('/rules'))).json()
const terrain = (name) => rules.terrains.findIndex((t) => t.name === name)
const named = (list, name) => list.findIndex((x) => x.name === name)
const grounds = { Mine: ['Grassland', true], 'Lumber Mill': ['Grassland', false, 'Forest'], 'Geothermal Plant': ['Grassland', false, 'Geothermal Fissure'] }
const lists = {
sites: ['Tribal village', 'Barbarian camp'].map((name, i) => ({ name, ground: { terrain: terrain('Grassland') }, cells: [['', { site: i + 1 }]] })),
resources: rules.resources.map((r, resource) => {
const ground = { terrain: terrain(r.on[0]), hills: !!r.hills && r.on[0] !== 'Coast', resource }
return { name: r.name, ground, cells: [['', {}], ['worked', { owner: 0, improvement: named(rules.improvements, ground.terrain === terrain('Coast') && r.sea || r.improvement) }]] }
}),
improvements: rules.improvements.map((made, improvement) => {
const [ground, hills = false, feature] = grounds[made.name] ?? [made.on?.[0] ?? 'Grassland']
return { name: made.name, ground: { terrain: terrain(ground), hills, feature: feature ? named(rules.features, feature) : 0 }, cells: [['', { owner: 0, improvement }], ['pillaged', { owner: 0, improvement, pillaged: true }]] }
}),
}
const order = ['resources', 'improvements', 'sites']
const wanted = location.hash.split('=')[1], areas = order.filter((area) => !wanted || area === wanted), shown = areas.length ? areas : order
const per = 6, wide = per * 3, spots = [], blocks = []
let left = -Math.floor((shown.length * (wide + 2) - 2) / 2)
for (const area of shown) {
const list = lists[area], high = Math.ceil(list.length / per) * 2, top = -Math.floor(high / 2)
blocks.push({ area, col: Math.round(left + Math.min(wide, list.length * 3) / 2 - 1), row: top + high / 2, width: Math.min(wide, list.length * 3) * Math.sqrt(3), depth: high * 1.5, start: [left + 2, top + 6] })
list.forEach((item, i) => {
for (let dy = -1; dy <= (i + per >= list.length ? 2 : 1); dy++) for (let dx = -1; dx <= 2; dx++) spots.push({ col: left + i % per * 3 + dx, row: top + Math.floor(i / per) * 2 + dy, rank: dx === -1 || dx === 2 || dy < 0 || dy > 0 ? 1 : 0, tile: { ...item.ground, hills: false, feature: 0, resource: -1, bare: true } })
item.cells.forEach(([state, change], side) => spots.push({ col: left + i % per * 3 + side, row: top + Math.floor(i / per) * 2, rank: -1, tile: { ...item.ground, ...change }, cell: { area, name: item.name, state } }))
})
left += wide + 2
}
const axial = (col, row) => [col - Math.floor(row / 2), row]
const radius = 2 + Math.max(...spots.map(({ col, row }) => { const [a, b] = axial(col, row); return Math.max(Math.abs(a), Math.abs(b), Math.abs(a + b)) }))
const index = new Map()
for (let a = -radius, h = 0; a <= radius; a++) for (let b = Math.max(-radius, -a - radius); b <= Math.min(radius, -a + radius); b++, h++) index.set(a + ',' + b, h)
const hexOf = (col, row) => index.get(String(axial(col, row)))
const tiles = [], cells = []
for (const { col, row, tile, cell } of spots.sort((a, b) => b.rank - a.rank)) {
const hex = hexOf(col, row)
tiles[hex] = { hex, terrain: 0, hills: false, feature: 0, visible: true, owner: -1, river: -1, improvement: -1, resource: -1, site: 0, district: null, pillaged: false, building: 1, built: [], cliff: false, height: 0, yields: [], ...tile }
if (cell) cells.push({ ...cell, hex })
}

const style = document.head.appendChild(document.createElement('style'))
style.textContent = `body > :not(#map, #showroom-view) { display: none !important }
#map { position: fixed; inset: 0 }
#map > :not(#world, #overlay) { display: none !important }
#world, #overlay { display: block !important; position: absolute; inset: 0; width: 100%; height: 100% }
#showroom-view { position: fixed; inset: 0; z-index: 5; touch-action: none; cursor: grab; overflow: hidden }
#showroom-view span { position: absolute; left: 0; top: 0; translate: -50% 0; font-size: 11px; line-height: 14px; white-space: nowrap; color: #f9eed8; text-shadow: 0 0 2px #000, 0 1px 3px #000; pointer-events: none }
#showroom-view nav { position: absolute; width: max-content; height: auto; right: auto; bottom: auto; margin: 0; align-items: stretch; left: max(8px, env(safe-area-inset-left)); top: max(8px, env(safe-area-inset-top)); display: flex; flex-direction: column; gap: 4px; padding: 8px; border: 1px solid #c9a45c; border-radius: 8px; background: #1c130ce6; color: #f9eed8; cursor: default; font-size: 13px }
#showroom-view nav button { color: inherit; background: none; border: 0; min-height: 32px; padding: 2px 10px; text-align: left; text-transform: capitalize }
#showroom-view nav label { display: flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 10px; cursor: pointer }
#map.plain #overlay { display: none !important }
#showroom-view nav small { opacity: .7 }`
document.body.className = ''
const view = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'showroom-view' }))
const tags = cells.map((cell) => view.appendChild(Object.assign(document.createElement('span'), { textContent: cell.state || cell.name })))
const nav = view.appendChild(document.createElement('nav'))
let world
const label = () => {
for (const [i, cell] of cells.entries()) {
const rim = world.corners(cell.hex), x = rim.reduce((sum, [px]) => sum + px, 0) / 6, y = Math.max(...rim.map(([, py]) => py)), across = Math.max(...rim.map(([px]) => px)) - Math.min(...rim.map(([px]) => px))
tags[i].hidden = across < 36 || x < -60 || x > innerWidth + 60 || y < -20 || y > innerHeight
if (!tags[i].hidden) tags[i].style.transform = `translate(${x}px, ${y + 1}px)`
}
}
Object.assign(game, { busy: true, icons: true, rules, tiles, colours, state: { radius, cities: [], cityStates: [], units: [], roads: [], rails: [], nations: [{ type: 0, techs: 0 }] } })
world = game.world = await createWorld($('world'), { radius, seed: 11, colours, rules, onView: () => { drawOverlay(); label() } })
const burnt = tiles.filter((t) => t?.pillaged).map((t) => t.hex)
world.update({ changed: tiles.filter(Boolean), units: [], cities: [], nations: game.state.nations, roads: [], rails: [], tunnels: [], burnt, fallout: [], acts: [] })

const aim = (hex, away) => { world.jump(hex, away); world.zoom(1) }
const jump = ({ col, row, width, depth, start }) => {
if (innerWidth < 700) return aim(hexOf(...start), Math.min(36, 9.4 / (.62 * innerWidth / innerHeight)))
const away = Math.min(36, Math.max((width + 6) / (.62 * innerWidth / innerHeight), (depth + 3) / .68))
aim(hexOf(col, Math.floor(row)), away)
}
for (const area of order) {
const block = blocks.find((one) => one.area === area)
nav.appendChild(Object.assign(document.createElement('button'), { textContent: area, onclick: () => block ? jump(block) : location.hash = `showroom=${area}` }))
}
const icons = nav.appendChild(document.createElement('label')), box = icons.appendChild(Object.assign(document.createElement('input'), { type: 'checkbox', onchange: () => { $('map').classList.toggle('plain', !box.checked); drawOverlay() } }))
icons.append('Icons')
$('map').classList.add('plain')
nav.appendChild(Object.assign(document.createElement('small'), { textContent: new Date(document.lastModified).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) }))
jump(blocks[0])

const held = new Map()
view.onpointerdown = (e) => { if (!nav.contains(e.target)) { view.setPointerCapture(e.pointerId); held.set(e.pointerId, [e.clientX, e.clientY]) } }
view.onpointerup = view.onpointercancel = (e) => held.delete(e.pointerId)
view.onpointermove = (e) => {
const was = held.get(e.pointerId), other = [...held].find(([id]) => id !== e.pointerId)?.[1]
if (!was) return
if (other) world.zoom(Math.hypot(was[0] - other[0], was[1] - other[1]) / (Math.hypot(e.clientX - other[0], e.clientY - other[1]) || 1))
else world.pan(e.clientX - was[0], e.clientY - was[1])
held.set(e.pointerId, [e.clientX, e.clientY])
}
view.onwheel = (e) => world.zoom(Math.exp(e.deltaY * .0012))
addEventListener('keydown', (e) => e.stopImmediatePropagation(), true)
addEventListener('hashchange', () => location.reload())
addEventListener('resize', () => world.wake())

const drawn = (hex, change) => {
const t = world.tiles[hex]
world.tiles[hex] = { ...t, ...change }
const out = world.furnish(hex)
world.tiles[hex] = t
return new Set([...out].flatMap(([kind, items]) => ['shade', 'leafShade', 'plume'].includes(kind) ? [] : items.map((i) => `${kind} ${i[0].toFixed(2)} ${i[2].toFixed(2)}`)))
}
const own = new Map()
for (const { area, name, hex } of cells) {
if (world.tiles[hex].site || world.tiles[hex].pillaged) continue
const without = drawn(hex, area === 'resources' ? { resource: -1 } : { improvement: -1 })
const added = [...drawn(hex, {})].filter((item) => !without.has(item)).map((item) => item.split(' ')[0])
own.set(name, new Set([...own.get(name) ?? [], ...added]))
}
const alike = new Map()
for (const [name, kinds] of own) if (kinds.size) { const key = [...kinds].sort().join(' + '); alike.set(key, [...alike.get(key) ?? [], name]) }
const bare = [...own].filter(([, kinds]) => !kinds.size).map(([name]) => `${name}: no model of its own`)
const shared = [...alike].filter(([, names]) => names.length > 1).map(([kinds, names]) => `${names.join(', ')}: the same stand-in (${kinds})`)
const unbadged = shown.includes('resources') ? await Promise.all(rules.resources.map(async (r) => (await fetch(`${badgeOf(r.name)}.webp`, { method: 'HEAD' })).ok ? '' : `${r.name}: no badge`)) : []
window.showroom = { world, cells, aim, missing: [...bare, ...shared, ...unbadged.filter(Boolean)] }
}
