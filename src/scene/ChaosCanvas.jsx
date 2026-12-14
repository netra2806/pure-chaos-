import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, AdaptiveEvents, Preload } from '@react-three/drei'
import * as THREE from 'three'
import ChromeSculpture from './ChromeSculpture'
import OrbitShards from './OrbitShards'
import LightRig from './LightRig'
import CameraRig from './CameraRig'
import { chaosState } from '../lib/chaosState'

/**
 * The WebGL layer. Mounted once, fixed behind the DOM content, so it survives
 * section changes without re-creating the GL context.
 */
export default function ChaosCanvas({ reducedMotion = false, isTouch = false }) {
  const dpr = reducedMotion || isTouch ? [1, 1.25] : [1, 1.85]

  return (
    <Canvas
      dpr={dpr}
      frameloop="always"
      camera={{ position: [0, 0.2, 4.5], fov: 42, near: 0.1, far: 60 }}
      gl={{
        antialias: !isTouch,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
      }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.08
        scene.matrixWorldAutoUpdate = true
        chaosState.ready = true
      }}
      onError={(error) => {
        console.warn('[PURE CHAOS] Canvas error:', error)
      }}
    >
      <Suspense fallback={null}>
        <LightRig reducedMotion={reducedMotion} />
        <CameraRig baseZ={4.5} />
        <ChromeSculpture reducedMotion={reducedMotion} />
        <OrbitShards reducedMotion={reducedMotion} count={isTouch ? 5 : 7} />
        <Preload all />
      </Suspense>
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />
    </Canvas>
  )
}
