let audio, level = .8

const types = ['pointerdown', 'pointerup', 'keydown', 'visibilitychange']
const press = () => document.hidden ? audio.pause() : audio.play().catch(() => {})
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
volume: (to) => {
level = to
if (audio) audio.volume = Math.min(1, to * .82)
},
take: () => {
const old = audio?.paused === false ? release() : theme.stop()
if (old) old.volume = 1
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
