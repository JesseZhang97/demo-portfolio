import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import {
  Color,
  DataTexture,
  LinearFilter,
  RepeatWrapping,
  RedFormat,
  ShaderMaterial,
  Vector3,
} from "three"
import { getEnter } from "./enterBus"
import { getFocus } from "./focusBus"
import { getPlate } from "./plateBus"
import { getPointer } from "./pointerBus"

const vertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragment = /* glsl */ `
  varying vec3 vWorld;
  uniform vec3 uInk;
  uniform vec3 uInk2;
  uniform vec3 uPaper;
  uniform vec3 uCopper;
  uniform vec3 uLight;
  uniform vec3 uWash;
  uniform float uHold;
  uniform float uEnter;
  uniform sampler2D uGrain;

  float gridLine(float x, float period, float width) {
    float g = abs(fract(x / period + 0.5) - 0.5) * period;
    return 1.0 - smoothstep(width, width * 2.6, g);
  }

  void main() {
    float dist = length(vWorld.xz - uLight.xz);
    float tight = 0.07 + uHold * 0.2;
    float pool = exp(-dist * dist * tight) * (0.85 + uHold * 0.65);
    float lead = gridLine(vWorld.z, 0.8, 0.0045);
    float column = gridLine(vWorld.x, 1.6, 0.0035);
    float majorZ = gridLine(vWorld.z, 3.2, 0.011);
    float majorX = gridLine(vWorld.x, 3.2, 0.01);
    float lineAmt = clamp(lead * 0.16 + column * 0.1 + majorZ * 0.4 + majorX * 0.3, 0.0, 1.0);
    float apron = 1.0 - smoothstep(0.0, 0.045, abs(vWorld.z - 3.35));
    float radial = smoothstep(13.5, 3.8, length(vWorld.xz));
    float grain = texture2D(uGrain, vWorld.xz * 0.18).r;

    vec3 base = mix(mix(uInk, uInk2, 0.58), mix(uInk2, uCopper, 0.1), 0.2 + grain * 0.08);
    float fadeBack = smoothstep(-9.0, 3.2, vWorld.z);
    float lineFade = smoothstep(-4.2, 2.0, vWorld.z);
    lineAmt *= lineFade;
    base = mix(base, mix(uPaper, uCopper, 0.32), pool * 0.78);
    vec3 col = mix(base, mix(uPaper, uCopper, 0.4), lineAmt * (0.13 + pool * 0.75));
    col = mix(col, mix(uPaper, uCopper, 0.22), apron * 0.2);
    // Far floor must match the cyclorama foot, especially in the dark during hold.
    float joinWarmth = mix(0.55, 0.08, uHold) * mix(0.35, 1.0, fadeBack);
    vec3 join = mix(uInk2, mix(uInk2, uCopper, 0.18), joinWarmth);
    col = mix(join, col, fadeBack);
    float wallWash = exp(-dot(vWorld.xy - uWash.xy, vWorld.xy - uWash.xy) * 0.09) * uWash.z;
    col = mix(col, mix(uPaper, uCopper, 0.48), wallWash * 1.15 * (1.0 - fadeBack * 0.55));
    col += (grain - 0.5) * 0.03 * fadeBack;
    col *= mix(mix(0.78, 1.0, radial), 1.0, 1.0 - fadeBack);
    col *= 0.1 + 0.9 * uEnter;
    gl_FragColor = vec4(col, 1.0);
  }
`

function grainTexture() {
  const size = 256
  const data = new Uint8Array(size * size)
  for (let i = 0; i < data.length; i += 1) {
    const x = i % size
    const y = Math.floor(i / size)
    const n =
      Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 -
      Math.floor(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453)
    data[i] = 140 + Math.floor(((n % 1) + 1) % 1 * 90)
  }
  const texture = new DataTexture(data, size, size, RedFormat)
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}

export function StageFloor() {
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uInk: { value: new Color("#161310") },
      uInk2: { value: new Color("#221e1a") },
      uPaper: { value: new Color("#efe6d8") },
      uCopper: { value: new Color("#b5683a") },
      uLight: { value: new Vector3(0, 0, 1.1) },
      uWash: { value: new Vector3(0, 1.4, 0) },
      uHold: { value: 0 },
      uEnter: { value: 0 },
      uGrain: { value: grainTexture() },
    }),
    [],
  )

  useFrame((_, delta) => {
    const mat = material.current
    if (!mat) return
    const pointer = getPointer()
    const focus = getFocus()
    const plate = focus.id ? getPlate(focus.id) : undefined
    const light = mat.uniforms.uLight.value as Vector3
    const targetX = plate ? plate.x : pointer.inside ? pointer.nx * 3.1 : -1.35
    const targetZ = plate ? 1.25 + plate.z * 0.15 : pointer.inside ? 1.1 - pointer.ny * 2.2 : 1.2
    const damp = Math.min(1, 3.6 * delta)
    light.x += (targetX - light.x) * damp
    light.z += (targetZ - light.z) * damp
    const wash = mat.uniforms.uWash.value as Vector3
    const washX = plate ? plate.x : pointer.inside ? pointer.nx * 2.6 : -1.35
    const washY = plate ? plate.y + 0.55 : pointer.inside ? 1.5 + pointer.ny * 0.4 : 1.55
    const washZ =
      (focus.held ? 0.62 : focus.id ? 0.4 : pointer.inside ? 0.22 : 0.16) * getEnter()
    wash.x += (washX - wash.x) * damp
    wash.y += (washY - wash.y) * damp
    wash.z += (washZ - wash.z) * Math.min(1, 3.2 * delta)
    mat.uniforms.uHold.value += ((focus.held ? 1 : 0) - mat.uniforms.uHold.value) * damp
    mat.uniforms.uEnter.value = getEnter()
  })

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <shaderMaterial
          ref={material}
          vertexShader={vertex}
          fragmentShader={fragment}
          uniforms={uniforms}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 3.8]} receiveShadow>
        <planeGeometry args={[40, 9]} />
        <shadowMaterial transparent opacity={0.28} color="#100e0c" />
      </mesh>
    </group>
  )
}
