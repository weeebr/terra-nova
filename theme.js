let audio, level = .8, woken = -1e9

const types = ['pointerdown', 'pointerup', 'keydown', 'visibilitychange']
const press = (event) => {
if (document.hidden) return audio.pause()
if (/down/.test(event?.type)) woken = audio.paused ? performance.now() : -1e9
audio.play().catch(() => {})
}
const release = () => {
const old = audio
audio = undefined
for (const type of types) document.removeEventListener(type, press, true)
return old
}

export const theme = {
play: () => {
if (audio || localStorage.audio === 'off' || navigator.webdriver) return
audio = new Audio('music-01.ogg')
theme.volume(level)
for (const type of types) document.addEventListener(type, press, true)
press()
},
woke: () => {
const now = performance.now() - woken < 2000
woken = -1e9
return now
},
volume: (to) => {
level = to
if (audio) Object.assign(audio, { volume: Math.min(1, to * .82), muted: !to })
},
take: () => {
const old = audio?.paused === false ? release() : theme.stop()
if (old) Object.assign(old, { volume: 1, muted: false })
return old
},
stop: () => {
if (!audio) return
const old = release()
const fade = setInterval(() => {
old.volume = Math.max(0, old.volume - .06)
if (!old.volume || old.paused) {
clearInterval(fade)
old.pause()
}
}, 40)
},
}
