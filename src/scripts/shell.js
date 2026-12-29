import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { screen } from './screen.js'
import { play } from './preloader.js'
import { onPage } from './page.js'

gsap.registerPlugin(ScrollTrigger)
const root = document.documentElement
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
let lenis

let tick

function reveal() {
  if (still) return root.classList.remove('motion')
  lenis = new Lenis({ anchors: true })
  lenis.on('scroll', ScrollTrigger.update)
  tick = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  // Headings rise word by word, the rest fades up, as each one enters.
  document.querySelectorAll('[data-words]').forEach((el) => {
    gsap.fromTo(el.querySelectorAll('.word > span'), { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
  })
  ScrollTrigger.batch('[data-reveal]', { start: 'top 94%', once: true, onEnter: (items) => gsap.fromTo(items, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, overwrite: true, clearProps: 'transform' }) })
  document.querySelectorAll('[data-stagger]').forEach((el) => gsap.from(el.children, { opacity: 0, scale: 0.92, duration: 0.5, ease: 'power2.out', stagger: { amount: 0.6, from: 'random' }, scrollTrigger: { trigger: el, start: 'top 85%', once: true } }))
  // Images open like a shutter and drift slower than the page.
  document.querySelectorAll('[data-clip]').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'power4.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } }))
  document.querySelectorAll('[data-parallax] .cover').forEach((img) => gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }))
  document.querySelectorAll('[data-scrub]').forEach((el) => gsap.fromTo(el.children, { opacity: 0.25 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 85%', end: 'center 50%', scrub: true } }))
}

// The cookie banner lives in a shadow root, so the width that keeps it clear of the bar goes in there.
function fitConsent() {
  const shadow = document.getElementById('timskp-consent-host')?.shadowRoot
  if (!shadow) return false
  const style = document.createElement('style')
  style.textContent = '.banner { width: min(440px, calc(100vw - 32px - var(--bar))) }'
  shadow.append(style)
  return true
}

// The preloader has its own file; it only runs on arrival and reload.
const preload = document.querySelector('[data-preload]')
const arriving = root.classList.contains('preloading') && preload
const turning = root.classList.contains('turning')
root.classList.remove('turning')
if (turning) screen('out', 350)

function setup(first) {
  const page = new AbortController()
  const { signal } = page
  const motion = gsap.context(() => {})
  const start = () => motion.add(reveal)
  if (first && arriving) {
    play(preload, () => {
      root.classList.remove('preloading')
      start()
    }).then(() => preload.remove())
  } else start()

  // Links to a place on this page are left to the browser and the smooth scroll.
  document.querySelectorAll('a[href*="#"]').forEach((a) => { if (a.pathname === location.pathname) a.setAttribute('data-astro-reload', '') })
  if (!fitConsent()) addEventListener('load', fitConsent, { signal })

  addEventListener('click', (e) => { if (e.target.closest('[data-tk-faq-trigger], [data-tk-disclosure-trigger]')) setTimeout(() => ScrollTrigger.refresh(), 450) }, { signal })

  // Menu: the bar on the right. Pointing opens it; a click or the keyboard pins it.
  const dock = document.querySelector('[data-dock]')
  const panel = dock?.querySelector('[data-menu]')
  const rail = dock?.querySelector('[data-menu-open]')
  let pinned = false
  let shut = false
  let leaving = 0
  function setMenu(open, pin = false) {
    clearTimeout(leaving)
    pinned = open && pin
    dock.toggleAttribute('data-open', open)
    panel.inert = !open
    rail.setAttribute('aria-expanded', String(open))
    rail.setAttribute('aria-label', open ? rail.dataset.closeLabel : rail.dataset.openLabel)
    if (!open) setLang(false)
  }
  rail?.addEventListener('click', (e) => {
    // Open, however it was opened: one click closes it, and hover waits until the pointer has left.
    shut = dock.hasAttribute('data-open')
    if (shut) return setMenu(false)
    setMenu(true, true)
    // detail is 0 when the keyboard pressed the button.
    if (e.detail === 0) panel.querySelector('a').focus({ preventScroll: true })
  }, { signal })
  dock?.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !shut) setMenu(true, pinned) }, { signal })
  // The pause forgives a pointer that slips out for a moment.
  dock?.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return
    // The theme's cross-fade reads as the pointer leaving: it is checked when the fade ends.
    if (root.classList.contains('theme-switching')) return
    shut = false
    if (!pinned) leaving = setTimeout(() => setMenu(false), 250) }, { signal })
  dock?.addEventListener('focusout', (e) => { if (e.relatedTarget && !dock.contains(e.relatedTarget)) setMenu(false) }, { signal })
  // Where the pointer is, to know after a theme change whether it is still over the menu.
  let pointer
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer = [e.clientX, e.clientY] }, { passive: true, signal })
  let fading = false
  const theme = new MutationObserver(() => {
    const now = root.classList.contains('theme-switching')
    const ended = fading && !now
    fading = now
    if (!ended || pinned || !pointer || !dock?.hasAttribute('data-open')) return
    requestAnimationFrame(() => {
      if (dock.contains(document.elementFromPoint(...pointer))) return
      shut = false
      setMenu(false)
    })
  })
  theme.observe(root, { attributes: true, attributeFilter: ['class'] })
  signal.addEventListener('abort', () => theme.disconnect())
  document.querySelector('[data-menu-scrim]')?.addEventListener('click', () => setMenu(false), { signal })
  panel?.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', () => setMenu(false), { signal }))

  // Language list, as in the library.
  const lang = document.querySelector('[data-lang]')
  function setLang(open) {
    lang.dataset.open = String(open)
    lang.querySelector('[data-lang-open]').setAttribute('aria-expanded', String(open))
  }
  lang?.querySelector('[data-lang-open]').addEventListener('click', () => setLang(lang.dataset.open !== 'true'), { signal })
  addEventListener('click', (e) => { if (lang && !lang.contains(e.target)) setLang(false) }, { signal })
  lang?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('timlib-locale', a.dataset.locale) } catch {} }, { signal }))
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    if (lang?.dataset.open === 'true') return setLang(false)
    if (dock?.hasAttribute('data-open')) { setMenu(false); rail.focus() }
  }, { signal })

  // The line on the bar fills as the page is read. Smooth scroll moves the real scroll position, so this follows it.
  const progress = document.querySelector('[data-progress]')
  function paintProgress() {
    const max = root.scrollHeight - innerHeight
    if (progress) progress.style.transform = `scaleY(${max > 0 ? Math.min(scrollY / max, 1) : 0})`
  }
  // The name on the bar is that of the section crossing the middle of the screen.
  const sectionBox = document.querySelector('[data-section]')
  const sectionNames = JSON.parse(sectionBox?.dataset.names || '{}')
  const sections = [...document.querySelectorAll('main section[id]')].filter((s) => sectionNames[s.id])
  function paintSection() {
    const current = sections.findLast((s) => s.getBoundingClientRect().top <= innerHeight / 2) ?? sections[0]
    const old = sectionBox?.lastElementChild
    const name = current && sectionNames[current.id]
    if (!name || !old || old.textContent === name) return
    const next = old.cloneNode(true)
    next.firstElementChild.textContent = name
    sectionBox.querySelectorAll(':scope > span').forEach((el) => el !== old && el.remove())
    if (still) return old.replaceWith(next)
    sectionBox.append(next)
    const timing = { duration: 450, easing: 'cubic-bezier(.76, 0, .24, 1)', fill: 'both' }
    next.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], timing)
    old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], timing).onfinish = () => old.remove()
  }
  addEventListener('scroll', paintSection, { passive: true, signal })
  addEventListener('resize', paintSection, { signal })
  paintSection()
  addEventListener('scroll', paintProgress, { passive: true, signal })
  addEventListener('resize', paintProgress, { signal })
  const sizes = new ResizeObserver(paintProgress)
  sizes.observe(document.body)

  // Lock the page behind a panel. With smooth scroll, stopping it is enough and the scrollbar stays.
  addEventListener('tk:lock', (e) => {
    if (lenis) e.detail ? lenis.stop() : lenis.start()
    else root.style.overflow = e.detail ? 'hidden' : ''
  }, { signal })

  return () => {
    page.abort()
    motion.revert()
    sizes.disconnect()
    clearTimeout(leaving)
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = undefined
  }
}

