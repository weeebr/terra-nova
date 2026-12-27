import { $, fill, game, icon } from './page.js'
import { dedicationDue, showMoment } from './moments.js'

export const dedicationGifts = {
Monumentality: ['A deed for each building finished', 'Builders move 2 further; Builders and Settlers bought 30% cheaper'],
'Free Inquiry': ['A deed for each eureka', 'Eurekas give 10% more; Commercial Hub and Harbour bonus is science too'],
'Pen, Brush and Voice': ['A deed for each inspiration', 'Inspirations give 10% more; each specialty district +1 culture'],
'Reform the Coinage': ['A deed for each trade route sent', 'Routes cannot be cut; every route +3 gold'],
'Heartbeat of Steam': ['2 deeds for each late building', '10% production towards wonders of the age; Campus bonus is production too'],
'To Arms': ['A deed for each unit beaten', 'Soldiers built 15% faster'],
'Sky and Stars': ['A deed for each technology of the latest era', 'Technologies of the latest era 10% cheaper'],
'Hic Sunt Dracones': ['3 deeds for each natural wonder found', 'Ships move 2 further; cities founded across the water from your capital start with 3 more citizens'],
'Automaton Warfare': ['A deed for each unit your Giant Death Robots beat', 'A Giant Death Robot in your capital and Uranium of your own'],
}

export const openAges = (button) => {
if (dedicationDue()) {
button.removeAttribute('popovertarget')
return showMoment(game.state, game.state, true)
}
button.setAttribute('popovertarget', 'ages')
drawAges()
const at = button.getBoundingClientRect(), panel = $('ages')
panel.style.setProperty('--left', `${Math.round(at.left - 8)}px`)
panel.style.setProperty('--top', `${Math.round($('status').getBoundingClientRect().bottom + 6)}px`)
}

const drawAges = () => {
const s = game.state, { ageTurns: span, ageDark, ageGolden } = game.rules.tuning, { age: own, deeds, vows, vowed } = s.nations[0]
const first = s.turn <= span || own === undefined, best = !first && own < 0 ? 'Heroic' : 'Golden'
const next = deeds >= ageGolden ? 2 : deeds >= ageDark ? 1 : 0, missing = [ageDark, ageGolden][next] - deeds
const paths = [['dark', 'Dark', `0\u2013${ageDark - 1}`], ['normal', 'Normal', `${ageDark}\u2013${ageGolden - 1}`], [best.toLowerCase(), best, `${ageGolden}+`]]
const kind = first ? 'normal' : ['dark', 'normal', 'golden', 'heroic'][own + 1]
const chosen = !first && vowed ? (game.rules.dedications ?? []).filter((d, i) => vows >> i & 1) : []
$('ages').innerHTML = fill('ages', {
icon: icon(`age-${kind}`),
name: first ? 'First Age' : `${kind[0].toUpperCase()}${kind.slice(1)} Age`,
turns: span - (s.turn - 1) % span,
next, deeds,
done: Math.min(1, deeds / ageGolden).toFixed(3),
mark: (ageDark / ageGolden).toFixed(3),
goal: next < 2 ? `${missing} to ${paths[next + 1][1]}` : 'Reached',
paths: paths.map(([sign, name, range], i) => fill('ages-path', { icon: icon(`age-${sign}`), name, range, now: i === next })).join(''),
ways: [['m-wonder', 'Wonder', 3], ['m-first-city', 'City', 2], ['bg-era-2', 'First in an era', 2], ['site-village', 'Village', 1], ['site-camp', 'Raider camp', 1], ['m-peace', 'New nation', 1], ['ded-pen-brush-and-voice', 'Inspiration', 1]].map(([art, name, worth]) => fill('ages-deed', { art, name, worth })).join(''),
vows: chosen.map((d) => fill('ages-vow', { name: d.name, art: `ded-${d.name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '')}`, gift: dedicationGifts[d.name]?.[own > 0 ? 1 : 0] ?? '' })).join(''),
})
}
