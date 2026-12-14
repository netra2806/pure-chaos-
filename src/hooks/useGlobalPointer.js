import { useEffect } from 'react'
import { setChaosPointerFromEvent } from '../lib/chaosState'

/**
 * Global pointer tracking.
 *
 * react-three-fiber already exposes a normalized pointer inside `useFrame`, but
 * we also need pointer data before the canvas exists (preloader) and on touch
 * devices where the pointer only moves while dragging. This keeps the liquid
 * sculpture reacting in every situation.
 */
export function useGlobalPointer(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return undefined

    const onPointerMove = (event) => setChaosPointerFromEvent(event.clientX, event.clientY)
    const onTouchMove = (event) => {
      const touch = event.touches?.[0]
      if (touch) setChaosPointerFromEvent(touch.clientX, touch.clientY)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [enabled])
}

export default useGlobalPointer
