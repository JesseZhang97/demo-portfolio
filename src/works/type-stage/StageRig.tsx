import type { ReactNode } from "react"
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Group, MathUtils, Vector3 } from "three"
import { getEnter } from "./enterBus"
import { getFocus } from "./focusBus"
import { getPlate } from "./plateBus"
import { getPointer } from "./pointerBus"

const look = new Vector3()
const HOME = { x: 0, y: 1.82, z: 6.9 }

export function StageRig({
  reducedMotion,
  children,
}: {
  reducedMotion: boolean
  children: ReactNode
}) {
  const group = useRef<Group>(null)

  useFrame(({ camera, clock }, delta) => {
    const pointer = getPointer()
    const focus = getFocus()
    const plate = focus.id ? getPlate(focus.id) : undefined
    const enter = getEnter()
    const breath = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.32) * 0.03

    const hold = focus.held ? 1 : 0
    const targetX = reducedMotion ? 0 : pointer.nx * (0.42 - hold * 0.18)
    const targetY = reducedMotion ? HOME.y : HOME.y + pointer.ny * 0.14 + breath
    const targetZ =
      (reducedMotion ? HOME.z : HOME.z - hold * 0.82 + Math.abs(pointer.nx) * 0.08) +
      (1 - enter) * 0.9

    camera.position.x = MathUtils.damp(camera.position.x, targetX, 3.1, delta)
    camera.position.y = MathUtils.damp(camera.position.y, targetY, 3.1, delta)
    camera.position.z = MathUtils.damp(camera.position.z, targetZ, 2.8, delta)

    const lookX = (plate && !reducedMotion ? plate.x : targetX) * 0.22
    const lookY = plate && !reducedMotion ? MathUtils.lerp(1.05, plate.y, 0.35) : 1.05
    look.set(lookX, lookY, 0)
    camera.lookAt(look)

    if (group.current && !reducedMotion) {
      group.current.rotation.y = MathUtils.damp(
        group.current.rotation.y,
        pointer.nx * 0.035,
        2.8,
        delta,
      )
      group.current.rotation.x = MathUtils.damp(
        group.current.rotation.x,
        -pointer.ny * 0.018,
        2.8,
        delta,
      )
    }
  })

  return <group ref={group}>{children}</group>
}
