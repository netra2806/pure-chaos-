import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'
import { useIsTouchDevice } from './hooks/useIsTouchDevice'
import { useWebGLSupport } from './hooks/useWebGLSupport'
import { useLenisScroll } from './hooks/useLenisScroll'
import { useGlobalPointer } from './hooks/useGlobalPointer'
import { setChaosState } from './lib/chaosState'
import Preloader from './components/Preloader'
import CustomCursor from './components/CustomCursor'
import Hero from './components/Hero'
import TransitionBand from './components/TransitionBand'
import CanvasFallback from './components/CanvasFallback'
import SceneErrorBoundary from './components/SceneErrorBoundary'

// Code-split the WebGL bundle: it is by far the heaviest dependency and the page
// must stay interactive while it downloads.
const ChaosCanvas = lazy(() => import('./scene/ChaosCanvas'))

export default function App() {
  const reducedMotion = usePrefersReducedMotion()
  const isTouch = useIsTouchDevice()
  const webglSupported = useWebGLSupport()
  const lenisRef = useLenisScroll(reducedMotion)
  useGlobalPointer(!reducedMotion)

  const [heroReady, setHeroReady] = useState(false)
  const [loaderMounted, setLoaderMounted] = useState(true)

  const handleLoaderComplete = useCallback(() => {
    setHeroReady(true)
    setLoaderMounted(false)
  }, [])

  // Publish capability flags to the render loop.
  useEffect(() => {
    setChaosState({ reducedMotion, isTouch, quality: isTouch ? 0.6 : 1 })
  }, [reducedMotion, isTouch])

  // Lock scrolling behind the preloader (Lenis when active, body class otherwise).
  useEffect(() => {
    const lenis = lenisRef.current
    if (lenis) {
      if (heroReady) lenis.start()
      else lenis.stop()
    }
    document.body.classList.toggle('chaos-locked', !heroReady)
  }, [heroReady, lenisRef])

  const canvasNode = useMemo(() => {
    if (!webglSupported) return <CanvasFallback />
    return (
      <SceneErrorBoundary fallback={<CanvasFallback />}>
        <Suspense fallback={null}>
          <ChaosCanvas reducedMotion={reducedMotion} isTouch={isTouch} />
        </Suspense>
      </SceneErrorBoundary>
    )
  }, [webglSupported, reducedMotion, isTouch])

  return (
    <div className="app">
      {!isTouch && <CustomCursor />}

      <div className="bg-shift" data-bg-shift aria-hidden />
      <div className="canvas-layer">{canvasNode}</div>
      <div className="vignette" aria-hidden />
      <div className="scanlines" aria-hidden />
      <div className="grain" aria-hidden />

      <main>
        <Hero started={heroReady} reducedMotion={reducedMotion} />
        <TransitionBand reducedMotion={reducedMotion} />
      </main>

      <AnimatePresence>
        {loaderMounted && (
          <Preloader reducedMotion={reducedMotion} onComplete={handleLoaderComplete} />
        )}
      </AnimatePresence>
    </div>
  )
}
