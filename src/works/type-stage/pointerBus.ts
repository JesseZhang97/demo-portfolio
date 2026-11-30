export type PointerSnapshot = {
  x: number
  y: number
  nx: number
  ny: number
  inside: boolean
}

let snapshot: PointerSnapshot = {
  x: 0,
  y: 0,
  nx: 0,
  ny: 0,
  inside: false,
}

const listeners = new Set<() => void>()

export function getPointer(): PointerSnapshot {
  return snapshot
}

export function subscribePointer(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function writePointer(next: PointerSnapshot) {
  snapshot = next
  listeners.forEach((listener) => listener())
}

export function pointerFromEvent(
  event: Pick<PointerEvent, "clientX" | "clientY">,
  inside: boolean,
  width: number,
  height: number,
): PointerSnapshot {
  const x = event.clientX
  const y = event.clientY
  return {
    x,
    y,
    nx: width > 0 ? (x / width) * 2 - 1 : 0,
    ny: height > 0 ? -((y / height) * 2 - 1) : 0,
    inside,
  }
}
