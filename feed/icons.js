document.documentElement.style.visibility = 'hidden'
void (async () => {
  const tries = +(sessionStorage.healed ?? 0)
  if (tries > 3) { document.documentElement.style.visibility = ''; return }
  sessionStorage.healed = tries + 1
  const held = await navigator.serviceWorker?.getRegistration('/terra-nova/').catch(() => null)
  if (held) await Promise.race([new Promise((done) => setTimeout(done, 20000)), held.update().catch(() => {}).then(() => new Promise((done) => {
    const fresh = held.installing ?? held.waiting
    if (!fresh) return done()
    fresh.onstatechange = () => { if (fresh.state === 'activated') done() }
  }))])
  location.reload()
})()
