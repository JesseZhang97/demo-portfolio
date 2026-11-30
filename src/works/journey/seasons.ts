export type SeasonId = "winter" | "spring" | "summer" | "autumn"

export type Season = {
  id: SeasonId
  title: string
  lateTitle: string
  note: string
  months: number[]
}

export const SEASONS: Season[] = [
  {
    id: "winter",
    title: "Winter.",
    lateTitle: "Deep winter.",
    note: "The road is pale. The copper is thin, and the air holds still.",
    months: [12, 1, 2],
  },
  {
    id: "spring",
    title: "Spring.",
    lateTitle: "Late spring.",
    note: "The ground warms first. Light finds the edge of the road.",
    months: [3, 4, 5],
  },
  {
    id: "summer",
    title: "Summer.",
    lateTitle: "High summer.",
    note: "The day sits high. Shadows shrink, and the metal holds the heat.",
    months: [6, 7, 8],
  },
  {
    id: "autumn",
    title: "Autumn.",
    lateTitle: "Late autumn.",
    note: "The sun is low and copper. The road keeps the last of the warmth.",
    months: [9, 10, 11],
  },
]

export function shanghaiNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date())
  const num = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0)
  return { year: num("year"), month: num("month"), day: num("day") }
}

export function seasonFromMonth(month: number): Season {
  return SEASONS.find((season) => season.months.includes(month)) ?? SEASONS[3]
}

export function isLateSeason(month: number, day: number) {
  return day >= 20 || (month === 2 && day >= 15)
}

export function formatDateLine(year: number, month: number, day: number) {
  const label = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  })
  return `${label}.`
}

export function seasonSeed(id: SeasonId, year: number) {
  let hash = year * 73856093
  for (let i = 0; i < id.length; i += 1) hash = (hash ^ id.charCodeAt(i) * 19349663) >>> 0
  return hash
}
