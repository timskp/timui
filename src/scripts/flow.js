import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { onPage } from './page.js'

gsap.registerPlugin(ScrollTrigger)
const root = document.documentElement
onPage(() => {
  if (!document.querySelector('.sec.hero')) return
  const track = document.querySelector('.stage-track')

  const media = gsap.matchMedia()
    media.add('(min-width: 64rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)', () => {
    root.classList.add('flow')

    // The hero opens in layers while the next section climbs over it: the words leave first,
    // the picture grows towards the doorway.
    const next = document.querySelector('.sec.hero ~ section')
    if (next) {
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } })
        .to('.hero-words', { y: () => -innerHeight * 0.35, autoAlpha: 0, duration: 0.6 }, 0)
        .fromTo('.hero-frame', { '--hero-line': 100 }, { '--hero-line': 0, duration: 0.3 }, 0)
        .to('.hero-art img', { scale: 1.6, y: () => -innerHeight * 0.22, transformOrigin: '68% 55%', duration: 1 }, 0)
    }

    if (!track) return () => root.classList.remove('flow')
    const stack = track.querySelector('.stack')
    const panels = [...stack.children]
    const art = (panel) => panel.querySelectorAll('.project-art > img')

    // The stage widens to the edges as it arrives.
    gsap.fromTo(stack, { clipPath: 'inset(10% 8% 0% 8%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: track, start: 'top bottom', end: 'top top', scrub: true } })

    // Then each project rises over the one before it, with its picture and words a step behind.
    const tl = gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: track, start: 'top top', end: 'bottom bottom', scrub: true } })
    panels.slice(1).forEach((panel, i) => {
      const at = i * 1.5 + 0.3
      tl.fromTo(panel, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, at)
        .fromTo(art(panels[i]), { yPercent: 0 }, { yPercent: -12, immediateRender: false }, at)
        .fromTo(art(panel), { yPercent: 14, scale: 1.12 }, { yPercent: 0, scale: 1 }, at)
        .fromTo(panel.querySelector('.project-copy').children, { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06 }, at + 0.25)
    })
    tl.set({}, {}, '+=0.3')

    // Keyboard: a control in a covered project brings that project up.
    const show = (e) => {
      const i = panels.indexOf(e.target.closest('.project'))
      if (i < 0 || !e.target.matches(':focus-visible')) return
      const top = track.getBoundingClientRect().top + scrollY
      const at = i ? ((i - 1) * 1.5 + 1.3) / tl.duration() : 0
      scrollTo(0, top + at * (track.offsetHeight - innerHeight))
    }
    stack.addEventListener('focusin', show)

    return () => {
      stack.removeEventListener('focusin', show)
      root.classList.remove('flow')
    }
  })
  return () => media.revert()
})
