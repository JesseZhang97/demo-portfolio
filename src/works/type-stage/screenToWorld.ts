import { Plane, Raycaster, Vector2, Vector3, type Camera } from "three"

const raycaster = new Raycaster()
const ndc = new Vector2()
const hit = new Vector3()
const floorPlane = new Plane()
const floorNormal = new Vector3(0, 1, 0)

export function setFloorHeight(y: number) {
  floorPlane.setFromNormalAndCoplanarPoint(floorNormal, new Vector3(0, y, 0))
}

export function screenToFloor(
  camera: Camera,
  cx: number,
  cy: number,
  width: number,
  height: number,
  target = hit,
): Vector3 | null {
  ndc.set((cx / width) * 2 - 1, -(cy / height) * 2 + 1)
  raycaster.setFromCamera(ndc, camera)
  const point = raycaster.ray.intersectPlane(floorPlane, target)
  return point
}

setFloorHeight(0)
