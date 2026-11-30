import { useEffect, useRef, useState } from "react"
import { MODE_LABEL, writeRaster, type RasterMode } from "./rasterBus"
import { RasterCanvas } from "./RasterCanvas"
import { WorkHeader } from "../WorkHeader"
import "./RasterPage.css"

const NOTES = [
  "The still life is cut into a copper screen. Move the light. Hold to change the grain.",
  "Letters stand in for tone. The table becomes a page.",
  "Only ink, paper, and a thin copper mid. What remains is the silhouette.",
] as const

export function RasterPage() {
  const root = useRef<HTMLElement>(null)
  const [mode, setMode] = useState<RasterMode>(0)
  const holdFrom = useRef(0)

  useEffect(() => {
    writeRaster({ mode })
  }, [mode])

  const setPointer = (event: React.PointerEvent) => {
    const node = root.current
    if (!node) return
    const box = node.getBoundingClientRect()
    const lx = ((event.clientX - box.left) / box.width) * 2 - 1
    const ly = 1 - (event.clientY - box.top) / box.height
    writeRaster({ lx, ly })
  }

  const onDown = (event: React.PointerEvent) => {
    setPointer(event)
    holdFrom.current = performance.now()
    writeRaster({ held: true })
  }

  const onUp = () => {
    writeRaster({ held: false })
    if (performance.now() - holdFrom.current > 280) {
      setMode((current) => ((current + 1) % 3) as RasterMode)
    }
  }

  return (
    <main
      className="raster"
      ref={root}
      onPointerMove={setPointer}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerLeave={onUp}
      onPointerCancel={onUp}
    >
      <RasterCanvas />
      <div className="raster-dom">
        <WorkHeader number="04" titleZh="光栅实验室" />
        <div className="raster-copy" key={mode}>
          <p className="label raster-kicker">0{mode + 1} / {MODE_LABEL[mode]}</p>
          <h1 className="display raster-title">The plate is a page.</h1>
          <p className="raster-note">{NOTES[mode]}</p>
        </div>
        <p className="label raster-hint">Move the light. Hold to cycle the grain.</p>
      </div>
    </main>
  )
}
