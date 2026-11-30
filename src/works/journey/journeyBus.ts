import type { SeasonId } from "./seasons"

export type JourneyState = {
  season: SeasonId
  playing: boolean
  progress: number
  held: boolean
}

let snapshot: JourneyState = {
  season: "autumn",
  playing: false,
  progress: 0,
  held: false,
}

export function getJourney(): JourneyState {
  return snapshot
}

export function writeJourney(partial: Partial<JourneyState>) {
  snapshot = { ...snapshot, ...partial }
}
