import { useEffect, useRef, useState } from "react"
import { writeStory, type StoryBeat } from "./storyBus"
import { StoryCanvas } from "./StoryCanvas"
import { WorkHeader } from "../WorkHeader"
import { readReducedMotion } from "../../lib/reducedMotion"
import "./StoryPage.css"

const COPY: Record<
  StoryBeat,
  { kicker: string; title: string; note: string }
> = {
  road: {
    kicker: "The last lamp",
    title: "The road is still open.",
    note: "Move the light. Hold it if you want the night closer.",
  },
  lamp: {
    kicker: "The last lamp",
    title: "The pool tightens.",
    note: "What you can see is only what you keep.",
  },
  choose: {
    kicker: "Before the climb",
    title: "Stay, or climb.",
    note: "The lamp will not decide for you.",
  },
  stay: {
    kicker: "Stay",
    title: "The lamp holds the road.",
    note: "You keep the warmth. The climb can wait until morning.",
  },
  climb: {
    kicker: "Climb",
    title: "The light goes with you.",
    note: "The road thins. The dark does not follow all the way.",
  },
}

export function StoryPage() {
  const root = useRef<HTMLElement>(null)
  const [beat, setBeat] = useState<StoryBeat>("road")
  const [held, setHeld] = useState(false)
  const reduced = useRef(readReducedMotion())

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      reduced.current = media.matches
    }
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    writeStory({ beat, held })
  }, [beat, held])

  const setPointer = (event: React.PointerEvent) => {
    if ((event.target as HTMLElement).closest("button")) return
    const node = root.current
    if (!node) return
    const box = node.getBoundingClientRect()
    const lx = ((event.clientX - box.left) / box.width) * 2 - 1
    const ly = ((event.clientY - box.top) / box.height) * 2 - 1
    writeStory({ lx, ly: -ly })
  }

  const holdStart = () => {
    setHeld(true)
    if (beat === "road") setBeat("lamp")
  }

  const holdEnd = () => {
    setHeld(false)
    if (beat === "lamp") setBeat("choose")
  }

  const choose = (next: "stay" | "climb") => {
    setBeat(next)
    setHeld(false)
  }

  const copy = COPY[beat]
  const ended = beat === "stay" || beat === "climb"

  return (
    <main
      className="story"
      ref={root}
      onPointerMove={setPointer}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("button")) return
        setPointer(event)
        holdStart()
      }}
      onPointerUp={holdEnd}
      onPointerLeave={holdEnd}
      onPointerCancel={holdEnd}
    >
      <StoryCanvas />
      <div className="story-dom">
        <WorkHeader number="03" titleZh="互动短篇" />
        <div className="story-copy" key={copy.title}>
          <p className="label story-kicker">{copy.kicker}</p>
          <h1 className="display story-title">{copy.title}</h1>
          <p className="story-note">{copy.note}</p>
          {beat === "choose" && (
            <div className="story-fork">
              <button type="button" className="story-choice" onClick={() => choose("stay")}>
                Stay
              </button>
              <button type="button" className="story-choice" onClick={() => choose("climb")}>
                Climb
              </button>
            </div>
          )}
          {ended && (
            <button
              type="button"
              className="story-choice story-again"
              onClick={() => {
                setBeat("road")
                writeStory({ beat: "road", lx: 0, ly: 0.2, held: false })
              }}
            >
              Begin again
            </button>
          )}
        </div>
        {!ended && beat !== "choose" && (
          <p className="label story-hint">Move the lamp. Hold to keep it close.</p>
        )}
      </div>
    </main>
  )
}
