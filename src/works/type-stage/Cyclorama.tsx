import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Color, ShaderMaterial, Vector3 } from "three"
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
  uniform vec3 uWash;
  uniform float uEnter;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    float h = max(vWorld.y, 0.0);
    float vertical = smoothstep(0.0, 11.0, h);
    vec3 col = mix(uInk2, uInk, vertical);
    float cove = exp(-h * h * 0.22);
    col = mix(col, mix(uInk2, uCopper, 0.2), cove * 0.65);
    float d = length(vWorld.xy - uWash.xy);
    float wash = exp(-d * d * 0.09) * uWash.z;
    col = mix(col, mix(uPaper, uCopper, 0.48), wash * 1.15);
    float grain = hash(floor(gl_FragCoord.xy));
    col += (grain - 0.5) * 0.018;
    col *= 0.12 + 0.88 * uEnter;
    gl_FragColor = vec4(col, 1.0);
  }
`

export function Cyclorama() {
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uInk: { value: new Color("#161310") },
      uInk2: { value: new Color("#221e1a") },
      uPaper: { value: new Color("#efe6d8") },
      uCopper: { value: new Color("#b5683a") },
      uWash: { value: new Vector3(0, 1.4, 0) },
      uEnter: { value: 0 },
      uTime: { value: 0 },
    }),
    [],
  )

  useFrame(({ clock }, delta) => {
    const mat = material.current
    if (!mat) return
    const pointer = getPointer()
    const focus = getFocus()
    const plate = focus.id ? getPlate(focus.id) : undefined
    const wash = mat.uniforms.uWash.value as Vector3
    const targetX = plate ? plate.x : pointer.inside ? pointer.nx * 2.6 : -1.35
    const targetY = plate ? plate.y + 0.55 : pointer.inside ? 1.5 + pointer.ny * 0.4 : 1.55
    const targetZ =
      (focus.held ? 0.62 : focus.id ? 0.4 : pointer.inside ? 0.22 : 0.16) * getEnter()
    wash.x += (targetX - wash.x) * Math.min(1, 3.4 * delta)
    wash.y += (targetY - wash.y) * Math.min(1, 3.4 * delta)
    wash.z += (targetZ - wash.z) * Math.min(1, 3.2 * delta)
    mat.uniforms.uEnter.value = getEnter()
    mat.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <mesh position={[0, 7.2, -9.2]}>
      <planeGeometry args={[48, 18]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
      />
    </mesh>
  )
}
