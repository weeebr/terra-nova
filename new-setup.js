import { draw } from './new-rivals.js'
import { $, game } from './page.js'

const radios = ['nation', 'world', 'rivals', 'speed', 'level']
const selects = ['era', 'age', 'temperature', 'rainfall', 'sea', 'resources', 'towns']

export const keptSetup = () => JSON.parse(localStorage.newGame ?? '{}')

export const worldChoices = () => {
const all = game.rules.worlds.map((world, i) => ({ i, name: world.name }))
return all.sort((a, b) => (b.name === 'Great continent') - (a.name === 'Great continent'))
}

export const keepSetup = (part) => {
localStorage.newGame = JSON.stringify({ ...keptSetup(), ...part })
}

export const keepNewForm = () => {
const form = $('new-form')
keepSetup({
...Object.fromEntries([...radios, ...selects].map((name) => [name, form.elements[name].value])),
checks: Object.fromEntries([...form.querySelectorAll('[type=checkbox]')].map((box) => [box.name + box.value, box.checked])),
picks: new FormData(form).getAll('pick'),
more: form.querySelector('details.more').open,
})
}

export const fillNewForm = (suggested) => {
const form = $('new-form'), kept = keptSetup()
const offered = (select, value) => [...select.options].some((option) => option.value === value)
form.reset()
for (const name of radios) if (name in kept) form.elements[name].value = kept[name]
if (Number.isInteger(suggested)) form.elements.nation.value = suggested
for (const name of selects) if (offered(form.elements[name], kept[name])) form.elements[name].value = kept[name]
for (const box of form.querySelectorAll('[type=checkbox]')) box.checked = kept.checks?.[box.name + box.value] ?? box.checked
form.querySelector('details.more').open = !!kept.more
$('pick-rivals').innerHTML = ''
draw()
for (const [at, pick] of [...form.querySelectorAll('[name=pick]')].entries()) if (offered(pick, kept.picks?.[at])) pick.value = kept.picks[at]
draw()
}
