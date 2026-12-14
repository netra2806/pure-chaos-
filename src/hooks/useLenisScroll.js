import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Boots Lenis smooth scrolling and wires it into the GSAP ticker so that
 * ScrollTrigger and Lenis stay perfectly in sync (single rAF loop, no jitter).
 *
 * When the user prefers reduced motion we skip smoothing entirely and fall back
 * to native scrolling.
 *
 * @param {boolean} reducedMotion
 * @returns {{ current: Lenis | null }} ref to the Lenis instance
 */
export function useLenisScroll(reducedMotion) {
  const lenisRef = useRef(null)

  useEffect(() => {
    if (reducedMotion) return undefined

    const lenis = new Lenis({
      duration: 1.15,
      lerp: 0.09,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      smoothWheel: true,
      syncTouch: false,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })

    lenisRef.current = lenis

    const onScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onScroll)

    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Let ScrollTrigger measure correctly after the DOM has settled.
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 300)

    return () => {
      window.clearTimeout(refreshId)
      gsap.ticker.remove(raf)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  return lenisRef
}

export default useLenisScroll
