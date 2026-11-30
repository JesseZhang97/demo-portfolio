export type PlateFrame = {
  id: string
  x: number
  y: number
  z: number
}

let snapshot: Record<string, PlateFrame> = {}

export function getPlate(id: string): PlateFrame | undefined {
  return snapshot[id]
}

export function writePlate(frame: PlateFrame) {
  snapshot = { ...snapshot, [frame.id]: frame }
}

export function clearPlate(id: string) {
  if (!(id in snapshot)) return
  const next = { ...snapshot }
  delete next[id]
  snapshot = next
}
