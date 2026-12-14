/**
 * chaosState
 * ---------------------------------------------------------------------------
 * A tiny module-level mutable store. It is the bridge between the DOM world
 * (GSAP / ScrollTrigger / pointer events) and the WebGL world (react-three-fiber
 * `useFrame`). Using a plain mutable object avoids React re-renders inside the
 * render loop, which keeps the 3D scene at a stable frame rate.
 */

export const chaosState = {
  /** 0 -> 1 progress of the hero scroll transition. */
  progress: 0,
  /** Normalized pointer (-1 -> 1), y is inverted to match 3D space. */
  pointer: { x: 0, y: 0 },
  /** Smoothed pointer, written by the render loop only. */
  smooth: { x: 0, y: 0 },
  /** Absolute pointer velocity, used to drive liquid distortion. */
  velocity: 0,
  /** Injected energy (0 -> ~1.4) fired by the AGITATE control, decays each frame. */
  burst: 0,
  /** True while the cursor hovers an interactive element. */
  hover: false,
  /** Accessibility + device capability flags. */
  reducedMotion: false,
  isTouch: false,
  /** 1 = full quality, < 1 = reduced quality (mobile / slow devices). */
  quality: 1,
  /** Lifecycle flag, flipped when the preloader finishes. */
  ready: false,
}

export function setChaosState(patch) {
  Object.assign(chaosState, patch)
}

/** ScrollTrigger calls this on every frame while the hero is in view. */
export function setChaosProgress(value) {
  chaosState.progress = value
}

/** Fallback pointer pipeline (touch devices / when the canvas has no pointer). */
export function setChaosPointerFromEvent(clientX, clientY) {
  if (typeof window === 'undefined') return
  chaosState.pointer.x = (clientX / window.innerWidth) * 2 - 1
  chaosState.pointer.y = -((clientY / window.innerHeight) * 2 - 1)
}

export function detectTouch() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(hover: none), (pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  )
}
