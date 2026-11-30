export type FocusState = {
  id: string | null
  held: boolean
}

let snapshot: FocusState = { id: null, held: false }

export function getFocus(): FocusState {
  return snapshot
}

export function writeFocus(next: FocusState) {
  snapshot = next
}
