// The preloader on arrival and reload: the muted logo fills with its colour, block by block from the
// bottom, as the page loads; then the background breaks away from around it in the site's pixels.
import { screen } from './screen.js'

const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const fromCentre = (x, y) => Math.min(Math.hypot(x - 0.5, y - 0.5) / 0.71, 1)

export async function play(el, onOpen) {
  const top = el.querySelector('.fill')
  const COLS = 10
  const ROWS = 6
  const lag = Array.from({ length: COLS }, (_, i) => ((i * 7) % COLS) / COLS)
  const paint = (p) => {
    const points = ['0% 100%']
    lag.forEach((late, i) => {
      const rows = Math.min(ROWS, Math.floor(p * ROWS + p * late * 1.5))
      const y = 100 - (rows / ROWS) * 100
      points.push(`${(i / COLS) * 100}% ${y}%`, `${((i + 1) / COLS) * 100}% ${y}%`)
    })
    points.push('100% 100%')
    top.style.clipPath = `polygon(${points.join(',')})`
  }
  paint(0)
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((done) => addEventListener('load', done, { once: true }))
  let ready = false
  Promise.race([loaded, wait(1500)]).then(() => { ready = true })
  const started = performance.now()
  await new Promise((done) => {
    const step = () => {
      // Never full before the page is.
      const p = Math.min((performance.now() - started) / 650, ready ? 1 : 0.84)
      paint(p)
      if (p < 1) requestAnimationFrame(step)
      else done()
    }
    step()
  })
  await wait(80)
  screen('out', 520, fromCentre).classList.add('arrival')
  el.classList.add('leaving')
  onOpen?.()
  await wait(560)
}
