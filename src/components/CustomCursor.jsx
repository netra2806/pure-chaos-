import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { chaosState } from '../lib/chaosState'

const STATE_CLASS = {
  link: 'is-hover',
  drag: 'is-drag',
  text: 'is-text',
}

/**
 * Custom circular cursor.
 *
 * - Two-layer ring + dot with different smoothing for a liquid trailing feel.
 * - Magnetic behaviour: elements marked `data-magnetic` are pulled towards the
 *   pointer (GSAP quickTo setters, safe to call every frame) *and* the ring is
 *   pulled towards the element.
 * - Stateful: hovering links, the 3D subject area or text switches the visual
 *   language (colour, size, stroke style).
 */
export default function CustomCursor() {
  const rootRef = useRef(null)
  const ringRef = useRef(null)
  const dotRef = useRef(null)
  const labelRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const ring = ringRef.current
    const dot = dotRef.current
    const label = labelRef.current
    if (!root || !ring || !dot) return undefined

    document.body.classList.add('has-custom-cursor')

    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const ringPos = { ...pointer }
    const dotPos = { ...pointer }
    const magnetic = { el: null, cx: 0, cy: 0, setters: null }
    const tweenCache = new Map()

    let stateClass = ''
    let visible = false
    let rafId = 0

    const getSetters = (el) => {
      if (!tweenCache.has(el)) {
        tweenCache.set(el, {
          x: gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' }),
        })
      }
      return tweenCache.get(el)
    }

    const setState = (next, labelText) => {
      if (next !== stateClass) {
        if (stateClass) root.classList.remove(stateClass)
        if (next) root.classList.add(next)
        stateClass = next
      }
      if (labelRef.current) {
        label.textContent = labelText ?? ''
        root.classList.toggle('is-visible', Boolean(labelText))
      }
    }

    const onPointerMove = (event) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      if (!visible) {
        visible = true
        root.classList.remove('is-hidden')
        ringPos.x = pointer.x
        ringPos.y = pointer.y
        dotPos.x = pointer.x
        dotPos.y = pointer.y
      }
    }

    const onPointerOver = (event) => {
      const target = event.target
      if (!(target instanceof Element)) return

      const interactive = target.closest('[data-cursor]')
      const magneticEl = target.closest('[data-magnetic]')

      if (interactive) {
        const kind = interactive.getAttribute('data-cursor') || 'link'
        setState(STATE_CLASS[kind] ?? 'is-hover', interactive.getAttribute('data-cursor-label'))
        chaosState.hover = true
      } else {
        setState('', null)
        chaosState.hover = false
      }

      if (magneticEl && magneticEl !== magnetic.el) {
        const rect = magneticEl.getBoundingClientRect()
        magnetic.el = magneticEl
        magnetic.cx = rect.left + rect.width / 2
        magnetic.cy = rect.top + rect.height / 2
        magnetic.setters = getSetters(magneticEl)
      } else if (!magneticEl && magnetic.el) {
        const el = magnetic.el
        const setters = magnetic.setters
        magnetic.el = null
        magnetic.setters = null
        if (setters) {
          setters.x(0)
          setters.y(0)
        }
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.5)',
          overwrite: 'auto',
        })
      }
    }

    const onPointerDown = () => root.classList.add('is-down')
    const onPointerUp = () => root.classList.remove('is-down')
    const onPointerLeave = () => {
      visible = false
      root.classList.add('is-hidden')
    }

    const render = () => {
      rafId = requestAnimationFrame(render)

      // Magnetic pull: ring leans towards the target element centre.
      let ringTargetX = pointer.x
      let ringTargetY = pointer.y
      if (magnetic.el) {
        const dx = magnetic.cx - pointer.x
        const dy = magnetic.cy - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance < 180) {
          const pull = 1 - distance / 180
          ringTargetX = pointer.x + dx * pull * 0.42
          ringTargetY = pointer.y + dy * pull * 0.42
        }
        // Element magnetism: follow the pointer with damping + clamp.
        const offsetX = gsap.utils.clamp(-16, 16, (pointer.x - magnetic.cx) * 0.28)
        const offsetY = gsap.utils.clamp(-16, 16, (pointer.y - magnetic.cy) * 0.28)
        magnetic.setters?.x(offsetX)
        magnetic.setters?.y(offsetY)
      }

      ringPos.x += (ringTargetX - ringPos.x) * 0.16
      ringPos.y += (ringTargetY - ringPos.y) * 0.16
      dotPos.x += (pointer.x - dotPos.x) * 0.42
      dotPos.y += (pointer.y - dotPos.y) * 0.42

      const speed = Math.min(
        Math.hypot(pointer.x - ringPos.x, pointer.y - ringPos.y) / 260,
        1,
      )
      const stretch = 1 + speed * 0.42
      const squish = 1 - speed * 0.22
      const angle = (Math.atan2(pointer.y - ringPos.y, pointer.x - ringPos.x) * 180) / Math.PI

      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) rotate(${angle}deg) scale(${stretch}, ${squish})`
      dot.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`
      }
    }

    root.classList.add('is-hidden')
    rafId = requestAnimationFrame(render)

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerover', onPointerOver, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    document.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('blur', onPointerLeave)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerover', onPointerOver)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('blur', onPointerLeave)
      document.body.classList.remove('has-custom-cursor')
    }
  }, [])

  return (
    <div ref={rootRef} className="cursor is-hidden" aria-hidden>
      <div ref={ringRef} className="cursor__ring" />
      <div ref={dotRef} className="cursor__dot" />
      <div ref={labelRef} className="cursor__label" />
    </div>
  )
}
