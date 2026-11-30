import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import gsap from "gsap"
import { motion } from "motion/react"
import { writeEnter } from "./enterBus"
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

const ease = [0.16, 1, 0.3, 1] as const

export function TypeStagePage() {
  const root = useRef<HTMLElement>(null)
  const nodes = useRef<Record<string, HTMLElement | null>>({})
  const cursor = useRef<HTMLDivElement>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const [held, setHeld] = useState(false)
  const [pointerOn, setPointerOn] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    writeEnter(reducedMotion ? 1 : 0)
    if (reducedMotion) return
    const state = { value: 0 }
    const tween = gsap.to(state, {
      value: 1,
      duration: 1.92,
      ease: "cubic-bezier(0.16, 1, 0.3, 1)",
      onUpdate() {
        writeEnter(state.value)
      },
      onComplete() {
        writeEnter(1)
      },
    })
    return () => {
      tween.kill()
    }
  }, [reducedMotion])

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
    const mark = cursor.current
    if (mark) {
      mark.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
    }
    setPointerOn(inside)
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

      <div
        ref={cursor}
        className={
          "stage-cursor" +
          (pointerOn ? " is-on" : "") +
          (focus ? " is-over" : "") +
          (held ? " is-held" : "")
        }
        aria-hidden="true"
      />

      <div className="stage-dom">
        <motion.header
          className="stage-top"
          initial={reducedMotion ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.96, delay: 0.2, ease }}
        >
          <p className="label">
            <Link to="/">Works</Link>
            <span aria-hidden="true"> / 01</span>
          </p>
          <p className="label stage-zh">字体与舞台</p>
        </motion.header>

        <h1 className="stage-poster">
          {WORDS.map((word, index) => (
            <motion.button
              key={word.id}
              type="button"
              className={
                "display stage-word" +
                (focus === word.id ? " is-focus" : "") +
                (held && focus === word.id ? " is-held" : "") +
                (focus && focus !== word.id ? " is-dim" : "")
              }
              initial={reducedMotion ? false : { opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.96, delay: 0.48 + index * 0.14, ease }}
              ref={(node) => {
                nodes.current[word.id] = node
              }}
              onPointerEnter={() => setFocus(word.id)}
              onPointerLeave={() => {
                if (!held) setFocus(null)
              }}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId)
                setFocus(word.id)
                setHeld(true)
              }}
              onPointerUp={() => setHeld(false)}
              onBlur={() => {
                setHeld(false)
                setFocus(null)
              }}
              onFocus={() => setFocus(word.id)}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") {
                  event.preventDefault()
                  setFocus(word.id)
                  setHeld(true)
                }
              }}
              onKeyUp={(event) => {
                if (event.key === " " || event.key === "Enter") {
                  setHeld(false)
                }
              }}
            >
              {word.text}
            </motion.button>
          ))}
        </h1>

        <motion.footer
          className="stage-foot"
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.96, delay: 1.05, ease }}
        >
          <p className="stage-rubric">
            Type belongs to the room.
            <br />
            Light finds the word.
          </p>
          <p className="label stage-hint">Move. Hold a word.</p>
        </motion.footer>
      </div>
    </main>
  )
}
