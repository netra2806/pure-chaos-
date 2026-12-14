import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setChaosProgress } from '../lib/chaosState'

gsap.registerPlugin(ScrollTrigger)

const LABELS = [
  { id: 'fig', className: 'hero__label--tl', text: 'FIG. 001 / LIQUID CHROME SUBJECT', meta: 'REAL-TIME WEBGL' },
  { id: 'axis', className: 'hero__label--tr', text: 'SCROLL AXIS Y', meta: '280 VH' },
  { id: 'gravity', className: 'hero__label--ml', text: 'GRAVITY', meta: 'FAILING' },
  { id: 'temp', className: 'hero__label--mr', text: 'SUBJECT TEMP 6.4K', meta: 'UNSTABLE' },
  { id: 'coord', className: 'hero__label--bl', text: 'COORD 0.00 / 0.00 / ∞', meta: 'SIGNAL LOCKED' },
  { id: 'index', className: 'hero__label--br', text: 'DISINTEGRATION INDEX', meta: 'Δ 0.9821' },
]

/* eslint-disable react/no-array-index-key */
function Letters({ text }) {
  return text
    .split('')
    .map((character, index) => (
      <span className="hero__letter" data-hero-letter key={`${character}-${index}`}>
        {character}
      </span>
    ))
}

/**
 * Hero section.
 *
 * Layout is deliberately asymmetrical: PURE is anchored top-left, CHAOS&reg; is
 * anchored bottom-right, and the WebGL chrome subject floats in the negative
 * space between them. The section is 280svh tall with a sticky viewport so the
 * full scroll distance can be used for the disintegration transition.
 */
