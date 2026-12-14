import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { chaosState } from '../lib/chaosState'

/**
 * The hero subject: a real WebGL liquid-chrome sculpture.
 *
 * - `IcosahedronGeometry` (high subdivision) gives the organic molten shell.
 * - `MeshDistortMaterial` (a physical material with animated simplex noise
 *   vertex displacement) provides the liquid metal behaviour.
 * - Mouse movement feeds the pointer smoothing, the distortion amount and the
 *   rotation, so the sculpture "agitates" with the cursor.
 * - Scroll progress (`chaosState.progress`) drives scale, rotation, recession
 *   and the disintegration of the outer shell.
 */
export default function ChromeSculpture({ reducedMotion = false }) {
  const root = useRef(null)
  const liquid = useRef(null)
  const core = useRef(null)
  const shell = useRef(null)
  const ringA = useRef(null)
  const ringB = useRef(null)
  const liquidMaterial = useRef(null)
  const shellMaterial = useRef(null)

  const detail = reducedMotion ? 24 : 64

  const liquidGeometry = useMemo(() => new THREE.IcosahedronGeometry(1.45, detail), [detail])
  const coreGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.72, 3), [])
  const shellGeometry = useMemo(() => new THREE.IcosahedronGeometry(2.05, 2), [])
  const ringGeometry = useMemo(() => new THREE.TorusGeometry(1.85, 0.012, 8, 220), [])

  // Always release GPU memory when the scene unmounts.
  useEffect(
    () => () => {
      liquidGeometry.dispose()
      coreGeometry.dispose()
      shellGeometry.dispose()
      ringGeometry.dispose()
    },
    [liquidGeometry, coreGeometry, shellGeometry, ringGeometry],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const { pointer, smooth, reducedMotion: rm, progress } = chaosState

    // --- Pointer smoothing (frame-rate independent) ------------------------
    smooth.x = THREE.MathUtils.damp(smooth.x, pointer.x, 4.5, dt)
    smooth.y = THREE.MathUtils.damp(smooth.y, pointer.y, 4.5, dt)

    // Pointer velocity drives how violently the chrome boils.
    const vel = Math.min(Math.abs(pointer.x - smooth.x) + Math.abs(pointer.y - smooth.y), 1)
    if (!rm) {
      chaosState.velocity = THREE.MathUtils.damp(chaosState.velocity, vel * 12, 6, dt)
    } else {
      chaosState.velocity = 0
    }
    const agitation = Math.min(chaosState.velocity, 1)

    // Externally injected energy (AGITATE control) decays smoothly.
    chaosState.burst = THREE.MathUtils.damp(chaosState.burst, 0, 1.6, dt)
    const burst = chaosState.burst

    // --- Scroll reaction ---------------------------------------------------
    const p = THREE.MathUtils.clamp(progress, 0, 1)
    const targetScale = 1 - p * 0.58
    const targetY = p * 0.85
    const targetZ = -p * 1.35

    // --- Root transform ----------------------------------------------------
    if (root.current) {
      const driftY = rm ? 0 : Math.sin(t * 0.28) * 0.035
      root.current.position.x = THREE.MathUtils.damp(
        root.current.position.x,
        smooth.x * 0.42,
        3.2,
        dt,
      )
      root.current.position.y = THREE.MathUtils.damp(
        root.current.position.y,
        smooth.y * 0.34 + driftY + targetY,
        3.2,
        dt,
      )
      root.current.position.z = THREE.MathUtils.damp(root.current.position.z, targetZ, 3, dt)
      root.current.scale.setScalar(
        THREE.MathUtils.damp(root.current.scale.x, targetScale + burst * 0.09, 3, dt),
      )
    }

    // --- Liquid chrome rotation -------------------------------------------
    if (liquid.current) {
      const baseSpin = rm ? 0 : t * 0.06
      liquid.current.rotation.y = baseSpin + smooth.x * 1.15 + p * Math.PI * 1.6
      liquid.current.rotation.x = -smooth.y * 0.72 + Math.sin(t * 0.2) * 0.08 + p * 0.9
      liquid.current.rotation.z = smooth.x * 0.18 + (rm ? 0 : t * 0.02)
      const wobble = rm ? 0 : Math.sin(t * 1.4) * 0.015
      liquid.current.scale.setScalar(1 + agitation * 0.055 + burst * 0.08 + wobble)
    }

    // --- Material agitation ------------------------------------------------
    if (liquidMaterial.current) {
      const target = reducedMotion ? 0.18 : 0.26 + agitation * 0.42 + burst * 0.5 + p * 0.62
      liquidMaterial.current.distort = THREE.MathUtils.damp(
        liquidMaterial.current.distort ?? target,
        target,
        4,
        dt,
      )
      liquidMaterial.current.speed = reducedMotion ? 0.6 : 1.35 + agitation * 1.4 + burst * 1.6
      liquidMaterial.current.envMapIntensity = 1.55 + Math.sin(t * 0.6) * 0.12
      liquidMaterial.current.opacity = 1 - p * 0.35
    }

    // --- Inner molten core --------------------------------------------------
    if (core.current) {
      core.current.rotation.y = -t * (rm ? 0.05 : 0.24)
      core.current.rotation.x = t * 0.12
      const pulse = rm ? 1 : 1 + Math.sin(t * 1.8) * 0.055 + agitation * 0.09
      core.current.scale.setScalar(pulse * (1 - p * 0.3))
    }

    // --- Wireframe shell: expands and fades as chaos takes over ------------
    if (shell.current && shellMaterial.current) {
      shell.current.rotation.y = -t * (rm ? 0.02 : 0.12) + p * Math.PI
      shell.current.rotation.x = t * 0.05 + p * 0.7
      const expand = 1 + p * 0.55 + agitation * 0.06
      shell.current.scale.setScalar(expand)
      shellMaterial.current.opacity = (0.14 + agitation * 0.1) * (1 - p * 0.75)
    }

    // --- Chrome filaments: wild spin, dissolve on scroll -------------------
    if (ringA.current) {
      ringA.current.rotation.x = 1.15 + Math.sin(t * 0.35) * 0.16 + p * 1.4
      ringA.current.rotation.y = t * (rm ? 0.03 : 0.28) + smooth.x * 0.6
      ringA.current.scale.setScalar(1 + p * 0.35)
    }
    if (ringB.current) {
      ringB.current.rotation.z = Math.PI * 0.32 + Math.cos(t * 0.4) * 0.2 - p * 1.1
      ringB.current.rotation.x = -0.7 + Math.cos(t * 0.22) * 0.25
      ringB.current.rotation.y = -t * (rm ? 0.02 : 0.2)
      ringB.current.scale.setScalar(1.12 + p * 0.5)
    }
  })

  return (
    <group ref={root} dispose={null}>
      {/* Liquid chrome subject */}
      <mesh ref={liquid} geometry={liquidGeometry} castShadow={false} receiveShadow={false}>
        <MeshDistortMaterial
          ref={liquidMaterial}
          color="#dfe5ea"
          metalness={1}
          roughness={0.055}
          envMapIntensity={1.55}
          distort={0.26}
          speed={1.35}
          transparent
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Molten inner core */}
      <mesh ref={core} geometry={coreGeometry}>
        <meshStandardMaterial
          color="#0a0b0c"
          metalness={0.85}
          roughness={0.25}
          emissive="#c9ff16"
          emissiveIntensity={0.28}
        />
      </mesh>

      {/* Wireframe containment shell */}
      <mesh ref={shell} geometry={shellGeometry}>
        <meshBasicMaterial
          ref={shellMaterial}
          color="#c9ff16"
          wireframe
          transparent
          opacity={0.14}
        />
      </mesh>

      {/* Chrome filaments */}
      <mesh ref={ringA} geometry={ringGeometry}>
        <meshStandardMaterial color="#f2f5f8" metalness={1} roughness={0.12} envMapIntensity={1.4} />
      </mesh>
      <mesh ref={ringB} geometry={ringGeometry}>
        <meshStandardMaterial
          color="#ff4a17"
          metalness={0.9}
          roughness={0.3}
          envMapIntensity={1.1}
          emissive="#ff4a17"
          emissiveIntensity={0.15}
        />
      </mesh>
    </group>
  )
}
