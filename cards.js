import { draw } from './hud.js'
import { say } from './link.js'
import { $, fill, game, icon, inTurns, narrow, paint, verbs, yieldNames } from './page.js'
import { barred } from './panels.js'
import { choose } from './play.js'
import { finishedRows } from './study.js'
import { culture } from './tree.js'

export const fits = (kind, card) => kind === 2 || game.rules.cards[card].kind === (kind ? 'economic' : 'military')

export const slotSigns = ['i-melee', 'i-gold', 'i-capital']

export const fillable = () => {
const c = culture()
return c.slots.some(([kind, card]) => card < 0 && c.cards.some((i) => fits(kind, i) && !c.slots.some((slot) => slot[1] === i)))
}

export const cardsOwed = () => {
const c = culture()
return !!c && c.free && c.slots.some(([, card]) => card < 0) && !game.passed.has(`cards:${game.state.turn}`)
}

export const openGovernment = (governing) => {
game.passed.add(`government:${game.state.turn}`)
$('government').returnValue = ''
game.governing = !!governing
game.draft = undefined
game.cardKind = ''
game.swap = -1
game.slot = narrow.matches ? -1 : Math.max(0, culture().slots.findIndex(([, card]) => card < 0))
$('government').showModal()
requestAnimationFrame(() => setTimeout(() => {
draw()
$('government').querySelector('[data-act=lay]')?.focus({ preventScroll: true })
}))
}

export const cardYields = (cards) => {
const mine = game.state.cities.filter((x) => x.owner === 0).length, sum = [0, 0, 0, 0, 0]
for (const effect of cards.flatMap((i) => game.rules.cards[i]?.effects ?? [])) {
if (effect.does !== 'yield' || effect.soldier || effect.with) continue
effect.yield.forEach((n, y) => sum[y] += n * (effect.capital ? Math.min(1, mine) : mine))
}
return sum
}

export const cardNow = (i) => {
const cities = game.state.cities.filter((x) => x.owner === 0).length
const total = cardYields([i]).flatMap((n, y) => n ? [`+${n} ${yieldNames[y].toLowerCase()}`] : []).join(', ')
return total && `Now: ${total} in ${cities} ${cities === 1 ? 'city' : 'cities'}.`
}

export const drawGovernment = () => {
const c = culture(), r = game.rules
if (!c) return $('government').close()
const held = r.governments[c.government]
const locked = !c.free && c.government >= 0
const now = draftNow(c), draft = game.draft, kind = c.slots[game.slot]?.[0] ?? 2
const signs = (gov) => ['military', 'economic', 'wildcard'].map((key, i) => fill('sign', { kind: ['m', 'e', 'w'][i], icon: slotSigns[i] }).repeat(gov[key])).join('')
$('government-name').textContent = game.governing ? 'Choose a government' : 'Government'
const first = c.government < 0 && !game.governing && r.governments[0]
const short = !c.free && barred(c.price)
$('government-free').textContent = first ? '' : `${c.free ? 'Changes are free this turn.' : `${!c.unrest && now.some((card) => card < 0) ? 'Empty places fill free. ' : ''}Changes cost ${c.price} gold.`}${c.unrest ? ` Unrest: ${inTurns(c.unrest)}.` : ''}${short ? ` ${short}.` : ''}`
const rows = [0, 1, 2].map((row) => {
const holders = c.slots.map(([slotKind], i) => slotKind === row ? holder(c, now, i) : '').join('')
return holders && fill('bench', { kind: ['m', 'e', 'w'][row], icon: slotSigns[row], holders })
}).join('')
const only = narrow.matches && game.slot >= 0
const hand = c.cards.filter((i) => (!game.cardKind || r.cards[i].kind === game.cardKind) && (!only || fits(kind, i))).sort((a, b) => isNew(b) - isNew(a) || r.cards[b].kind.localeCompare(r.cards[a].kind)).map((i) => face(i, {
pressed: String(draft.includes(i)), mood: `${kind !== 2 && fits(kind, i) ? ' fit' : ''}${game.swap === i ? ' picked' : ''}`, off: shut(c, now, i),
})).join('')
const kinds = ['', 'military', 'economic'].map((value) => fill('card-kind', { b: value, pressed: String(value === game.cardKind), name: { '': 'All', military: 'Military', economic: 'Economic' }[value] })).join('')
const sum = cardYields(draft).flatMap((n, y) => n ? [fill('stat', { icon: icon(yieldNames[y]), value: `+${n}` })] : []).join('')
const changes = changed(now)
const unlock = c.free ? '' : fill(barred(c.price) ? 'unlock-off' : 'unlock', { price: c.price })
const change = c.governments.length < 2 ? '' : fill('govern', { text: 'Change government' })
const tiers = [...new Set(r.governments.map((x) => x.military + x.economic + x.wildcard))].sort((a, b) => a - b).map((size) => fill('tier', { plates: r.governments.flatMap((gov, id) => {
if (gov.military + gov.economic + gov.wildcard !== size) return []
const known = c.governments.includes(id)
return [fill(!known || locked && id !== c.government ? 'gov-off' : 'gov', { id, pressed: String(id === c.government), name: gov.name, text: known ? gov.text : `Opens with ${gov.civic}`, mood: known ? '' : ' k-dark', signs: signs(gov) })]
}).join('') })).join('')
const seen = draft[game.slot] >= 0 ? r.cards[draft[game.slot]] : null
const said = seen ? fill('laidsay', { name: seen.name, text: seen.text }) : ''
$('government-body').classList.toggle('pocketed', narrow.matches && !game.governing && !first)
if (first) return paint($('government-body'), fill('first-government', { gov: first.name, text: first.text, signs: signs(first), civic: first.civic,
cards: r.cards.map((x, i) => x.civic === first.civic ? face(i, { pressed: 'false', mood: '', off: true }) : '').join('') }))
paint($('government-body'), game.governing ? fill('ladder', { tiers, back: (locked ? unlock : '') + fill('govern', { text: 'Back to cards' }) }) : fill(narrow.matches ? 'pocket' : 'council', { gov: held?.name ?? '', text: held?.text ?? '', signs: c.slots.map(([slot]) => fill('sign', { kind: ['m', 'e', 'w'][slot], icon: slotSigns[slot] })).join(''), change, rows, said, sum, unlock, off: String(!(c.free && now.includes(-1)) && !changes), undo: changes ? fill('card-undo', {}) : '', confirm: changes ? `Confirm: ${changes} ${changes === 1 ? 'card changes' : 'cards change'}` : 'Confirm', kinds, hand: hand || fill('small', { text: c.cards.length ? 'No card fits here.' : 'No card yet.' }) }))
const confirm = $('government-body').querySelector('[data-act=seat]')
if (confirm) confirm.disabled = confirm.dataset.off === 'true'
}

