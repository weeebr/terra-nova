{
const find = (id) => document.getElementById(id), home = find('home')
let sounding
const open = () => {
if (/^#(join|sim|case|showroom)/.test(location.hash) || !window.WebAssembly || !window.Worker || sessionStorage.playing) return
const { own, when, line } = JSON.parse(localStorage.menu ?? '{}')
find('home-continue').hidden = !own
find('home-continue').textContent = own ?? ''
find('home-new').classList.toggle('act', !own)
find('home-updated').children[0].textContent = when ?? ''
find('home-updated').children[1].textContent = line ?? ''
document.querySelector('#splash div').hidden = true
home.onclick = (event) => {
const button = event.target.closest('button')
if (!button || home.live && button.dataset.act === 'sound') return
event.stopPropagation()
if (button.dataset.act === 'sound') sounding.then(({ theme }) => theme.woke() || (home.early = button))
else home.early = button
}
home.style.animation = 'none'
home.addEventListener('close', () => { home.style.animation = '' }, { once: true })
home.showModal()
sounding = import('./theme.js').then(async (made) => {
made.theme.volume(+(localStorage.volume ?? .8))
await made.theme.play()
made.drawSound()
return made
})
}
try {
open()
} catch (error) {
console.warn('The main menu waits for the game:', error.message)
}
const begun = performance.now()
Promise.allSettled(['bg-menu.webp', matchMedia('(orientation: portrait), (max-aspect-ratio: 5/4) and (min-height: 641px)').matches ? 'home-lines-tall.webp' : 'home-lines.webp'].map((src) => Object.assign(new Image(), { src }).decode())).then(() => {
home.style.setProperty('--fade', performance.now() - begun < 150 ? '0s' : '.5s')
home.classList.add('painted')
return sounding
}).then((made) => {
if (!made?.theme.blocked()) return
const loud = home.querySelector('.loud')
loud?.classList.add('tell')
setTimeout(() => loud?.classList.remove('tell'), 2000)
})
}
