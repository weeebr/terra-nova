import { game } from './page.js'

export const priceOf = (u) => u.price > 1 ? game.state.stores?.price ?? u.price : u.price ?? 0

export const storeOf = (name) => game.state.stores?.of[game.rules.resources.findIndex((r) => r.name === name)]

export const flowOf = ([, gain, units, plants]) => [gain && `+${gain}`, units + plants && `−${units + plants}`].filter(Boolean).join(' ') || '+0'

export const costOf = (u) => {
const price = priceOf(u), held = storeOf(u.resource)
if (!price || !held) return ''
const have = `(${held[0]} held, ${flowOf(held)})`
return u.burns ? `${price} ${u.resource}, ${u.burns} a turn ${have}` : `${price} ${u.resource} ${have}`
}
