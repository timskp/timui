// Section entrances in pixels: squares of the section's own colour, some flashing green, clear away once
// when the section comes into view. Without script or with reduced motion there is nothing over the content.
import { pixels } from './screen.js'
import { onPage } from './page.js'

const ORDERS = [
  (x, y) => y, // from the top
  (x, y) => x, // from the left
  (x, y) => 1 - y, // from the bottom
  (x, y) => 1 - x, // from the right
  (x, y) => (x + y) / 2, // from a corner
]

onPage(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
  // The hero and the pinned projects keep their own movement.
  const sections = [...document.querySelectorAll('main > section:not(.tk-stage):not(:has(.tk-scenes))')]
  const waiting = new Map()
  const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return
    seen.unobserve(target)
    const layer = waiting.get(target)
    layer.classList.add('go')
    setTimeout(() => layer.remove(), 1100)
  }), { rootMargin: '0px 0px -12% 0px' })

  sections.forEach((section, n) => {
    // What is already on screen (a direct link, a restored position) is never covered.
    const box = section.getBoundingClientRect()
    if (box.top < innerHeight || box.height > innerHeight * 2) return
    const layer = pixels({ width: box.width, height: box.height, order: ORDERS[n % ORDERS.length] })
    layer.classList.add('pixel-layer')
    section.append(layer)
    waiting.set(section, layer)
    seen.observe(section)
  })
  return () => seen.disconnect()
})
