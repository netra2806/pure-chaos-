import { useRef } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { chaosState } from '../lib/chaosState'

const MARQUEE_WORDS = [
  'PURE CHAOS®',
  'FALL APART BEAUTIFULLY',
  'LIQUID ANARCHY',
  'NO SAFE GRIDS',
  'CHROME & ACID',
  'ENTROPY IS A DESIGN SYSTEM',
  'DISINTEGRATE WITH INTENT',
  'BREAK THE COMPOSITION',
]

const TELEMETRY = [
  { label: 'Subject state', value: 'LIQUID / UNSTABLE' },
  { label: 'Chaos index', value: '0.9821' },
  { label: 'Reflection type', value: 'CHROME 100%' },
  { label: 'Accent charge', value: 'ACID-LIME ++' },
  { label: 'Render engine', value: 'WEBGL / R3F' },
]

/**
 * The bridge out of the hero. A giant counter-scrolling marquee, telemetry
 * readout and the Phase 02 placeholder.
 *
 * The AGITATE control is wired to the live scene: it injects energy into
 * `chaosState.burst`, which the chrome sculpture reads on the next frame, and
 * fires a lime flash plus a typographic glitch. No fake buttons.
 */
export default function TransitionBand({ reducedMotion = false }) {
  const flashRef = useRef(null)
  const titleRef = useRef(null)

  const agitate = () => {
    chaosState.burst = 1.4

    if (reducedMotion) return

    if (flashRef.current) {
      gsap.fromTo(
        flashRef.current,
        { opacity: 0.62 },
        { opacity: 0, duration: 1.1, ease: 'power2.out' },
      )
    }

    if (titleRef.current) {
      gsap.fromTo(
        titleRef.current,
        { x: 0, y: 0, skewX: 0 },
        {
          x: () => gsap.utils.random(-16, 16),
          y: () => gsap.utils.random(-8, 8),
          skewX: () => gsap.utils.random(-5, 5),
          duration: 0.08,
          repeat: 6,
          yoyo: true,
          ease: 'power1.inOut',
          onComplete: () => gsap.set(titleRef.current, { x: 0, y: 0, skewX: 0 }),
        },
      )
    }
  }

  return (
    <section className="band" id="phase-02" aria-label="Phase 02 transition">
      <div ref={flashRef} className="burst-flash" aria-hidden />

      <div className="band__marquee" aria-hidden>
        {[0, 1].map((copy) => (
          <div className="band__track" key={`track-${copy}`}>
            {MARQUEE_WORDS.map((word) => (
              <span key={`${copy}-${word}`}>{word}</span>
            ))}
          </div>
        ))}
      </div>

      <div className="band__grid">
        <motion.p
          className="band__statement"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          Beautiful things happen when things <strong>fall apart</strong>. The hero subject survives
          as liquid chrome — every scroll, every cursor move, every broken composition feeds it.
        </motion.p>

        <div className="band__aside">
          {TELEMETRY.map((row, index) => (
            <motion.div
              className="band__aside-row"
              key={row.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.6, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <span>{row.label}</span>
              <b>{row.value}</b>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="band__next">
        <h2 className="band__next-title" ref={titleRef}>
          Phase <span>02</span>
        </h2>
        <div className="band__next-meta">
          <span className="mono-label">Next sequence: in assembly</span>
          <motion.button
            type="button"
            className="band__cta"
            onClick={agitate}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            data-cursor="link"
            data-cursor-label="Detonate"
            data-magnetic
          >
            <span className="band__cta-dot" />
            Agitate the subject
          </motion.button>
        </div>
      </div>

      <div className="band__end">
        <span>PURE CHAOS® — LIQUID ANARCHY</span>
        <span>PHASE 01 / BUILD COMPLETE</span>
        <span>SCROLL BACK TO RE-FORM</span>
      </div>
    </section>
  )
}
