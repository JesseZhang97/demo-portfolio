import { CatmullRomCurve3, Vector3 } from "three"
import { seasonSeed, type SeasonId } from "./seasons"

function mulberry(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let x = Math.imul(t ^ (t >>> 15), 1 | t)
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

export function makeRoad(season: SeasonId, year: number) {
  const rand = mulberry(seasonSeed(season, year))
  const points: Vector3[] = []
  let x = 0
  let z = 0
  let y = 0
  for (let i = 0; i < 14; i += 1) {
    const swing = (rand() - 0.5) * 4.6
    x += swing
    z -= 6.4 + rand() * 2.2
    y += (rand() - 0.45) * 0.55
    y = Math.max(-0.2, Math.min(1.6, y))
    points.push(new Vector3(x, y, z))
  }
  points.unshift(new Vector3(0, 0.05, 4))
  return new CatmullRomCurve3(points, false, "catmullrom", 0.35)
}
