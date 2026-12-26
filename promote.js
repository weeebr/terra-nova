import { fill, game, icon, unitIcon } from './page.js'

export const promotionNames = (u) => {
if (!u.skills) return []
const kind = game.rules.units[u.type], heavy = game.rules.unitPromotions.heavy
const tree = u.tree ?? (kind.class === 'mounted' ? heavy.includes(kind.name) || heavy.includes(kind.replaces) ? 'heavy' : 'light' : kind.class === 'air' ? kind.bomber ? 'bomber' : 'fighter' : kind.class === 'scout' ? 'recon' : kind.class)
return slotsOf(game.rules.unitPromotions.trees[tree]).filter((skill, at) => u.skills >> at & 1)
}

export const slotsOf = ({ a, b, top }) => [...[0, 1, 2].map((i) => a[i]), ...[0, 1, 2].map((i) => b[i]), top]

export const promotePanel = (u) => {
const slots = slotsOf(game.rules.unitPromotions.trees[u.tree]), taken = u.skills ?? 0
const cell = (at) => {
const skill = slots[at]
if (!skill) return '<span></span>'
const state = taken >> at & 1 ? 'taken' : u.open >> at & 1 ? 'open' : 'locked'
const before = at === 6 ? 'a third tier' : slots[at - 1]?.name
const why = state === 'taken' ? 'Taken' : state === 'open' ? u.why ? 'Next turn' : u.suggest === at ? 'Suggested' : 'Choose' : at % 3 && at < 6 || at === 6 ? taken >> at - 1 & 1 && at < 6 || !u.owed ? 'At the next promotion' : `After ${before}` : 'At the next promotion'
return fill('promo-cell', { at, state, name: skill.name, text: skill.text, why, off: String(state !== 'open' || !!u.why) })
}
return fill('promo-panel', {
title: game.rules.units[u.type].name, said: u.owed ? u.why ?? `Heals ${game.rules.unitPromotions.heal} and ends the turn` : 'No promotion earned yet',
rows: [0, 3, 1, 4, 2, 5].map(cell).join('') + cell(6), icon: icon(unitIcon(game.rules.units[u.type])),
})
}
