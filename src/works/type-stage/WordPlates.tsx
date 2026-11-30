import { useMemo, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Color, MathUtils, Mesh, Plane, Raycaster, Vector2, Vector3 } from "three"
import { getFocus } from "./focusBus"
import { getWordRects } from "./rectBus"

const plane = new Plane(new Vector3(0, 0, 1), 0)
const raycaster = new Raycaster()
const ndc = new Vector2()
const point = new Vector3()

function project(
  cx: number,
  cy: number,
  width: number,
  height: number,
  camera: Parameters<typeof raycaster.setFromCamera>[1],
): Vector3 | null {
  ndc.set((cx / width) * 2 - 1, -(cy / height) * 2 + 1)
  raycaster.setFromCamera(ndc, camera)
  return raycaster.ray.intersectPlane(plane, point)
}

type PlateProps = { id: string }

function Plate({ id }: PlateProps) {
  const mesh = useRef<Mesh>(null)
  const paper = useMemo(() => new Color("#efe6d8"), [])
  const copper = useMemo(() => new Color("#b5683a"), [])
  const color = useMemo(() => new Color("#efe6d8"), [])
  const { size, camera } = useThree()

  useFrame((_, delta) => {
    const node = mesh.current
    if (!node) return
    const rect = getWordRects()[id]
    if (!rect) {
      node.visible = false
      return
    }

    const center = project(rect.cx, rect.cy, size.width, size.height, camera)
    const right = project(rect.left + rect.width, rect.cy, size.width, size.height, camera)
    const bottom = project(rect.cx, rect.top + rect.height, size.width, size.height, camera)
    if (!center || !right || !bottom) {
      node.visible = false
      return
    }

    const w = Math.max(0.01, Math.abs(right.x - center.x) * 2 * 1.08)
    const h = Math.max(0.01, Math.abs(bottom.y - center.y) * 2 * 1.28)
    node.visible = true
    node.position.set(center.x, center.y, -0.04)

    const focus = getFocus()
    const active = focus.id === id
    const lift = active ? (focus.held ? 0.14 : 0.08) : 0
    const depth = 0.03 + (active ? 0.05 : 0)
    const targetY = center.y + lift * 0.15
    node.position.y = MathUtils.damp(node.position.y, targetY, 8, delta)
    node.position.z = MathUtils.damp(node.position.z, -0.04 - lift, 8, delta)
    node.scale.x = MathUtils.damp(node.scale.x || w, w, 10, delta)
    node.scale.y = MathUtils.damp(node.scale.y || h, h, 10, delta)
    node.scale.z = MathUtils.damp(node.scale.z || depth, depth, 10, delta)

    color.copy(paper).lerp(copper, active ? 0.55 : 0.08)
    const material = node.material
    if (material && "color" in material) {
      ;(material as { color: Color }).color.copy(color)
      if ("emissive" in material) {
        ;(material as { emissive: Color }).emissive.copy(copper).multiplyScalar(active ? 0.18 : 0.02)
      }
    }
  })

  return (
    <mesh ref={mesh} scale={[0.01, 0.01, 0.03]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={paper}
        roughness={0.55}
        metalness={0.08}
        emissive={copper}
        emissiveIntensity={0.04}
      />
    </mesh>
  )
}

export function WordPlates({ ids }: { ids: string[] }) {
  return (
    <group>
      {ids.map((id) => (
        <Plate key={id} id={id} />
      ))}
    </group>
  )
}