export const cardsPanel = () => {
const c = culture(), r = game.rules
if (!c) return ''
const empty = c.slots.flatMap(([, card], i) => card < 0 ? [i] : [])
if (game.gaps?.turn !== game.state.turn) game.gaps = { turn: game.state.turn, at: [] }
const gaps = game.gaps.at = [...new Set([...game.gaps.at, ...empty])]
const laid = c.slots.map((slot) => slot[1])
const closed = (i) => laid.includes(i) ? !c.free : !empty.some((at) => fits(c.slots[at][0], i))
const rows = c.cards.filter((i) => laid.includes(i) ? gaps.includes(laid.indexOf(i)) : gaps.some((at) => c.slots[at] && fits(c.slots[at][0], i))).sort((a, b) => closed(a) - closed(b) || isNew(b) - isNew(a) || r.cards[b].kind.localeCompare(r.cards[a].kind)).map((i) => {
const kind = { military: 0, economic: 1 }[r.cards[i].kind] ?? 2
return face(i, { as: 'card-row', pressed: String(laid.includes(i)), mood: '', off: closed(i), sign: fill('sign', { kind: ['m', 'e', 'w'][kind], icon: slotSigns[kind] }) })
}).join('')
const said = `${empty.length} free ${empty.length === 1 ? 'slot' : 'slots'}${c.free ? '' : ` · changes cost ${c.price} gold`}`
return fill('study-panel', { title: 'Cards', said: fill('small', { text: said }), rows: finishedRows(true) + rows, act: 'allcards', branch: '', icon: icon('culture'), tree: 'All cards' })
}

export const takeCard = async (card) => {
const slots = culture().slots, at = slots.findIndex((slot) => slot[1] === card)
const to = at >= 0 ? at : slots.findIndex(([kind, laid]) => laid < 0 && fits(kind, card))
if (to < 0 || game.busy || !await say([verbs.card, to, at >= 0 ? -1 : card])) return
if (game.sel?.kind === 'cards' && !fillable()) closeCards()
}

export const closeCards = () => {
game.passed.add(`cards:${game.state.turn}`)
for (const i of culture().new.cards) game.passed.add(`seen:${i}`)
choose(null)
}