let first = true
onPage(() => { const undo = setup(first); first = false; return undo })

// The change of page: the pixels close over the one being left, the next is swapped in under them
// and they open again. The layer lives outside the body, so the swap never touches it.
const HALF = 350
const soon = (promise, ms = 1500) => Promise.race([promise, new Promise((done) => setTimeout(done, ms))])
function ready(next) {
  const art = next.querySelector('img[fetchpriority="high"]')
  if (!art) return document.fonts.ready
  const img = new Image()
  img.sizes = art.getAttribute('sizes') ?? ''
  img.srcset = art.getAttribute('srcset') ?? ''
  img.src = art.getAttribute('src')
  return Promise.all([img.decode().catch(() => {}), document.fonts.ready])
}
let cover
document.addEventListener('astro:before-preparation', (e) => {
  if (still) return
  const load = e.loader
  e.loader = async () => {
    dispatchEvent(new CustomEvent('tk:leave'))
    document.querySelector('[data-dock][data-open] [data-menu-open]')?.click()
    cover?.remove()
    cover = screen('in', HALF)
    const covered = new Promise((done) => setTimeout(done, HALF + 20))
    try {
      await Promise.all([load(), covered])
      await soon(ready(e.newDocument))
    } catch (error) {
      cover.remove()
      throw error
    }
  }
})
document.addEventListener('astro:before-swap', (e) => {
  // The new page arrives with a bare <html>: carry the theme and the motion classes over.
  const next = e.newDocument.documentElement
  next.dataset.theme = root.dataset.theme
  if (!still) next.classList.add('motion', 'internal')
  // Built once by their own scripts, so they travel with us.
  const consent = document.getElementById('timskp-consent-host')
  if (consent) e.newDocument.body.append(consent)
  const toggle = document.querySelector('[data-tk-theme-toggle]')
  const label = e.newDocument.querySelector('[data-tk-theme-toggle]')?.getAttribute('aria-label')
  if (toggle && label) toggle.setAttribute('aria-label', label)
})
document.addEventListener('astro:after-swap', () => {
  if (!cover) return
  cover.remove()
  cover = undefined
  screen('out', HALF)
})
// Back to a page the browser kept: nothing may be left over it.
addEventListener('pageshow', (e) => {
  if (e.persisted) document.querySelectorAll('.pixel-screen').forEach((el) => el.remove())
})
