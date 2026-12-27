{
const find = (id) => document.getElementById(id), home = find('home')
const open = () => {
if (/^#(join|sim|case|showroom)/.test(location.hash) || !window.WebAssembly || !window.Worker || sessionStorage.playing) return
const { own, when, line } = JSON.parse(localStorage.menu ?? '{}'), level = +(localStorage.volume ?? .8)
const on = localStorage.audio !== 'off' && level > 0, loud = home.querySelector('.loud')
find('home-continue').hidden = !own
find('home-continue').textContent = own ?? ''
find('home-new').classList.toggle('act', !own)
find('home-updated').children[0].textContent = when ?? ''
find('home-updated').children[1].textContent = line ?? ''
loud.querySelector('button').setAttribute('aria-pressed', on)
loud.querySelector('use').setAttribute('href', on ? '#i-sound' : '#i-mute')
loud.querySelector('input').value = on ? level : 0
document.querySelector('#splash div').hidden = true
home.onclick = (event) => {
const button = event.target.closest('button')
if (!button || home.live && button.dataset.act === 'sound') return
home.early = button
event.stopPropagation()
}
home.style.animation = 'none'
home.addEventListener('close', () => { home.style.animation = '' }, { once: true })
home.showModal()
import('./theme.js').then(({ theme }) => {
theme.volume(level)
theme.play()
})
}
try {
open()
} catch (error) {
console.warn('The main menu waits for the game:', error.message)
}
const begun = performance.now()
Promise.allSettled(['bg-menu.webp', matchMedia('(orientation: portrait)').matches ? 'home-lines-tall.webp' : 'home-lines.webp'].map((src) => Object.assign(new Image(), { src }).decode())).then(() => {
home.style.setProperty('--fade', performance.now() - begun < 150 ? '0s' : '.5s')
home.classList.add('painted')
})
}
