import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { writeFocus } from "./focusBus"
import { pointerFromEvent, writePointer } from "./pointerBus"
import { sampleWordRects } from "./rectBus"
import { StageCanvas } from "./StageCanvas"
import "./TypeStagePage.css"

const WORDS = [
  { id: "the", text: "The" },
  { id: "letter", text: "letter" },
  { id: "stands", text: "stands." },
] as const

export function TypeStagePage() {
  const root = useRef<HTMLElement>(null)
  const nodes = useRef<Record<string, HTMLElement | null>>({})
  const [focus, setFocus] = useState<string | null>(null)
  const [held, setHeld] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    writeFocus({ id: focus, held })
  }, [focus, held])

  useEffect(() => {
    let frame = 0
    const tick = () => {
      sampleWordRects(nodes.current)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const setPointer = (event: React.PointerEvent, inside: boolean) => {
    const node = root.current
    if (!node) return
    const box = node.getBoundingClientRect()
    writePointer(pointerFromEvent(event.nativeEvent, inside, box.width, box.height))
  }

  return (
    <main
      className="stage"
      ref={root}
      onPointerMove={(event) => setPointer(event, true)}
      onPointerEnter={(event) => setPointer(event, true)}
      onPointerLeave={(event) => {
        setPointer(event, false)
        setHeld(false)
        setFocus(null)
      }}
    >
      <StageCanvas reducedMotion={reducedMotion} />

      <div className="stage-dom">
        <header className="stage-top">
          <p className="label">
            <Link to="/">Works</Link>
            <span aria-hidden="true"> / 01</span>
          </p>
          <p className="label stage-zh">字体与舞台</p>
        </header>

        <h1 className="stage-poster">
          {WORDS.map((word) => (
            <button
              key={word.id}
              type="button"
              className={
                "display stage-word" +
                (focus === word.id ? " is-focus" : "") +
                (focus && focus !== word.id ? " is-dim" : "")
              }
              ref={(node) => {
                nodes.current[word.id] = node
              }}
              onPointerEnter={() => setFocus(word.id)}
              onPointerLeave={() => {
                if (!held) setFocus(null)
              }}
              onPointerDown={() => {
                setFocus(word.id)
                setHeld(true)
              }}
              onPointerUp={() => setHeld(false)}
              onBlur={() => {
                setHeld(false)
                setFocus(null)
              }}
              onFocus={() => setFocus(word.id)}
            >
              {word.text}
            </button>
          ))}
        </h1>

        <footer className="stage-foot">
          <p className="stage-rubric">Type belongs to the room. Light finds the word.</p>
          <p className="label stage-hint">Move. Hold a word.</p>
        </footer>
      </div>
    </main>
  )
}
