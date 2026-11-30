import { Canvas } from "@react-three/fiber"
import { ACESFilmicToneMapping, SRGBColorSpace } from "three"
import { BrewScene } from "./BrewScene"

export function BrewCanvas({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Canvas
      className="brew-canvas"
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: 28, position: [0.9, 1.35, 3.6], near: 0.1, far: 40 }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.06
        gl.outputColorSpace = SRGBColorSpace
      }}
    >
      <color attach="background" args={["#161310"]} />
      <fog attach="fog" args={["#161310", 6, 16]} />
      <BrewScene reducedMotion={reducedMotion} />
    </Canvas>
  )
}
