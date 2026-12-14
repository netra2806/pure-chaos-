import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { chaosState } from '../lib/chaosState'

const CHROME = new THREE.Color('#eef2f5')
const LIME = new THREE.Color('#c9ff16')
const BLOOD = new THREE.Color('#ff4a17')

/**
 * Orbiting debris around the chrome sculpture. Chrome satellites plus two acid
 * accents. They accelerate with the pointer and are flung outwards as the hero
 * scroll-transition dissolves the scene.
 */
export default function OrbitShards({ reducedMotion = false, count = 7 }) {
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(0.16, reducedMotion ? 1 : 2), [
    reducedMotion,
  ])
  const group = useRef(null)
  const shards = useRef([])

  const config = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2
        return {
          angle,
          radius: 2.15 + (i % 3) * 0.42,
          yOffset: Math.sin(i * 2.1) * 0.85,
          speed: 0.16 + (i % 4) * 0.055,
          tilt: (i % 5) * 0.22 - 0.44,
          scale: 0.55 + ((i * 7) % 5) * 0.16,
          spin: 0.4 + (i % 5) * 0.3,
          color: i % 5 === 1 ? LIME : i % 7 === 3 ? BLOOD : CHROME,
        }
      }),
    [count],
  )

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const p = chaosState.progress
    const spin = reducedMotion ? 0.15 : 1

    if (group.current) {
      group.current.rotation.z = THREE.MathUtils.damp(
        group.current.rotation.z,
        chaosState.smooth.y * 0.25,
        3,
        dt,
      )
      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        -chaosState.smooth.y * 0.3 + p * 0.5,
        3,
        dt,
      )
    }

    shards.current.forEach((mesh, i) => {
      if (!mesh) return
      const c = config[i]
      const a = c.angle + t * c.speed * spin + chaosState.smooth.x * 0.55
      const radius = c.radius * (1 + p * 1.5)
      const targetX = Math.cos(a) * radius
      const targetZ = Math.sin(a) * radius * 0.62
      const targetY = c.yOffset * (1 + p * 1.2) + Math.sin(t * 0.7 + i) * 0.14
      mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, 3.5, dt)
      mesh.position.y = THREE.MathUtils.damp(mesh.position.y, targetY, 3.5, dt)
      mesh.position.z = THREE.MathUtils.damp(mesh.position.z, targetZ, 3.5, dt)
      mesh.rotation.x += dt * c.spin * spin
      mesh.rotation.y += dt * (c.spin * 0.7 + 0.12) * spin
      mesh.scale.setScalar(c.scale * (1 + p * 0.45))
      const mat = mesh.material
      if (mat) mat.opacity = Math.max(0, 1 - p * 1.05)
    })
  })

  return (
    <group ref={group}>
      {config.map((c, i) => (
        <mesh
          key={`shard-${i}`}
          ref={(node) => {
            shards.current[i] = node
          }}
          geometry={geometry}
          scale={c.scale}
        >
          <meshStandardMaterial
            color={c.color}
            metalness={c.color === CHROME ? 1 : 0.65}
            roughness={c.color === CHROME ? 0.08 : 0.42}
            envMapIntensity={1.5}
            emissive={c.color === CHROME ? '#000000' : c.color}
            emissiveIntensity={c.color === CHROME ? 0 : 0.35}
            transparent
            opacity={1}
          />
        </mesh>
      ))}
    </group>
  )
}
