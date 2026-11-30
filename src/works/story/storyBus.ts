export type StoryBeat = "road" | "lamp" | "choose" | "stay" | "climb"

export type StoryState = {
  beat: StoryBeat
  lx: number
  ly: number
  held: boolean
}

let snapshot: StoryState = { beat: "road", lx: 0, ly: 0.2, held: false }

export function getStory(): StoryState {
  return snapshot
}

export function writeStory(partial: Partial<StoryState>) {
  snapshot = { ...snapshot, ...partial }
}
