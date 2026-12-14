import { useEffect, useState } from 'react'

/**
 * Feature-detects WebGL so we can render a graceful non-WebGL poster instead of
 * throwing inside react-three-fiber.
 */
function detectWebGL() {
  if (typeof window === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    if (!gl) return false
    const loseContext = gl.getExtension('WEBGL_lose_context')
    if (loseContext) loseContext.loseContext()
    return true
  } catch (error) {
    console.warn('[PURE CHAOS] WebGL detection failed:', error)
    return false
  }
}

export function useWebGLSupport() {
  const [supported, setSupported] = useState(() => detectWebGL())

  useEffect(() => {
    // Re-check once after mount: some browsers report false very early on.
    if (!supported) {
      const id = window.setTimeout(() => setSupported(detectWebGL()), 400)
      return () => window.clearTimeout(id)
    }
    return undefined
  }, [supported])

  return supported
}

export default useWebGLSupport
