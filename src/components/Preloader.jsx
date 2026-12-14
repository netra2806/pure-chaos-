import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'

const GLYPH_POOL = '▓▒░▚▞◣◢<>/\\_—ΔΣ0197XK'

function scramble(length = 46) {
  let out = ''
  for (let i = 0; i < length; i += 1) {
    out += GLYPH_POOL[Math.floor(Math.random() * GLYPH_POOL.length)]
  }
  return out
}

/**
 * Animated boot sequence: minimal percentage counter, distorted PURE CHAOS
 * typography and a two-blade curtain reveal.
 *
 * @param {object} props
 * @param {(error?: Error) => void} props.onComplete fired when the reveal ends
 * @param {boolean} props.reducedMotion
 */
export default function Preloader({ onComplete, reducedMotion = false }) {
  const rootRef = useRef(null)
  const turbRef = useRef(null)
  const counterRef = useRef(null)
  const barRef = useRef(null)
  const glyphRef = useRef(null)
  const finishedRef = useRef(false)
  const [progress, setProgress] = useState(0)

  // Live SVG turbulence: animates the "distorted typography" of the loader title.
  useEffect(() => {
    if (reducedMotion || !turbRef.current) return undefined
    const tween = gsap.to(turbRef.current, {
      attr: { baseFrequency: 0.028 },
      duration: 1.1,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    })
    return () => tween.kill()
  }, [reducedMotion])

  useEffect(() => {
    const duration = reducedMotion ? 700 : 2500
    const startedAt = performance.now()
    let rafId = 0

    const reveal = () => {
      if (finishedRef.current) return
      finishedRef.current = true

      const timeline = gsap.timeline({
        onComplete: () => onComplete?.(),
      })

      timeline
        .to('[data-loader-content]', {
          yPercent: -12,
          opacity: 0,
          duration: reducedMotion ? 0.25 : 0.55,
          stagger: 0.05,
          ease: 'power3.inOut',
        })
        .to(
          rootRef.current.querySelectorAll('.loader__bar-fill'),
          { opacity: 0, duration: 0.3 },
          '<',
        )
        .to(
          '[data-loader-blade-top]',
          { yPercent: -101, duration: reducedMotion ? 0.35 : 0.95, ease: 'power4.inOut' },
          '>-0.05',
        )
        .to(
          '[data-loader-blade-bottom]',
          { yPercent: 101, duration: reducedMotion ? 0.35 : 0.95, ease: 'power4.inOut' },
          '<',
        )
        .to(rootRef.current, { autoAlpha: 0, duration: 0.25 }, '>-0.15')
    }

    const tick = (now) => {
      const t = Math.min((now - startedAt) / duration, 1)
      // Ease out with a light mechanical stutter that always lands on 100.
      const eased = 1 - Math.pow(1 - t, 2.1)
      const stutter = t < 0.97 ? Math.sin(t * 46) * 1.4 : 0
      const value = t >= 1 ? 100 : Math.min(99, Math.round(eased * 100 + stutter))
      setProgress(value)
      if (glyphRef.current) glyphRef.current.textContent = scramble(46)
      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        rafId = window.setTimeout(reveal, reducedMotion ? 80 : 420)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(rafId)
    }
  }, [onComplete, reducedMotion])

  // Counter / progress bar are driven imperatively to avoid extra renders.
  useEffect(() => {
    if (counterRef.current) {
      counterRef.current.textContent = String(progress).padStart(3, '0')
    }
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${progress / 100})`
    }
  }, [progress])

  return (
    <motion.div
      ref={rootRef}
      className="loader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      role="status"
      aria-live="polite"
      aria-label="Loading PURE CHAOS"
    >
      <div className="loader__noise" aria-hidden />

      {/* SVG displacement filter used by the loader title */}
      <svg width="0" height="0" aria-hidden focusable="false" style={{ position: 'absolute' }}>
        <defs>
          <filter id="chaos-distort" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              ref={turbRef}
              type="fractalNoise"
              baseFrequency="0.012"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="26" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <header className="loader__head" data-loader-content>
        <span className="mono-label">PURE CHAOS&reg; / BOOT SEQUENCE</span>
        <span className="mono-label accent-blood">LIQUID ANARCHY v1.0</span>
      </header>

      <div className="loader__center">
        <h2 className="loader__title" data-loader-content>
          <span>PURE</span>
          <span>
            <em>CHAOS</em>
          </span>
        </h2>
        <p ref={glyphRef} className="loader__glyphs" data-loader-content>
          {scramble(46)}
        </p>
      </div>

      <footer className="loader__foot" data-loader-content>
        <div className="loader__counter">
          <span ref={counterRef}>000</span>
          <sup>% COMPILED</sup>
        </div>
        <span className="mono-label">CALIBRATING CHROME SUBJECT</span>
      </footer>

      <div className="loader__bar" aria-hidden>
        <span ref={barRef} className="loader__bar-fill" />
      </div>

      <div className="loader__blade loader__blade--top" data-loader-blade-top aria-hidden />
      <div className="loader__blade loader__blade--bottom" data-loader-blade-bottom aria-hidden />
    </motion.div>
  )
}
