import { CanvasTexture, LinearFilter, NearestFilter, SRGBColorSpace } from "three"

const GLYPHS = " .:-+*=%#MW&8@Q"

export function makeGlyphAtlas() {
  const cols = 4
  const rows = 4
  const cell = 64
  const canvas = document.createElement("canvas")
  canvas.width = cols * cell
  canvas.height = rows * cell
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("glyph atlas: no 2d context")
  ctx.fillStyle = "#000"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = "#fff"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.font = "600 48px 'Courier New', ui-monospace, monospace"
  for (let i = 0; i < 16; i += 1) {
    const x = (i % cols) * cell + cell / 2
    const y = Math.floor(i / cols) * cell + cell / 2 + 2
    ctx.fillText(GLYPHS[i] ?? "@", x, y)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = LinearFilter
  texture.magFilter = NearestFilter
  texture.needsUpdate = true
  return texture
}
