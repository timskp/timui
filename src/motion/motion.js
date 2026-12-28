// Scroll and pointer effects for marketing pages. Needs `gsap` and `lenis` installed in the site.
// Attributes: data-reveal ("", "clip"), data-reveal-delay, data-split, data-scrub-words,
// data-parallax="0.1", data-count="123", data-spotlight, data-pan, data-cursor="Label".
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

export function initMotion() {
  const root = document.documentElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  root.dataset.motion = 'ready'
  if (reduce) return root.classList.remove('tk-motion')
  gsap.registerPlugin(ScrollTrigger)

  let lenis = null
  if (fine) {
    lenis = new Lenis({ lerp: 0.11, anchors: { offset: -64 } })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((time) => lenis.raf(time * 1000))
    gsap.ticker.lagSmoothing(0)
  }
  window.tkLenis = lenis

  const start = () => {
    split()
    reveals()
    scrubWords()
    parallax()
    counters()
    ScrollTrigger.refresh()
  }

  // Entrances wait for the preloader to leave.
  if (root.classList.contains('tk-preload')) addEventListener('tk:ready', start, { once: true })
  else start()
  addEventListener('load', () => ScrollTrigger.refresh())

  function split() {
    document.querySelectorAll('[data-split]').forEach((el) => {
      const words = []
      const walk = (node) => {
        ;[...node.childNodes].forEach((child) => {
          if (child.nodeType === 1) return walk(child)
          if (child.nodeType !== 3 || !child.textContent.trim()) return
          const frag = document.createDocumentFragment()
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return
            if (!part.trim()) return frag.append(' ')
            const mask = document.createElement('span')
            mask.className = 'tk-word'
            mask.style.cssText = 'overflow:hidden;vertical-align:top;padding-block:0.06em;margin-block:-0.06em'
            const word = document.createElement('span')
            word.className = 'tk-word'
            word.textContent = part
            mask.append(word)
            words.push(word)
            frag.append(mask)
          })
          child.replaceWith(frag)
        })
      }
      walk(el)
      el.setAttribute('data-shown', '')
      gsap.from(words, {
        yPercent: 110,
        duration: 0.9,
        ease: 'expo.out',
        stagger: 0.045,
        delay: Number(el.dataset.revealDelay || 0),
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      })
    })
  }

  function reveals() {
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      const clip = el.dataset.reveal === 'clip'
      const from = clip ? { clipPath: 'inset(100% 0 0 0)' } : { opacity: 0, y: fine ? 34 : 0 }
      const to = clip ? { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'expo.inOut' } : { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
      gsap.fromTo(el, from, {
        ...to,
        delay: Number(el.dataset.revealDelay || 0),
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onStart: () => el.setAttribute('data-shown', ''),
        onComplete: () => gsap.set(el, { clearProps: 'transform,clipPath' }),
      })
    })
  }

  function scrubWords() {
    document.querySelectorAll('[data-scrub-words]').forEach((el) => {
      const text = el.textContent.trim()
      el.setAttribute('aria-label', text)
      el.textContent = ''
      const words = text.split(/\s+/).map((w) => {
        const span = document.createElement('span')
        span.textContent = w
        span.setAttribute('aria-hidden', 'true')
        el.append(span, ' ')
        return span
      })
      gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 45%', scrub: true } })
    })
  }

  function parallax() {
    if (!fine) return
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const amount = Number(el.dataset.parallax || 0.1) * 100
      gsap.fromTo(el, { yPercent: -amount / 2 }, { yPercent: amount / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  }

  function counters() {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const end = Number(el.dataset.count)
      if (!end) return
      const state = { n: 0 }
      el.textContent = '0'
      gsap.to(state, { n: end, duration: 1.6, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(state.n)), scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
    })
  }
}

/** Pointer effects; safe to call with or without initMotion. */
export function initPointer() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const tag = document.createElement('span')
  tag.className = 'tk-cursor'
  tag.setAttribute('aria-hidden', 'true')
  document.body.append(tag)

  addEventListener(
    'pointermove',
    (event) => {
      const target = event.target instanceof Element ? event.target : null
      const lit = target?.closest('[data-spotlight]')
      if (lit) {
        const box = lit.getBoundingClientRect()
        lit.style.setProperty('--mx', `${event.clientX - box.left}px`)
        lit.style.setProperty('--my', `${event.clientY - box.top}px`)
      }
      const pointed = target?.closest('[data-cursor]')
      if (pointed) tag.textContent = pointed.dataset.cursor
      tag.toggleAttribute('data-on', Boolean(pointed))
      gsap.to(tag, { x: event.clientX + 14, y: event.clientY + 14, duration: 0.35, ease: 'power3.out', overwrite: 'auto' })
    },
    { passive: true },
  )

  // Artwork drifts against the pointer inside its frame.
  document.querySelectorAll('[data-pan]').forEach((frame) => {
    const art = frame.querySelector('img, picture')
    if (!art) return
    gsap.set(art, { scale: 1.08 })
    frame.addEventListener('pointermove', (event) => {
      const box = frame.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width - 0.5
      const y = (event.clientY - box.top) / box.height - 0.5
      gsap.to(art, { xPercent: x * -4, yPercent: y * -4, duration: 0.8, ease: 'power3.out' })
    })
    frame.addEventListener('pointerleave', () => gsap.to(art, { xPercent: 0, yPercent: 0, duration: 0.8, ease: 'power3.out' }))
  })
}
