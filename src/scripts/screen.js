// The one pixel effect of the site: section entrances, preloader and page changes. Only the duration differs.
// `out` breaks a solid block into pixels and removes it; `in` builds it up. Some pixels flash green.
export function pixels({ width, height, mode = 'out', ms = 980, order = Math.random }) {
  const side = Math.max(48, width / 24)
  const cols = Math.ceil(width / side)
  const rows = Math.max(1, Math.round(height / side))
  const layer = document.createElement('div')
  layer.className = `pixels ${mode}`
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = `--cols:${cols};--rows:${rows};--step:${Math.round(ms * 0.35)}ms`
  for (let i = 0; i < cols * rows; i++) {
    const pixel = document.createElement('i')
    const at = order((i % cols) / cols, Math.floor(i / cols) / rows)
    pixel.style.animationDelay = `${Math.round((at * 0.43 + Math.random() * 0.22) * ms)}ms`
    if (Math.random() < 0.16) pixel.className = Math.random() < 0.3 ? 'solid' : 'soft'
    layer.append(pixel)
  }
  return layer
}

// Over the whole window, under the menu bar and the mascot.
export function screen(mode, ms, order) {
  const layer = pixels({ width: innerWidth, height: innerHeight, mode, ms, order })
  layer.classList.add('pixel-screen', 'go')
  document.documentElement.append(layer)
  // What clears the page always goes away, whatever happens to its animation.
  if (mode === 'out') setTimeout(() => layer.remove(), ms + 120)
  return layer
}
