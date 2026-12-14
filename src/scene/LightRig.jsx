import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { chaosState } from '../lib/chaosState'

/**
 * Lighting rig.
 *
 * Chrome is 100% reflection driven, so most of the "look" comes from a small
 * procedural studio environment built out of `Lightformer` planes (no HDR file
 * to download). Three coloured point lights then add the acid-lime and
 * blood-orange accents on top of the metal.
 */
export default function LightRig({ reducedMotion = false }) {
  const limeLight = useRef(null)
  const bloodLight = useRef(null)
  const keyLight = useRef(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = chaosState.progress
    const s = chaosState.smooth
    const amp = reducedMotion ? 0 : 1

    if (limeLight.current) {
      limeLight.current.position.x = -3.2 + s.x * 1.4
      limeLight.current.position.z = 2.6 + s.y * 0.9
      limeLight.current.intensity = 26 + p * 42 + Math.sin(t * 0.9) * amp * 4
    }
    if (bloodLight.current) {
      bloodLight.current.position.x = 3.4 + s.x * 1.1
      bloodLight.current.position.z = -1.8 - s.y * 0.8
      bloodLight.current.position.y = -1.2 + p * 1.4
      bloodLight.current.intensity = 18 + p * 34 + Math.cos(t * 0.75) * amp * 3
    }
    if (keyLight.current) {
      keyLight.current.position.x = 1.2 + s.x * 0.9
      keyLight.current.position.y = 3.4 + s.y * 1.2
      keyLight.current.intensity = 60 + p * 30
    }
  })

  return (
    <>
      <ambientLight intensity={0.22} color="#9fb0c0" />
      <hemisphereLight args={['#dfe9f2', '#050505', 0.35]} />

      <pointLight ref={keyLight} position={[1.2, 3.4, 2.2]} intensity={60} color="#ffffff" distance={16} />
      <pointLight ref={limeLight} position={[-3.2, 0.4, 2.6]} intensity={26} color="#c9ff16" distance={14} />
      <pointLight ref={bloodLight} position={[3.4, -1.2, -1.8]} intensity={18} color="#ff4a17" distance={14} />

      {/* Procedural studio environment for the chrome reflections. */}
      <Environment resolution={192} frames={1}>
        <color attach="background" args={['#040404']} />
        <Lightformer
          form="rect"
          intensity={4}
          color="#ffffff"
          position={[0, 4.5, 1.5]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[9, 9, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#cfd8e0"
          position={[-4.4, 0.6, 1.6]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          form="ring"
          intensity={7}
          color="#c9ff16"
          position={[3.6, 1.4, -1.4]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={2.6}
        />
        <Lightformer
          form="ring"
          intensity={5}
          color="#ff4a17"
          position={[-3.2, -2.2, -1.6]}
          rotation={[0, Math.PI / 3, 0]}
          scale={2.2}
        />
        <Lightformer
          form="circle"
          intensity={1.4}
          color="#5f6b78"
          position={[0, -4.4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={7}
        />
      </Environment>
    </>
  )
}
