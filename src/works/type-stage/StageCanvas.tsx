import { Canvas } from "@react-three/fiber"
import { ACESFilmicToneMapping, SRGBColorSpace } from "three"
import { Cyclorama } from "./Cyclorama"
import { FollowSpot } from "./FollowSpot"
import { StageFloor } from "./StageFloor"
import { StageRig } from "./StageRig"
import { WordPlates } from "./WordPlates"

const WORD_IDS = ["the", "letter", "stands"] as const

export function StageCanvas({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Canvas
      className="stage-canvas"
      shadows
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      camera={{ fov: 32, position: [0, 1.82, 6.9], near: 0.1, far: 48 }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.08
        gl.outputColorSpace = SRGBColorSpace
      }}
    >
      <color attach="background" args={["#161310"]} />
      <fog attach="fog" args={["#161310", 11, 24]} />
      <hemisphereLight args={["#b9b0a2", "#161310", 0.32]} />
      <ambientLight intensity={0.1} color="#efe6d8" />
      <spotLight
        position={[-4.2, 3.4, 2.8]}
        angle={0.8}
        penumbra={1}
        intensity={4.2}
        color="#b5683a"
        distance={18}
        decay={1.8}
      />
      <FollowSpot reducedMotion={reducedMotion} />
      <StageRig reducedMotion={reducedMotion}>
        <Cyclorama />
        <StageFloor />
        <WordPlates ids={[...WORD_IDS]} />
      </StageRig>
    </Canvas>
  )
}
