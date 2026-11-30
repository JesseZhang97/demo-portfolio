export type RasterMode = 0 | 1 | 2

export type RasterState = {
  lx: number
  ly: number
  mode: RasterMode
  held: boolean
}

let snapshot: RasterState = { lx: 0.15, ly: 0.2, mode: 0, held: false }

export function getRaster(): RasterState {
  return snapshot
}

export function writeRaster(partial: Partial<RasterState>) {
  snapshot = { ...snapshot, ...partial }
}

export const MODE_LABEL = ["Bayer dither", "ASCII type", "One-bit type"] as const
