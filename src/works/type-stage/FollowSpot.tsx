import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, Object3D, SpotLight } from "three"
import { getEnter } from "./enterBus"
import { getFocus } from "./focusBus"
import { getPlate } from "./plateBus"
import { getPointer } from "./pointerBus"

export function FollowSpot({ reducedMotion }: { reducedMotion: boolean }) {
  const light = useRef<SpotLight>(null)
  const target = useRef<Object3D>(null)

  useFrame((_, delta) => {
    const spot = light.current
    const aim = target.current
    if (!spot || !aim) return
    if (spot.target !== aim) {
      spot.target = aim
    }
    aim.updateMatrixWorld()

    const pointer = getPointer()
    const focus = getFocus()
    const plate = focus.id ? getPlate(focus.id) : undefined
    const enter = getEnter()

    let x = pointer.nx * 2.2
    let y = 1.15
    let z = pointer.ny * 0.8
    if (plate) {
      x = plate.x
      y = plate.y + 0.15
      z = plate.z
    }
    if (reducedMotion) {
      x = 0
      y = 1.2
      z = 0
    }

    aim.position.x = MathUtils.damp(aim.position.x, x, 4.2, delta)
    aim.position.y = MathUtils.damp(aim.position.y, y, 4.2, delta)
    aim.position.z = MathUtils.damp(aim.position.z, z, 4.2, delta)

    const intensity = (focus.held ? 36 : focus.id ? 24 : 15) * enter
    const angle = focus.held ? 0.28 : focus.id ? 0.4 : 0.55
    spot.intensity = MathUtils.damp(spot.intensity, intensity, 3.6, delta)
    spot.angle = MathUtils.damp(spot.angle, angle, 3.2, delta)
    spot.position.x = MathUtils.damp(spot.position.x, (plate ? plate.x : x) * 0.35 + 0.9, 2.2, delta)
    spot.position.z = MathUtils.damp(spot.position.z, 4.1, 2.2, delta)
  })

  return (
    <>
      <spotLight
        ref={light}
        position={[0.9, 6.6, 4.1]}
        angle={0.55}
        penumbra={0.92}
        intensity={0}
        color="#efe6d8"
        castShadow
        shadow-mapSize={1024}
        shadow-bias={-0.00025}
        distance={28}
        decay={1.7}
      />
      <object3D ref={target} position={[0, 1.2, 0]} />
    </>
  )
}
