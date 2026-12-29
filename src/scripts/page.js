// Pages change without reloading: run `setup` on each page shown and its return value before leaving it.
export function onPage(setup) {
  let live = false
  let undo
  const start = () => { if (!live) { live = true; undo = setup() } }
  document.addEventListener('astro:page-load', start)
  document.addEventListener('astro:before-swap', () => { live = false; undo?.(); undo = undefined })
  start()
}
