import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { Color, ShaderMaterial, Vector3 } from "three"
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
  uniform vec3 uPaper;
  uniform vec3 uCopper;
  uniform vec3 uLight;
  uniform float uTime;

  float gridLine(float x, float period, float width) {
    float g = abs(fract(x / period + 0.5) - 0.5) * period;
    return 1.0 - smoothstep(width, width * 2.4, g);
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    float dist = length(vWorld.xz - uLight.xz);
    float pool = exp(-dist * dist * 0.08);
    float fine = gridLine(vWorld.x, 0.48, 0.006) + gridLine(vWorld.z, 0.48, 0.006);
    float coarse = gridLine(vWorld.x, 1.92, 0.012) + gridLine(vWorld.z, 1.92, 0.012);
    float line = min(1.0, fine * 0.22 + coarse * 0.45);
    float grain = hash(floor(vWorld.xz * 40.0));
    vec3 base = mix(uInk, uPaper, 0.035 + pool * 0.08);
    vec3 col = mix(base, mix(uPaper, uCopper, 0.35), line * (0.18 + pool * 0.55));
    col += (grain - 0.5) * 0.025;
    float fade = smoothstep(16.0, 5.5, length(vWorld.xz));
    float vignette = 0.55 + 0.45 * pool;
    gl_FragColor = vec4(col * fade * vignette, 1.0);
  }
`

export function StageFloor() {
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(
    () => ({
      uInk: { value: new Color("#161310") },
      uPaper: { value: new Color("#efe6d8") },
      uCopper: { value: new Color("#b5683a") },
      uLight: { value: new Vector3(0, 2.4, 1.2) },
      uTime: { value: 0 },
    }),
    [],
  )

  useFrame(({ clock }) => {
    const mat = material.current
    if (!mat) return
    const pointer = getPointer()
    const light = mat.uniforms.uLight.value as Vector3
    light.x += (pointer.nx * 3.2 - light.x) * 0.08
    light.z += (-pointer.ny * 2.4 + 0.6 - light.z) * 0.08
    mat.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
      <planeGeometry args={[40, 40, 1, 1]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
      />
    </mesh>
  )
}
