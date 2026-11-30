import { useLayoutEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Color, MathUtils, SpotLight, TubeGeometry, Vector3 } from "three"
import { getJourney } from "./journeyBus"
import { makeRoad } from "./road"
import { seasonSeed, type SeasonId } from "./seasons"

const paper = "#efe6d8"
const copper = "#b5683a"
const ink = "#161310"

export const LIGHT: Record<
  SeasonId,
  {
    sun: string
    fill: string
    hemi: string
    fog: string
    ground: string
    road: string
    intensity: number
    elevation: number
    exposure: number
  }
> = {
  winter: {
    sun: paper,
    fill: "#b9b0a2",
    hemi: "#efe6d8",
    fog: "#1a1816",
    ground: "#2a2622",
    road: "#d4cbbd",
    intensity: 38,
    elevation: 3.2,
    exposure: 1.12,
  },
  spring: {
    sun: "#d9a078",
    fill: paper,
    hemi: "#efe6d8",
    fog: "#1c1814",
    ground: "#241e18",
    road: "#c98456",
    intensity: 40,
    elevation: 3.8,
    exposure: 1.1,
  },
  summer: {
    sun: paper,
    fill: copper,
    hemi: "#d9a078",
    fog: "#211a14",
    ground: "#2a2018",
    road: "#b5683a",
    intensity: 48,
    elevation: 5.0,
    exposure: 1.16,
  },
  autumn: {
    sun: "#e0ae88",
    fill: "#efe6d8",
    hemi: "#efe6d8",
    fog: "#4a382c",
    ground: "#53402c",
    road: "#e0ae88",
    intensity: 68,
    elevation: 3.6,
    exposure: 1.46,
  },
}

