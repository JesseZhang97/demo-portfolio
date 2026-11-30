import { useEffect, useMemo, useRef, useState } from "react"
import { writeJourney } from "./journeyBus"
import { JourneyCanvas } from "./JourneyCanvas"
import { WorkHeader } from "../WorkHeader"
import { readReducedMotion } from "../../lib/reducedMotion"
import {
  formatDateLine,
  isLateSeason,
  seasonFromMonth,
  SEASONS,
  shanghaiNow,
  type SeasonId,
} from "./seasons"
import "./JourneyPage.css"

export function JourneyPage() {
  const today = useMemo(() => shanghaiNow(), [])
  const initial = useMemo(() => seasonFromMonth(today.month), [today.month])
  const [season, setSeason] = useState<SeasonId>(initial.id)
  const [playing, setPlaying] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(readReducedMotion)
  const hold = useRef<SeasonId | null>(null)
  const raf = useRef(0)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReducedMotion(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    writeJourney({ season, playing, held: Boolean(hold.current) })
  }, [season, playing])

  useEffect(() => {
    if (!playing || reducedMotion) return
    const tick = () => {
      const current = writeProgress(1 / 60 / 18)
      if (current >= 1) {
        setPlaying(false)
        writeJourney({ playing: false, progress: 1 })
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [playing, reducedMotion, season])

  const start = (id: SeasonId) => {
    hold.current = id
    progress = 0
    setSeason(id)
    writeJourney({ season: id, progress: 0, playing: true, held: true })
    setPlaying(true)
  }

  const stopHold = () => {
    hold.current = null
    writeJourney({ held: false })
  }

  const active = SEASONS.find((item) => item.id === season) ?? initial
  const late = season === initial.id && isLateSeason(today.month, today.day)
  const title = late ? active.lateTitle : active.title
  const dateLine = formatDateLine(today.year, today.month, today.day)

  return (
    <main className="journey">
      <JourneyCanvas season={season} year={today.year} reducedMotion={reducedMotion} />
      <div className="journey-dom">
        <WorkHeader number="05" titleZh="生成旅程" />
        <div className="journey-copy">
          <p className="label journey-date">{dateLine}</p>
          <h1 className="display journey-title">{title}</h1>
          <p className="journey-note">{active.note}</p>
          <ul className="journey-seasons">
            {SEASONS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={item.id === season ? "is-on" : undefined}
                  onPointerDown={() => start(item.id)}
                  onPointerUp={stopHold}
                  onPointerLeave={stopHold}
                >
                  {item.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <p className="label journey-hint">Hold a season. The road is generated from the date.</p>
      </div>
    </main>
  )
}

let progress = 0

function writeProgress(delta: number) {
  progress = Math.min(1, progress + delta)
  writeJourney({ progress })
  return progress
}
