import { fill, game, itemName, yieldNames } from './page.js'

export const builtList = (city) => {
if (!city.built.length && !city.districts) return ''
const own = game.tiles.filter((t) => t?.district && t.city === city.id)
const centre = city.built.filter((b) => !game.rules.buildings[b].district && !own.some((t) => t.built.includes(game.rules.buildings[b].name))).map((b) => itemName(game.rules.firstBuilding + b))
const lines = [`Districts ${city.districts} of ${city.districtRoom}`,
...own.map((t) => `${t.own || t.district}${t.building ? ' (being built)' : t.pillaged ? ' (pillaged)' : ''}${t.built.length ? `: ${t.built.join(', ')}` : ''}`),
centre.length && `City centre: ${centre.join(', ')}`,
city.works?.some(Boolean) && `Great works: ${city.works.map((n, i) => n && `${n} ${['writing', 'art', 'music'][i]}`).filter(Boolean).join(', ')}`]
const [got, asked] = city.grid ?? [], dark = got < asked && city.built.filter((b) => game.rules.buildings[b].power).map((b) => itemName(game.rules.firstBuilding + b))
return lines.filter(Boolean).map((text) => fill('small', { text })).join('') + (dark ? fill('unpowered', { text: `Unpowered, base yield only: ${dark.join(', ')}` }) : '')
}

export const rises = (city, item) => {
const [district, hex] = city.plots?.[item] ?? []
if (district === undefined) return null
const { good, gives } = game.rules.buildings[district - game.rules.firstBuilding], tiles = city.sites[district] ?? []
const gain = good ? tiles.find(([h]) => h === hex)?.[gives + 1] ?? 0 : 0
const words = gain ? `${itemName(district)}: +${gain} ${yieldNames[gives]}` : district === item ? 'On a tile picked for you' : `New ${itemName(district)}`
return { hex, words, tip: gain ? `${itemName(district)} ${good}` : words, choice: tiles.length > 1 }
}
