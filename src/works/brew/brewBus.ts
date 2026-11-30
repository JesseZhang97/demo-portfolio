export function getBrew(): number {
  return progress
}

export function writeBrew(next: number) {
  progress = Math.min(1, Math.max(0, next))
}

let progress = 0
