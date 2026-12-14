import { useEffect, useState } from 'react'
import { detectTouch } from '../lib/chaosState'

/** True on touch / coarse-pointer devices where a custom cursor makes no sense. */
export function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(() =>
    typeof window === 'undefined' ? false : detectTouch(),
  )

  useEffect(() => {
    const onResize = () => setIsTouch(detectTouch())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return isTouch
}

export default useIsTouchDevice
