import { mount } from 'svelte'
import './theme.css'
import App from './App.svelte'

/**
 * Sets `--standalone` to 1 in an iPhone home-screen app and 0 in a Safari tab.
 * Returns whether it is a home-screen app.
 * In a home-screen app iOS 26 sometimes makes the fixed area (`100dvh`) shorter than the
 * screen (`100lvh`) by the status bar height, so `bottom: 0` floats above the real edge.
 * Styles multiply the live `100lvh - 100dvh` by this, because the shortfall comes and goes
 * while the app runs; in a Safari tab the two differ with the toolbar and must be left alone.
 */
function setStandalone(): boolean {
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  document.documentElement.style.setProperty('--standalone', standalone ? '1' : '0')
  return standalone
}

/**
 * Wakes a home-screen app that started with the short fixed area (see `setStandalone`).
 * iOS only recomputes it once the page is scrollable and has scrolled, which the first
 * swipe does; this does the same by hand: a page 1px too tall, scrolled down and back.
 * Until then fixed layers near the bottom are cut off by the short area.
 * Waits a frame first, so it measures the layout iOS settled on rather than one mid-resume.
 *
 * Args:
 *   why: what triggered the check, kept in the wake log.
 */
function wakeViewport(why: string): void {
  requestAnimationFrame(() => wakeIfShort(why))
}

// set while a wake is scrolling, so the resizes it causes don't start another
let waking = false

function wakeIfShort(why: string): void {
  if (waking) return
  const probe = document.createElement('div')
  probe.style.cssText = 'position: fixed; visibility: hidden; height: 100lvh'
  document.body.append(probe)
  const full = probe.getBoundingClientRect().height
  probe.remove()
  const before = window.innerHeight
  if (before >= full) return
  waking = true
  document.body.style.minHeight = '101lvh'
  window.scrollTo(0, 1)
  setTimeout(() => {
    window.scrollTo(0, 0)
    document.body.style.minHeight = ''
    waking = false
    logWake(why, before, window.innerHeight)
  }, 300)
}

/**
 * Keeps the last 10 wakes in `localStorage` under `wakeLog`, to check on the phone whether
 * the wake ran when the pill was hidden. Temporary, remove once the bug stays fixed.
 *
 * Args:
 *   why: what triggered the wake.
 *   before: `innerHeight` before the wake.
 *   after: `innerHeight` after it.
 */
function logWake(why: string, before: number, after: number): void {
  try {
    const log: unknown[] = JSON.parse(localStorage.getItem('wakeLog') ?? '[]')
    log.push({ t: new Date().toISOString(), why, before, after })
    localStorage.setItem('wakeLog', JSON.stringify(log.slice(-10)))
  } catch {
    // storage can be unavailable, the log is only a debugging aid
  }
}

const app = mount(App, {
  target: document.getElementById('app')!,
})

if (setStandalone()) {
  wakeViewport('load')
  // after a long idle iOS resumes the app instead of reloading it, and it can come back short too
  addEventListener('pageshow', (e) => {
    if (e.persisted) wakeViewport('pageshow')
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') wakeViewport('visible')
  })
  // on a cold start iOS can shrink the area after the load check has passed, which resizes the page
  addEventListener('resize', () => wakeViewport('resize'))
}

export default app