export const layCard = (card, from) => {
if (!game.draft) return
const c = culture(), draft = game.draft, now = c.slots.map((slot) => slot[1])
if (!fits(c.slots[game.slot]?.[0] ?? 2, card) || draft[game.slot] >= 0 && !from) {
const free = c.slots.findIndex(([kind], i) => draft[i] < 0 && fits(kind, card))
if (free >= 0) game.slot = free
else if (!fits(c.slots[game.slot]?.[0] ?? 2, card)) game.slot = c.slots.findIndex(([kind]) => fits(kind, card))
}
const at = game.slot
if (at < 0 || !c.free && (now[at] >= 0 || now.includes(card))) return
const start = from?.getBoundingClientRect()
const was = draft.indexOf(card)
if (was >= 0) draft[was] = -1
draft[at] = was === at ? -1 : card
const empty = draft.findIndex((x) => x < 0)
if (draft[at] >= 0 && empty >= 0) game.slot = empty
drawGovernment()
const laid = $('government-body').querySelector(`.holder[data-b="${at}"] .k-card`)
if (!laid || !start) return
const end = laid.getBoundingClientRect()
laid.animate([{ translate: `${start.x - end.x}px ${start.y - end.y}px`, scale: start.width / end.width, transformOrigin: '0 0' }, { translate: '0', scale: 1, transformOrigin: '0 0' }], { duration: 200, easing: 'ease-out' })
}

export const pickCard = (card) => {
const c = culture(), now = draftNow(c), draft = game.draft, at = draft.indexOf(card)
if (at >= 0) {
if (c.free || now[at] < 0) draft[at] = -1
game.swap = -1
} else {
const to = takes(c, now, game.slot, card) ? game.slot : c.slots.findIndex((_, i) => draft[i] < 0 && takes(c, now, i, card))
if (to >= 0) place(to, card)
else game.swap = game.swap === card ? -1 : card
}
drawGovernment()
}

export const pickSlot = (b) => {
const c = culture(), now = draftNow(c), draft = game.draft
const out = draft[b] >= 0 && (c.free || now[b] < 0)
if (game.swap >= 0 && takes(c, now, b, game.swap)) place(b, game.swap)
else if (game.slot !== b) {
game.slot = b
game.swap = -1
} else {
if (out) draft[b] = -1
else game.slot = -1
}
drawGovernment()
}

export const undoCards = () => {
game.draft = undefined
drawGovernment()
}

export const seatCards = async () => {
if (game.busy || !game.draft) return
const want = [...game.draft], had = culture().slots.map((slot) => slot[1])
for (const [i, card] of had.entries()) if (card >= 0 && want[i] !== card && !await say([verbs.card, i, -1])) return
for (const [i, card] of want.entries()) if (card >= 0 && had[i] !== card && !await say([verbs.card, i, card])) return
game.draft = undefined
if ($('government').open) $('government').close('seated')
if (game.sel?.kind === 'cards') closeCards()
}

const draftNow = (c) => {
const now = c.slots.map(([, card]) => card), base = `${c.government}:${now}`
if (!game.draft || game.base !== base) {
game.draft = [...now]
game.swap = -1
}
game.base = base
return now
}

const changed = (now) => game.draft.filter((card, i) => card !== now[i]).length

const isNew = (i) => culture().new.cards.includes(i) && !game.passed.has(`seen:${i}`)

const takes = (c, now, slot, card) => slot >= 0 && (c.free || now[slot] < 0 && !now.includes(card)) && fits(c.slots[slot][0], card)

const shut = (c, now, card) => !c.slots.some(([kind], i) => (c.free || now[i] < 0) && fits(kind, card)) || !c.free && now.includes(card)

const face = (i, values) => {
const rule = game.rules.cards[i], total = cardNow(i)
return fill(`${values.as ?? 'card'}${values.off ? '-off' : ''}`, { b: i, kind: rule.kind[0], name: rule.name, text: rule.text, tip: `${rule.text}${total ? `\n${total}` : ''}`, ...values, mood: `${values.mood}${rule.dark ? ' k-shade' : ''}${isNew(i) ? ' fresh' : ''}` })
}

const holder = (c, now, i) => {
const row = c.slots[i][0], card = game.draft[i], rule = game.rules.cards[card]
return fill('holder', {
b: i, kind: ['m', 'e', 'w'][row], mood: `${!c.free && now[i] >= 0 ? ' shut' : ''}${game.swap >= 0 && takes(c, now, i, game.swap) ? ' lit' : ''}`, pressed: String(i === game.slot && (narrow.matches || c.free || now[i] < 0)), name: ['Military', 'Economic', 'Wildcard'][row], icon: slotSigns[row],
card: rule ? fill('laid', { b: card, mood: (rule.dark ? ' k-shade' : '') + (card === now[i] ? '' : ' changed'), kind: rule.kind[0], name: rule.name, text: rule.text }) : '',
})
}

const place = (slot, card) => {
const was = game.draft.indexOf(card)
if (was >= 0) game.draft[was] = -1
game.draft[slot] = card
game.swap = -1
game.slot = -1
}
