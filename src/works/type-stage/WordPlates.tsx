import { useMemo, useRef } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import {
  Color,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  Plane,
  Raycaster,
  Vector2,
  Vector3,
} from "three"
import { getEnter } from "./enterBus"
import { getFocus } from "./focusBus"
import { clearPlate, writePlate } from "./plateBus"
import { getWordRects } from "./rectBus"

const plane = new Plane(new Vector3(0, 0, 1), 0)
const raycaster = new Raycaster()
const ndc = new Vector2()
const hit = new Vector3()

function project(
  cx: number,
  cy: number,
  width: number,
  height: number,
  camera: Parameters<typeof raycaster.setFromCamera>[1],
): Vector3 | null {
  ndc.set((cx / width) * 2 - 1, -(cy / height) * 2 + 1)
  raycaster.setFromCamera(ndc, camera)
  return raycaster.ray.intersectPlane(plane, hit)
}

function Plate({ id }: { id: string }) {
  const mesh = useRef<Mesh>(null)
  const rim = useRef<Mesh>(null)
  const ready = useRef(false)
  const paper = useMemo(() => new Color("#efe6d8"), [])
  const ink = useMemo(() => new Color("#221e1a"), [])
  const copper = useMemo(() => new Color("#b5683a"), [])
  const soft = useMemo(() => new Color("#d9a078"), [])
  const body = useMemo(() => new Color("#221e1a"), [])
  const edge = useMemo(() => new Color("#b5683a"), [])
  const { size, camera } = useThree()

  useFrame((_, delta) => {
    const node = mesh.current
    const lip = rim.current
    if (!node || !lip) return
    const rect = getWordRects()[id]
    if (!rect) {
      ready.current = false
      node.visible = false
      lip.visible = false
      clearPlate(id)
      return
    }

    const under = rect.top + rect.height + Math.min(18, Math.max(10, rect.height * 0.08))
    const midHit = project(rect.cx, under, size.width, size.height, camera)
    const mid = midHit ? midHit.clone() : null
    const leftHit = project(rect.left, under, size.width, size.height, camera)
    const left = leftHit ? leftHit.clone() : null
    const rightHit = project(rect.left + rect.width, under, size.width, size.height, camera)
    const right = rightHit ? rightHit.clone() : null
    if (!mid || !left || !right) {
      node.visible = false
      lip.visible = false
      return
    }

    const focus = getFocus()
    const active = focus.id === id
    const held = active && focus.held
    const enter = getEnter()
    const width = Math.max(0.22, Math.abs(right.x - left.x) + 0.08)
    const thickness = held ? 0.034 : active ? 0.026 : 0.022
    const depth = held ? 0.4 : active ? 0.32 : 0.26
    const lift = held ? 0.05 : active ? 0.022 : 0.0
    const x = mid.x
    const y = Math.max(0.028, mid.y - thickness * 0.5 + lift)
    const z = -depth * 0.35

    if (!ready.current) {
      node.position.set(x, y, z)
      node.scale.set(width, thickness, depth)
      lip.position.set(x, y + thickness * 0.42, z)
      lip.scale.set(width + 0.012, thickness * 0.28, depth + 0.012)
      ready.current = true
    } else {
      node.position.x = MathUtils.damp(node.position.x, x, 10, delta)
      node.position.y = MathUtils.damp(node.position.y, y, 7, delta)
      node.position.z = MathUtils.damp(node.position.z, z, 7, delta)
      node.scale.x = MathUtils.damp(node.scale.x, width, 9, delta)
      node.scale.y = MathUtils.damp(node.scale.y, thickness, 8, delta)
      node.scale.z = MathUtils.damp(node.scale.z, depth, 8, delta)
      lip.position.x = node.position.x
      lip.position.y = node.position.y + node.scale.y * 0.42
      lip.position.z = node.position.z
      lip.scale.x = MathUtils.damp(lip.scale.x, width + 0.012, 9, delta)
      lip.scale.y = MathUtils.damp(lip.scale.y, thickness * 0.28, 8, delta)
      lip.scale.z = MathUtils.damp(lip.scale.z, depth + 0.012, 8, delta)
    }

    node.visible = enter > 0.08
    lip.visible = enter > 0.08
    node.rotation.x = MathUtils.damp(node.rotation.x, held ? -0.04 : 0, 6, delta)
    lip.rotation.x = node.rotation.x

    body.copy(ink).lerp(paper, active ? 0.35 : 0.12)
    edge.copy(copper).lerp(soft, held ? 0.55 : active ? 0.28 : 0)
    const mat = node.material as MeshPhysicalMaterial
    const lipMat = lip.material as MeshPhysicalMaterial
    mat.color.copy(body)
    mat.emissive.copy(copper)
    mat.emissiveIntensity = (active ? (held ? 0.28 : 0.14) : 0.03) * enter
    mat.metalness = active ? 0.28 : 0.16
    mat.roughness = active ? 0.38 : 0.52
    lipMat.color.copy(edge)
    lipMat.emissive.copy(edge)
    lipMat.emissiveIntensity = (active ? (held ? 0.55 : 0.28) : 0.08) * enter

    writePlate({ id, x: node.position.x, y: node.position.y + node.scale.y, z: node.position.z })
  })

  return (
    <group>
      <mesh ref={mesh} scale={[0.2, 0.02, 0.24]} receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial
          color={ink}
          roughness={0.52}
          metalness={0.16}
          clearcoat={0.18}
          clearcoatRoughness={0.4}
          emissive={copper}
          emissiveIntensity={0}
        />
      </mesh>
      <mesh ref={rim} scale={[0.21, 0.006, 0.25]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial
          color={copper}
          roughness={0.32}
          metalness={0.55}
          emissive={copper}
          emissiveIntensity={0.08}
        />
      </mesh>
    </group>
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
