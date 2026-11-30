import { Canvas } from "@react-three/fiber"
import { StageFloor } from "./StageFloor"
import { StageRig } from "./StageRig"
import { WordPlates } from "./WordPlates"

const WORD_IDS = ["the", "letter", "stands"] as const

export function StageCanvas({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Canvas
      className="stage-canvas"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: 28, position: [0, 2.15, 6.4], near: 0.1, far: 40 }}
    >
      <color attach="background" args={["#161310"]} />
      <fog attach="fog" args={["#161310", 8, 18]} />
      <ambientLight intensity={0.28} color="#efe6d8" />
      <spotLight
        position={[2.8, 6.2, 4.2]}
        angle={0.55}
        penumbra={0.85}
        intensity={2.1}
        color="#efe6d8"
      />
      <spotLight
        position={[-3.5, 3.2, 2.4]}
        angle={0.7}
        penumbra={1}
        intensity={0.7}
        color="#b5683a"
      />
      <StageRig reducedMotion={reducedMotion}>
        <StageFloor />
        <WordPlates ids={[...WORD_IDS]} />
      </StageRig>
    </Canvas>
  )
}
