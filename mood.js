import { fill, game } from './page.js'

const sources = ['Palace', 'Luxuries', 'Districts and buildings', 'Wonders', 'Policies and government', 'Beliefs', 'War weariness', 'Empty treasury']
const faces = ['M5 9.2q3 4 6 0z', 'M4.8 9.5q3.2 3 6.4 0', 'M5.2 10.6h5.6', 'M5 11.4q3-2.6 6 0', 'M5 11.6q3-3.4 6 0', 'M5 11.8q3-4 6 0', 'M5 12q3-4.6 6 0z']

const signed = (v) => v > 0 ? `+${v}` : `−${-v}`

export const moodEffect = (mood) => {
const { growth, yields } = game.rules.moods[mood]
const parts = [growth <= -100 ? 'growth stops' : growth && `growth ${signed(growth)}%`, yields && `all yields but food ${signed(yields)}%`, mood === game.rules.moods.length - 1 && 'raiders rise beside the city'].filter(Boolean)
return parts.length ? parts.join(', ') : 'no change'
}

export const moodMark = ({ cheer }, tag = 'span', open = false) => {
const { name } = game.rules.moods[cheer.mood]
return fill(tag === 'button' ? 'mood-button' : 'mood-mark', { mood: cheer.mood, name, held: cheer.held < 0 ? `−${-cheer.held}` : cheer.held, asked: cheer.asked, open: String(open), share: cheer.asked ? Math.max(0, Math.min(1, cheer.held / cheer.asked)) : 1, face: faces[cheer.mood], tip: `${name}: ${moodEffect(cheer.mood)}\n${cheer.held} amenities held, ${cheer.asked} asked` })
}

export const moodSources = (c) => {
const rows = sources.map((name, i) => c.cheer.parts[i] ? fill('mood-row', { name, value: signed(c.cheer.parts[i]) }) : '').join('')
return fill('mood-why', { title: `${game.rules.moods[c.cheer.mood].name}: ${moodEffect(c.cheer.mood)}`, rows: rows || fill('mood-row', { name: 'Nothing gives amenities here', value: '0' }), asked: fill('mood-row', { name: `Asked by ${c.people} ${c.people === 1 ? 'citizen' : 'citizens'}`, value: c.cheer.asked }), tip: 'Luxuries, an Entertainment Complex and some wonders and policies give amenities.' })
}
