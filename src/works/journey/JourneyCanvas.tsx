import { Canvas } from "@react-three/fiber"
import { ACESFilmicToneMapping, SRGBColorSpace } from "three"
import { JourneyScene } from "./JourneyScene"
import type { SeasonId } from "./seasons"

export function JourneyCanvas({
  season,
  year,
  reducedMotion,
}: {
  season: SeasonId
  year: number
  reducedMotion: boolean
}) {
  return (
    <Canvas
      className="journey-canvas"
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: 30, position: [1.2, 1.9, 9], near: 0.1, far: 80 }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.14
        gl.outputColorSpace = SRGBColorSpace
      }}
    >
      <color attach="background" args={["#161310"]} />
      <fog attach="fog" args={["#1a1410", 16, 58]} />
      <JourneyScene season={season} year={year} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
