import type { ReactNode } from "react"
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Group, MathUtils, Vector3 } from "three"
import { getFocus } from "./focusBus"
import { getPointer } from "./pointerBus"

const look = new Vector3()

export function StageRig({
  reducedMotion,
  children,
}: {
  reducedMotion: boolean
  children: ReactNode
}) {
  const group = useRef<Group>(null)

  useFrame(({ camera }, delta) => {
    const pointer = getPointer()
    const focus = getFocus()
    const hold = focus.held ? 0.7 : 1
    const targetX = reducedMotion ? 0 : pointer.nx * 0.55 * hold
    const targetY = reducedMotion ? 2.15 : 2.15 + pointer.ny * 0.2
    const targetZ = reducedMotion ? 6.4 : 6.4 - (focus.held ? 0.55 : 0) + Math.abs(pointer.nx) * 0.1

    camera.position.x = MathUtils.damp(camera.position.x, targetX, 3.2, delta)
    camera.position.y = MathUtils.damp(camera.position.y, targetY, 3.2, delta)
    camera.position.z = MathUtils.damp(camera.position.z, targetZ, 3.2, delta)
    look.set(targetX * 0.15, 1.15, 0)
    camera.lookAt(look)

    if (group.current && !reducedMotion) {
      group.current.rotation.y = MathUtils.damp(
        group.current.rotation.y,
        pointer.nx * 0.04,
        3,
        delta,
      )
    }
  })

  return <group ref={group}>{children}</group>
}
