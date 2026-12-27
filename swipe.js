import { drawHint, drawNews } from './panels.js'
import { endMoment } from './moments.js'
import { game } from './page.js'

let held = null

const cardAt = (target) => {
const card = target.closest?.('#moment, #studied, #news, #hint')
return card && !(card.id === 'moment' && game.moment?.picks) && card
}

const dismiss = (card) => {
if (card.id === 'hint') {
if (game.hint) game.hint.left = 0
return drawHint()
}
if (card.id !== 'news') return endMoment()
for (const [, , , text] of game.news) game.dropped.add(text)
game.error = ''
game.allNews = false
drawNews()
}

const slide = (card, x, y) => {
card.style.transform = `translate(${x}px, ${y}px)`
card.style.opacity = Math.max(.2, 1 - Math.hypot(x, y) / 260)
}

document.addEventListener('touchstart', (e) => {
const card = e.touches.length === 1 && cardAt(e.target)
const { clientX: x, clientY: y } = e.touches[0]
held = card ? { card, x, y, dx: 0, dy: 0, at: e.timeStamp } : null
}, { passive: true })

document.addEventListener('touchmove', (e) => {
if (!held) return
const { clientX, clientY } = e.touches[0], dx = clientX - held.x, dy = Math.min(0, clientY - held.y)
const long = held.card.matches('.stage, .open')
if (!held.way) {
if (Math.hypot(clientX - held.x, clientY - held.y) < 8) return
held.way = Math.abs(dx) >= Math.abs(clientY - held.y) ? 'x' : long || clientY > held.y ? null : 'y'
if (!held.way || !e.cancelable) return (held = null)
}
e.preventDefault()
Object.assign(held, held.way === 'x' ? { dx } : { dy })
slide(held.card, held.dx, held.dy)
}, { passive: false })

const drop = (e) => {
const last = held
held = null
if (!last?.way) return
const { card, dx, dy, at } = last, far = Math.abs(dx || dy), gone = e.type === 'touchend' && (far > 72 || far > 24 && far / (e.timeStamp - at) > .5)
const move = card.animate([{}, gone ? { transform: `translate(${Math.sign(dx) * innerWidth}px, ${Math.sign(dy) * 240}px)`, opacity: 0 } : { transform: 'none', opacity: 1 }], { duration: 160, easing: 'ease-out' })
move.onfinish = () => {
card.style.transform = card.style.opacity = ''
if (gone) dismiss(card)
}
}
document.addEventListener('touchend', drop)
document.addEventListener('touchcancel', drop)
