import { $, narrow } from './page.js'

const share = (row) => row.height < 120 ? .55 : .75

const rowsOf = (list) => {
const width = list.clientWidth * .3
return [...list.querySelectorAll('*')].map((e) => e.getBoundingClientRect()).filter((r) => r.height >= 36 && r.height < 260 && r.width > width)
}

const cutAt = (rows, y) => rows.filter((r) => r.top < y - 1 && r.bottom > y + 1).sort((a, b) => b.height - a.height)[0]

const seen = (row, y) => (y - row.top) / row.height

const good = (row, y) => row && seen(row, y) > (row.height < 120 ? .4 : .2) && seen(row, y) < .8

const grown = (list) => {
const y = list.getBoundingClientRect().bottom, left = list.scrollHeight - list.clientHeight
if (left < 3) return 0
const rows = rowsOf(list), cut = cutAt(rows, y)
if (good(cut, y)) return 0
const next = cut && seen(cut, y) <= .4 ? cut : rows.filter((r) => r.top >= y - 1 && (!cut || r.top >= cut.bottom - 1)).sort((a, b) => a.top - b.top || b.height - a.height)[0]
const more = next ? next.top + next.height * share(next) - y : left
return more + 24 > left ? left : more
}

const shrunk = (list) => {
const y = list.getBoundingClientRect().bottom
if (list.scrollHeight - list.clientHeight < 3) return 0
const rows = rowsOf(list), cut = cutAt(rows, y)
if (good(cut, y) || (cut && cut.height < 120 && seen(cut, y) > .4 && seen(cut, y) < .92)) return 0
const last = cut && seen(cut, y) >= .8 ? cut : rows.filter((r) => r.bottom <= y + 1 && (!cut || r.bottom <= cut.top + 1)).sort((a, b) => b.bottom - a.bottom || b.height - a.height)[0]
const less = last ? y - last.top - last.height * (last.height < 120 ? .8 : .75) : 0
return less > (last?.height < 120 ? 32 : 64) ? 0 : less
}

const scrolls = (e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)

const peekSide = () => {
const side = $('side'), list = side.querySelector(':scope > .scroll')
if (!narrow.matches || !list) return side.style.removeProperty('--peek')
if (side.classList.contains('full')) {
side.style.setProperty('--peek', '0px')
return trim(list, side)
}
if (list.scrollTop) return
side.style.setProperty('--peek', '0px')
side.style.setProperty('--peek', `${Math.round(Math.max(0, Math.min(96, grown(list))))}px`)
}

const peekScreen = (screen) => {
const lists = [screen, ...screen.querySelectorAll('*')].filter((e) => e.style.getPropertyValue('--peek') || scrolls(e))
for (const list of lists) trim(list, list)
}

const trim = (list, keeper) => {
if (!list.scrollTop) {
list.style.setProperty('--peek', '0px')
keeper.less = narrow.matches && list.clientWidth > innerWidth * .6 && list.clientHeight > 240 && !list.closest('#research') ? Math.round(shrunk(list)) : 0
}
list.style.setProperty('--peek', `${keeper.less ?? 0}px`)
list.classList.toggle('peeks', !!keeper.less)
list.onscroll = () => list.classList.toggle('ended', list.scrollTop + list.clientHeight > list.scrollHeight - 8)
}

const watch = new MutationObserver((changes) => {
if (changes.some((c) => c.target.closest?.('#side'))) peekSide()
for (const screen of new Set(changes.map((c) => c.target.closest?.('dialog[open]')))) if (screen) peekScreen(screen)
})
watch.observe($('side'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] })
for (const screen of document.querySelectorAll('dialog')) watch.observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] })
addEventListener('resize', () => {
peekSide()
for (const screen of document.querySelectorAll('dialog[open]')) peekScreen(screen)
})
