export type WordRect = {
  id: string
  left: number
  top: number
  width: number
  height: number
  cx: number
  cy: number
}

type RectMap = Record<string, WordRect>

let snapshot: RectMap = {}

export function getWordRects(): RectMap {
  return snapshot
}

export function sampleWordRects(nodes: Record<string, HTMLElement | null>) {
  const next: RectMap = {}
  for (const [id, node] of Object.entries(nodes)) {
    if (!node) continue
    const box = node.getBoundingClientRect()
    if (box.width < 1 || box.height < 1) continue
    next[id] = {
      id,
      left: box.left,
      top: box.top,
      width: box.width,
      height: box.height,
      cx: box.left + box.width / 2,
      cy: box.top + box.height / 2,
    }
  }
  snapshot = next
}
