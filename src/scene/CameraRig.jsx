import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { chaosState } from '../lib/chaosState'

/**
 * Pointer parallax + scroll dolly for the default camera. Also pushes the
 * camera forward and upward as the hero disintegrates, setting up the
 * transition into the remainder of the experience.
 */
export default function CameraRig({ baseZ = 4.5 }) {
  const { camera } = useThree()
  const target = new THREE.Vector3()

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const p = THREE.MathUtils.clamp(chaosState.progress, 0, 1)
    const s = chaosState.smooth

    const targetX = s.x * 0.5
    const targetY = 0.16 + s.y * 0.34 - p * 0.1
    const targetZ = baseZ + p * 1.45

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 2.6, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 2.6, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 2.2, dt)

    target.set(0, p * 0.35, 0)
    camera.lookAt(target)
  })

  return null
}