export default function Hero({ started = false, reducedMotion = false }) {
  const heroRef = useRef(null)
  const hudValueRef = useRef(null)

  // Initial hidden state (kept out of CSS so a JS failure can never hide content
  // permanently once `started` flips).
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion) return
      gsap.set('[data-hero-letter]', { yPercent: 120, opacity: 0 })
      gsap.set(['[data-hero-subtitle]', '[data-hero-label]', '[data-hero-hud]', '[data-hero-scroll]'], {
        opacity: 0,
      })
      gsap.set('[data-hero-hud-fill]', { scaleX: 0 })
    }, heroRef)
    return () => ctx.revert()
  }, [reducedMotion])

  // Entrance animation, triggered once the preloader curtain has opened.
  useLayoutEffect(() => {
    if (!started) return undefined

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set('[data-hero-letter]', { yPercent: 0, opacity: 1 })
        gsap.set(
          ['[data-hero-subtitle]', '[data-hero-label]', '[data-hero-hud]', '[data-hero-scroll]'],
          { opacity: 1 },
        )
        return
      }

      const timeline = gsap.timeline({ defaults: { ease: 'expo.out' } })
      timeline
        .to(
          '[data-hero-word="pure"] [data-hero-letter]',
          { yPercent: 0, opacity: 1, duration: 1.2, stagger: 0.055 },
          0.1,
        )
        .to(
          '[data-hero-word="chaos"] [data-hero-letter]',
          { yPercent: 0, opacity: 1, duration: 1.2, stagger: 0.055 },
          0.3,
        )
        .fromTo(
          '[data-hero-subtitle]',
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 1 },
          0.72,
        )
        .fromTo(
          '[data-hero-label]',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.07 },
          0.8,
        )
        .to('[data-hero-hud]', { opacity: 1, duration: 0.9 }, 1.05)
        .to('[data-hero-scroll]', { opacity: 1, duration: 0.9 }, 1.15)
    }, heroRef)

    return () => ctx.revert()
  }, [started, reducedMotion])

  // Scroll transition: typography flies apart, HUD drains, statement flares up.
  useLayoutEffect(() => {
    if (reducedMotion) return undefined

    // `.bg-shift` lives outside this section (it is the page-wide background
    // layer), so it is resolved directly instead of through the GSAP scope.
    const bgShift = document.querySelector('[data-bg-shift]')

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          setChaosProgress(self.progress)
          if (hudValueRef.current) {
            hudValueRef.current.textContent = String(Math.round(self.progress * 100)).padStart(3, '0')
          }
        },
      })

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
        },
      })

      timeline
        .to(
          '[data-hero-word="pure"]',
          { yPercent: -95, xPercent: -7, opacity: 0, scaleY: 1.3, duration: 0.55 },
          0,
        )
        .to(
          '[data-hero-word="chaos"]',
          { yPercent: 75, xPercent: 9, opacity: 0, scaleY: 0.78, duration: 0.55 },
          0,
        )
        .to('[data-hero-hud-fill]', { scaleX: 1, duration: 1 }, 0)
        .to('[data-hero-subtitle]', { y: 70, opacity: 0, duration: 0.35 }, 0)
        .to('[data-hero-label]', { y: -44, opacity: 0, duration: 0.35, stagger: 0.04 }, 0)
        .to('[data-hero-scroll]', { opacity: 0, duration: 0.15 }, 0)
        .to('[data-hero-hud]', { opacity: 0, duration: 0.2 }, 0.34)
        .to('[data-hero-reticle]', { opacity: 0, scale: 1.6, duration: 0.3 }, 0.34)
        .fromTo(
          '[data-hero-strike]',
          { opacity: 0, scale: 1.14, yPercent: 8 },
          { opacity: 1, scale: 1, yPercent: 0, duration: 0.34 },
          0.44,
        )
        .to('[data-hero-strike]', { opacity: 0, scale: 0.92, duration: 0.22 }, 0.82)

      if (bgShift) {
        timeline.to(bgShift, { opacity: 1, duration: 0.6 }, 0.28)
      }
    }, heroRef)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section className={`hero${reducedMotion ? ' hero--reduced' : ''}`} id="hero" ref={heroRef}>
      <div className="hero__sticky">
        <div
          className="hero__subject-zone"
          data-interactive
          data-cursor="drag"
          data-cursor-label="AGITATE"
          aria-hidden
        />

        <div className="hero__hud" data-hero-hud>
          <span>SCROLL PROGRESS</span>
          <span className="hero__hud-bar">
            <span className="hero__hud-fill" data-hero-hud-fill />
          </span>
          <span className="hero__hud-value" ref={hudValueRef}>
            000
          </span>
        </div>

        <h1 className="hero__word hero__word--pure" data-hero-word="pure" aria-label="PURE">
          <Letters text="PURE" />
        </h1>

        <p className="hero__word hero__word--chaos" data-hero-word="chaos" aria-label="CHAOS">
          <Letters text="CHAOS" />
          <span className="hero__mark">&reg;</span>
        </p>

        <p className="hero__subtitle" data-hero-subtitle>
          BEAUTIFUL THINGS HAPPEN
          <br />
          WHEN THINGS FALL APART.
          <b>— PURE CHAOS® / LIQUID ANARCHY STUDY 001</b>
        </p>

        <ul className="hero__labels">
          {LABELS.map((label) => (
            <li className={`hero__label ${label.className}`} data-hero-label key={label.id}>
              <span>{label.text}</span>
              <b>{label.meta}</b>
            </li>
          ))}
        </ul>

        <span className="hero__reticle hero__reticle--a" data-hero-reticle aria-hidden />
        <span className="hero__reticle hero__reticle--b" data-hero-reticle aria-hidden />

        <p className="hero__strike" data-hero-strike>
          Beautiful things happen
          <br />
          when things <em>fall apart</em>.
        </p>

        <div className="hero__scroll" data-hero-scroll>
          <span className="hero__scroll-track">
            <span className="hero__scroll-thumb" />
          </span>
          <span>Scroll to disintegrate</span>
        </div>
      </div>
    </section>
  )
}