function Sky({ season }: { season: SeasonId }) {
  const light = LIGHT[season]
  const uniforms = useMemo(
    () => ({
      uTop: { value: new Color(ink) },
      uHorizon: { value: new Color(season === "autumn" ? "#c98456" : light.fill) },
      uSun: { value: new Color(light.sun) },
      uSunDir: { value: new Vector3(6.5, light.elevation - 0.4, -28).normalize() },
    }),
    [season, light.fill, light.sun, light.elevation],
  )
  return (
    <mesh frustumCulled={false}>
      <sphereGeometry args={[400, 32, 16]} />
      <shaderMaterial
        side={2}
        depthWrite={false}
        fog={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec3 vPos;
          uniform vec3 uTop;
          uniform vec3 uHorizon;
          uniform vec3 uSun;
          uniform vec3 uSunDir;
          void main() {
            vec3 dir = normalize(vPos);
            float h = dir.y;
            vec3 mid = mix(uHorizon, uTop, 0.28);
            vec3 col = mix(uHorizon, mid, smoothstep(-0.22, 0.2, h));
            col = mix(col, uTop, smoothstep(0.06, 0.95, h));
            float glow = pow(max(0.0, dot(dir, uSunDir)), 16.0);
            float haze = pow(max(0.0, dot(dir, uSunDir)), 3.0);
            col = mix(col, mix(uSun, uHorizon, 0.28), glow * 0.85 + haze * 0.28);
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  )
}

function SunDisc({ season }: { season: SeasonId }) {
  const light = LIGHT[season]
  return (
    <mesh position={[6.5, light.elevation - 0.4, -28]}>
      <sphereGeometry args={[1.15, 24, 24]} />
      <meshBasicMaterial color={light.sun} fog={false} />
    </mesh>
  )
}

function Hills({ seed, color }: { seed: number; color: string }) {
  const meshes = useMemo(() => {
    let t = seed >>> 0
    const rand = () => {
      t += 0x6d2b79f5
      let x = Math.imul(t ^ (t >>> 15), 1 | t)
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x)
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296
    }
    return Array.from({ length: 22 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1
      const near = i < 8
      const r = near ? 2.4 + rand() * 2.6 : 4.2 + rand() * 5.2
      return {
        x: side * ((near ? 8.2 : 6.5) + rand() * (near ? 7 : 16)),
        z: near ? -10 - rand() * 10 : -24 - rand() * 42,
        r,
        h: near ? 0.22 + rand() * 0.38 : 0.4 + rand() * 1.05,
        sx: 0.85 + rand() * 1.0,
        sz: 1.2 + rand() * (near ? 1.1 : 1.6),
        rot: rand() * Math.PI,
      }
    })
  }, [seed])

  return (
    <group>
      {meshes.map((hill, i) => (
        <mesh
          key={i}
          position={[hill.x, 0, hill.z]}
          rotation={[0, hill.rot, 0]}
          scale={[hill.sx, hill.h / hill.r, hill.sz]}
          receiveShadow
        >
          <sphereGeometry args={[hill.r, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color={color} roughness={0.9} metalness={0.02} envMapIntensity={0} />
        </mesh>
      ))}
    </group>
  )
}

export function JourneyScene({
  season,
  year,
  reducedMotion,
}: {
  season: SeasonId
  year: number
  reducedMotion: boolean
}) {
  const road = useMemo(() => makeRoad(season, year), [season, year])
  const shoulder = useMemo(() => new TubeGeometry(road, 220, 0.34, 8, false), [road])
  const bed = useMemo(() => new TubeGeometry(road, 220, 0.2, 8, false), [road])
  const look = useMemo(() => road.getPointAt(0.22), [road])
  const light = LIGHT[season]
  const sun = useRef<SpotLight>(null)
  const startCam = useMemo(() => {
    const p = road.getPointAt(0.1)
    const tan = road.getTangentAt(0.1)
    return p.clone().addScaledVector(tan, -6.2).add(new Vector3(0.15, 1.7, 0))
  }, [road])

  useLayoutEffect(() => {
    return () => {
      shoulder.dispose()
      bed.dispose()
    }
  }, [shoulder, bed])

  useFrame(({ camera, gl }, delta) => {
    gl.toneMappingExposure = light.exposure
    const state = getJourney()
    const t = reducedMotion ? 0.1 : MathUtils.clamp(state.progress, 0, 0.96)
    const viewT = state.playing || reducedMotion ? t : 0.1
    const point = road.getPointAt(viewT)
    const ahead = road.getPointAt(Math.min(0.999, viewT + 0.08))
    const tan = road.getTangentAt(viewT)
    if (state.playing || reducedMotion) {
      const cam = point.clone().add(new Vector3(-tan.x * 0.4, 1.15, 3.2))
      camera.position.x = MathUtils.damp(camera.position.x, cam.x, 2.4, delta)
      camera.position.y = MathUtils.damp(camera.position.y, cam.y, 2.4, delta)
      camera.position.z = MathUtils.damp(camera.position.z, cam.z, 2.4, delta)
    } else {
      camera.position.x = MathUtils.damp(camera.position.x, startCam.x, 1.8, delta)
      camera.position.y = MathUtils.damp(camera.position.y, startCam.y, 1.8, delta)
      camera.position.z = MathUtils.damp(camera.position.z, startCam.z, 1.8, delta)
    }
    look.lerp(ahead.clone().add(new Vector3(0, 0.2, 0)), 1 - Math.exp(-4 * delta))
    camera.lookAt(look)

    if (sun.current) {
      sun.current.position.set(point.x + 5.5, light.elevation, point.z + 3)
      sun.current.target.position.copy(ahead)
      sun.current.target.updateMatrixWorld()
    }
  })

  return (
    <group>
      <Sky season={season} />
      <SunDisc season={season} />
      <hemisphereLight args={[light.hemi, light.ground, season === "autumn" ? 1.05 : 0.5]} />
      <ambientLight intensity={season === "autumn" ? 0.58 : 0.2} color={paper} />
      <spotLight
        ref={sun}
        position={[5, light.elevation, 3]}
        angle={0.75}
        penumbra={0.85}
        intensity={light.intensity}
        color={light.sun}
        castShadow
        shadow-mapSize={1024}
        distance={40}
        decay={1.4}
      />
      <spotLight position={[-5, 3, 2]} angle={0.9} penumbra={1} intensity={season === "autumn" ? 18 : 10} color={light.fill} />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.04, -28]} receiveShadow>
        <planeGeometry args={[90, 100]} />
        <meshStandardMaterial color={light.ground} roughness={0.95} metalness={0.03} />
      </mesh>
      <Hills seed={seasonSeed(season, year)} color={light.ground} />
      <mesh geometry={shoulder} receiveShadow>
        <meshStandardMaterial color={season === "autumn" ? "#6a5340" : "#3d342c"} roughness={0.8} />
      </mesh>
      <mesh geometry={bed} position={[0, 0.02, 0]} receiveShadow>
        <meshStandardMaterial color={light.road} roughness={0.55} metalness={0.18} />
      </mesh>
      <RoadMarks road={road} />
    </group>
  )
}

function RoadMarks({ road }: { road: import("three").CatmullRomCurve3 }) {
  const marks = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const t = (i + 1) / 30
      const p = road.getPointAt(t)
      const tan = road.getTangentAt(t)
      return { p, tan }
    })
  }, [road])
  return (
    <>
      {marks.map((mark, i) => (
        <mesh
          key={i}
          position={[mark.p.x, mark.p.y + 0.05, mark.p.z]}
          rotation={[0, Math.atan2(mark.tan.x, mark.tan.z), 0]}
        >
          <boxGeometry args={[0.045, 0.012, 0.32]} />
          <meshStandardMaterial color="#efe6d8" roughness={0.45} metalness={0.15} />
        </mesh>
      ))}
    </>
  )
}
