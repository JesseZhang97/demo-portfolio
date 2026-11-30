import { useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import {
  ACESFilmicToneMapping,
  Group,
  MathUtils,
  ShaderMaterial,
  SRGBColorSpace,
  SpotLight,
  Vector3,
} from "three"
import { getStory } from "./storyBus"

const ink = "#161310"

const floorVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const floorFrag = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  uniform vec3 uPool;
  uniform float uTight;
  void main() {
    vec3 inkC = vec3(0.086, 0.075, 0.063);
    vec3 ink2 = vec3(0.133, 0.118, 0.102);
    vec3 copperC = vec3(0.710, 0.408, 0.227);
    vec3 paperC = vec3(0.937, 0.902, 0.847);
    float road = 1.0 - smoothstep(0.52, 0.7, abs(vWorld.x));
    vec3 col = mix(inkC, ink2, road);
    float line = 0.0;
    line += 1.0 - smoothstep(0.012, 0.02, abs(abs(vWorld.x) - 0.52));
    float dash = step(0.45, fract(vWorld.z * 0.18));
    line *= mix(1.0, dash, 0.0);
    col = mix(col, copperC, line * 0.85);
    float d = length(vWorld.xz - uPool.xz);
    float pool = smoothstep(2.6 - uTight * 1.1, 0.15, d) * (0.55 + uTight * 0.25);
    col = mix(col, mix(copperC, paperC, 0.55), pool);
    float fogZ = smoothstep(-18.0, 4.0, vWorld.z);
    col = mix(inkC, col, fogZ);
    gl_FragColor = vec4(col, 1.0);
  }
`

function Floor() {
  const material = useRef<ShaderMaterial>(null)
    useFrame((_, delta) => {
    const story = getStory()
    if (!material.current) return
    const x = story.lx * 1.8
    const z = -story.ly * 3.5
    const current = material.current.uniforms.uPool.value as { x: number; y: number; z: number }
    current.x = MathUtils.damp(current.x, x, 5, delta)
    current.z = MathUtils.damp(current.z, z, 5, delta)
    const tight = story.held || story.beat === "stay" || story.beat === "climb"
    material.current.uniforms.uTight.value = MathUtils.damp(
      material.current.uniforms.uTight.value,
      tight ? 1 : 0,
      3,
      delta,
    )
  })

  const uniforms = useMemo(
    () => ({
      uPool: { value: new Vector3(0, 0, 0.2) },
      uTight: { value: 0 },
    }),
    [],
  )

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
      <planeGeometry args={[28, 44, 1, 1]} />
      <shaderMaterial
        ref={material}
        args={[{ uniforms, vertexShader: floorVert, fragmentShader: floorFrag }]}
      />
    </mesh>
  )
}

function Lamp() {
  const light = useRef<SpotLight>(null)
  const body = useRef<Group>(null)

  useFrame((_, delta) => {
    const story = getStory()
    const x = story.lx * 1.8
    const z = -story.ly * 3.5
    const tight = story.held || story.beat === "stay" || story.beat === "climb"
    if (light.current) {
      light.current.position.x = MathUtils.damp(light.current.position.x, x, 5, delta)
      light.current.position.z = MathUtils.damp(light.current.position.z, z + 0.5, 5, delta)
      light.current.angle = MathUtils.damp(light.current.angle, tight ? 0.28 : 0.5, 3, delta)
      light.current.intensity = MathUtils.damp(
        light.current.intensity,
        tight ? 56 : 32,
        3,
        delta,
      )
      light.current.target.position.x = MathUtils.damp(light.current.target.position.x, x, 5, delta)
      light.current.target.position.z = MathUtils.damp(light.current.target.position.z, z, 5, delta)
      light.current.target.updateMatrixWorld()
    }
    if (body.current) {
      body.current.position.x = MathUtils.damp(body.current.position.x, x, 5, delta)
      body.current.position.z = MathUtils.damp(body.current.position.z, z, 5, delta)
      const s = tight ? 1.08 : 1
      body.current.scale.y = MathUtils.damp(body.current.scale.y, s, 4, delta)
    }
  })

  return (
    <>
      <spotLight
        ref={light}
        position={[0, 3.8, 0.5]}
        angle={0.5}
        penumbra={0.85}
        intensity={32}
        color="#efe6d8"
        castShadow
        shadow-mapSize={1024}
        distance={20}
        decay={1.6}
      />
      <group ref={body} position={[0, 0, 0.2]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.035, 0.05, 0.44, 12]} />
          <meshStandardMaterial color="#b5683a" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow>
          <coneGeometry args={[0.16, 0.12, 16, 1, true]} />
          <meshStandardMaterial color="#b5683a" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshStandardMaterial
            color="#efe6d8"
            emissive="#efe6d8"
            emissiveIntensity={1.8}
            roughness={0.2}
          />
        </mesh>
      </group>
    </>
  )
}

function Horizon() {
  return (
    <group>
      <mesh position={[-7.5, 0, -22]} scale={[1.4, 0.55, 1.2]} receiveShadow>
        <sphereGeometry args={[4.2, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#221e1a" roughness={0.95} />
      </mesh>
      <mesh position={[8.2, 0, -26]} scale={[1.2, 0.45, 1.3]} receiveShadow>
        <sphereGeometry args={[3.6, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color="#1c1814" roughness={0.95} />
      </mesh>
    </group>
  )
}

function Rig() {
  useFrame(({ camera }, delta) => {
    const story = getStory()
    const climb = story.beat === "climb"
    const stay = story.beat === "stay"
    const z = climb ? 4.8 : stay ? 6.2 : 7.1
    const y = climb ? 1.35 : 1.8
    camera.position.x = MathUtils.damp(camera.position.x, story.lx * 0.28, 2.4, delta)
    camera.position.y = MathUtils.damp(camera.position.y, y, 2.4, delta)
    camera.position.z = MathUtils.damp(camera.position.z, z, 2.2, delta)
    camera.lookAt(story.lx * 0.4, climb ? 0.35 : 0.15, climb ? -4 : -2)
  })
  return null
}

export function StoryCanvas() {
  return (
    <Canvas
      className="story-canvas"
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      camera={{ fov: 32, position: [0, 1.8, 7.1], near: 0.1, far: 50 }}
      onCreated={({ gl }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.08
        gl.outputColorSpace = SRGBColorSpace
      }}
    >
      <color attach="background" args={[ink]} />
      <fog attach="fog" args={[ink, 10, 26]} />
      <hemisphereLight args={["#b9b0a2", "#161310", 0.22]} />
      <ambientLight intensity={0.06} color="#efe6d8" />
      <Rig />
      <Floor />
      <Horizon />
      <Lamp />
    </Canvas>
  )
}
