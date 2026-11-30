import { useEffect, useRef, useState } from "react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { writeBrew } from "./brewBus"
import { BrewCanvas } from "./BrewCanvas"
import { WorkHeader } from "../WorkHeader"
import { readReducedMotion } from "../../lib/reducedMotion"
import "./BrewPage.css"

const BEATS = [
  { at: 0.02, kicker: "01", title: "The kettle waits.", note: "A dry bed. A warm kettle. The room is still." },
  { at: 0.18, kicker: "02", title: "Bloom.", note: "The first water wakes the ground. Forty seconds of quiet." },
  { at: 0.38, kicker: "03", title: "The spiral pour.", note: "The stream finds the centre, then the edge, then the centre again." },
  { at: 0.66, kicker: "04", title: "Drawdown.", note: "The kettle steps back. The bed settles. Time does the rest." },
  { at: 0.86, kicker: "05", title: "The cup stands.", note: "The liquor is enough. Drink while it still holds the heat." },
] as const

export function BrewPage() {
  const root = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(readReducedMotion)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    if (reducedMotion) {
      writeBrew(0.5)
      setProgress(0.5)
      return
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.08,
    })

    const onScroll = () => {
      const node = root.current
      if (!node) return
      const max = node.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      writeBrew(p)
      setProgress(p)
    }

    lenis.on("scroll", onScroll)
    onScroll()
    return () => {
      lenis.destroy()
    }
  }, [reducedMotion])

  const active = BEATS.reduce((current, beat, index) => (progress >= beat.at ? index : current), 0)
  const beat = BEATS[active]

  return (
    <main className="brew" ref={root}>
      <div className="brew-pin">
        <BrewCanvas reducedMotion={reducedMotion} />
        <div className="brew-dom">
          <WorkHeader number="02" titleZh="滚动冲煮" />
          <div className="brew-copy" key={beat.kicker}>
            <p className="label brew-kicker">{beat.kicker}</p>
            <h1 className="display brew-title">{beat.title}</h1>
            <p className="brew-note">{beat.note}</p>
          </div>
          <p className="label brew-hint">Scroll the ritual.</p>
        </div>
      </div>
    </main>
  )
}
