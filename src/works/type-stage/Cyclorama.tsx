import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Color, ShaderMaterial, Vector3 } from "three"
import { getEnter } from "./enterBus"
import { getFocus } from "./focusBus"
import { getPlate } from "./plateBus"
import { getPointer } from "./pointerBus"

export const WALL_Z = -12.0
export const COVE_R = 5.5

const wallVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const wallFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform vec3 uInk;
  uniform vec3 uInk2;
  uniform vec3 uPaper;
  uniform vec3 uCopper;
  uniform vec3 uWash;
  uniform float uEnter;
  uniform float uHold;
  uniform float uCoveR;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    float h = max(vWorld.y, 0.0);
    float vertical = smoothstep(0.0, 11.0, h);
    vec3 col = mix(uInk2, uInk, vertical);
    float d = length(vWorld.xy - uWash.xy);
    float wash = exp(-d * d * 0.09) * uWash.z;
    float foot = exp(-h * h * 0.16);
    float footAmt = foot * 0.65 * mix(0.08, 1.0, clamp(wash * 2.2 + (1.0 - uHold) * 0.92, 0.0, 1.0));
    col = mix(col, mix(uInk2, uCopper, 0.2), footAmt);
    col = mix(col, mix(uPaper, uCopper, 0.48), wash * 1.15);
    float grain = hash(floor(gl_FragCoord.xy));
    col += (grain - 0.5) * 0.018;
    col *= 0.12 + 0.88 * uEnter;
    gl_FragColor = vec4(col, 1.0);
  }
`

const coveVertex = /* glsl */ `
  varying vec3 vWorld;
  varying float vCove;

  void main() {
    float v = position.y + 0.5;
    float theta = clamp(v, 0.0, 1.0) * 1.57079632679;
    float radius = 5.5;
    float wallZ = -12.0;
    vec3 p = vec3(
      position.x,
      radius * (1.0 - cos(theta)) - 0.03,
      wallZ + radius * (1.0 - sin(theta))
    );
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    vCove = v;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const coveFragment = /* glsl */ `
  varying vec3 vWorld;
  varying float vCove;
  uniform vec3 uInk;
  uniform vec3 uInk2;
  uniform vec3 uPaper;
  uniform vec3 uCopper;
  uniform vec3 uWash;
  uniform float uEnter;
  uniform float uHold;
  uniform float uCoveR;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    float h = max(vWorld.y, 0.0);
    float vertical = smoothstep(0.0, 11.0, h);
    vec3 col = mix(uInk2, uInk, vertical);
    float d = length(vWorld.xy - uWash.xy);
    float wash = exp(-d * d * 0.09) * uWash.z;
    float foot = exp(-h * h * 0.16);
    float footAmt = foot * 0.65 * mix(0.08, 1.0, clamp(wash * 2.2 + (1.0 - uHold) * 0.92, 0.0, 1.0));
    col = mix(col, mix(uInk2, uCopper, 0.2), footAmt);
    col = mix(col, mix(uPaper, uCopper, 0.48), wash * 1.15);
    float grain = hash(floor(gl_FragCoord.xy));
    col += (grain - 0.5) * 0.018;
    col *= 0.12 + 0.88 * uEnter;
    gl_FragColor = vec4(col, 1.0);
  }
`

export function Cyclorama() {
  const wallMat = useRef<ShaderMaterial>(null)
  const coveMat = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uInk: { value: new Color("#161310") },
      uInk2: { value: new Color("#221e1a") },
      uPaper: { value: new Color("#efe6d8") },
      uCopper: { value: new Color("#b5683a") },
      uWash: { value: new Vector3(0, 1.4, 0) },
      uEnter: { value: 0 },
      uHold: { value: 0 },
      uCoveR: { value: COVE_R },
      uWallZ: { value: WALL_Z },
    }),
    [],
  )

  useFrame((_, delta) => {
    const pointer = getPointer()
    const focus = getFocus()
    const plate = focus.id ? getPlate(focus.id) : undefined
    const targetX = plate ? plate.x : pointer.inside ? pointer.nx * 2.6 : -1.35
    const targetY = plate ? plate.y + 0.55 : pointer.inside ? 1.5 + pointer.ny * 0.4 : 1.55
    const targetZ =
      (focus.held ? 0.62 : focus.id ? 0.4 : pointer.inside ? 0.22 : 0.16) * getEnter()
    const damp = Math.min(1, 3.4 * delta)
    const enter = getEnter()
    for (const mat of [wallMat.current, coveMat.current]) {
      if (!mat) continue
      const wash = mat.uniforms.uWash.value as Vector3
      wash.x += (targetX - wash.x) * damp
      wash.y += (targetY - wash.y) * damp
      wash.z += (targetZ - wash.z) * Math.min(1, 3.2 * delta)
      mat.uniforms.uEnter.value = enter
      mat.uniforms.uHold.value += ((focus.held ? 1 : 0) - mat.uniforms.uHold.value) * damp
    }
  })

  return (
    <group>
      <mesh position={[0, 7.2, WALL_Z]}>
        <planeGeometry args={[48, 18]} />
        <shaderMaterial
          ref={wallMat}
          vertexShader={wallVertex}
          fragmentShader={wallFragment}
          uniforms={uniforms}
        />
      </mesh>
      <mesh position={[0, 0, 0]} frustumCulled={false}>
        <planeGeometry args={[48, 1, 1, 64]} />
        <shaderMaterial
          ref={coveMat}
          vertexShader={coveVertex}
          fragmentShader={coveFragment}
          uniforms={uniforms}
          side={2}
        />
      </mesh>
    </group>
  )
}
