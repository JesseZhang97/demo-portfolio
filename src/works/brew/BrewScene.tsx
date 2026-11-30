import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import {
  Color,
  Group,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  ShaderMaterial,
  QuadraticBezierCurve3,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three"
import { getBrew } from "./brewBus"

const ink = "#161310"
const ink2 = "#221e1a"
const paper = "#efe6d8"
const copper = "#b5683a"
const liquor = "#3a2218"

const tipHold = new Vector3()
const mouthHold = new Vector3()
const midHold = new Vector3()
const pourCurve = new QuadraticBezierCurve3(new Vector3(), new Vector3(), new Vector3())

function lathe(pts: [number, number][], segments = 64) {
  return new LatheGeometry(
    pts.map(([x, y]) => new Vector2(x, y)),
    segments,
  )
}

function range(a: number, b: number, t: number) {
  return MathUtils.clamp((t - a) / (b - a), 0, 1)
}

function Dripper() {
  const shell = useMemo(
    () =>
      lathe([
        [0.028, 0],
        [0.045, 0.03],
        [0.2, 0.5],
        [0.235, 0.52],
        [0.235, 0.545],
        [0.2, 0.545],
      ]),
    [],
  )
  return (
    <mesh geometry={shell} position={[0, 0.72, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={paper} roughness={0.48} metalness={0.04} />
    </mesh>
  )
}

function Carafe() {
  const vessel = useMemo(
    () =>
      lathe([
        [0.03, 0],
        [0.155, 0.02],
        [0.17, 0.08],
        [0.165, 0.42],
        [0.11, 0.5],
        [0.08, 0.54],
        [0.08, 0.6],
        [0.11, 0.62],
        [0.11, 0.64],
        [0.078, 0.64],
      ]),
    [],
  )
  const fill = useRef<Mesh>(null)

  useFrame(() => {
    const amount = range(0.32, 0.86, getBrew())
    if (!fill.current) return
    const h = Math.max(0.04, amount * 0.38)
    fill.current.scale.y = h / 0.38
    fill.current.position.y = h / 2 + 0.02
    fill.current.visible = amount > 0.06
  })

  return (
    <group position={[0, 0.08, 0]}>
      <mesh geometry={vessel} castShadow receiveShadow>
        <meshStandardMaterial color="#cfc3b3" roughness={0.22} metalness={0.08} />
      </mesh>
      <mesh ref={fill} position={[0, 0.08, 0]} visible={false}>
        <cylinderGeometry args={[0.14, 0.148, 0.38, 32]} />
        <meshStandardMaterial color={liquor} roughness={0.45} />
      </mesh>
    </group>
  )
}

function Cup() {
  const geometry = useMemo(
    () =>
      lathe([
        [0.025, 0],
        [0.085, 0.012],
        [0.1, 0.13],
        [0.092, 0.17],
        [0.08, 0.17],
      ]),
    [],
  )
  const fill = useRef<Mesh>(null)

  useFrame(() => {
    const amount = range(0.82, 0.96, getBrew())
    if (!fill.current) return
    fill.current.visible = amount > 0.1
    fill.current.scale.y = Math.max(0.15, amount)
    fill.current.position.y = 0.03 + amount * 0.04
  })

  return (
    <group position={[0.62, 0.08, 0.46]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color={paper} roughness={0.5} metalness={0.03} />
      </mesh>
      <mesh ref={fill} position={[0, 0.04, 0]} visible={false}>
        <cylinderGeometry args={[0.07, 0.075, 0.1, 24]} />
        <meshStandardMaterial color={liquor} roughness={0.4} />
      </mesh>
    </group>
  )
}

function Bed() {
  const mesh = useRef<Mesh>(null)
  const dry = useMemo(() => new Color("#6a513c"), [])
  const wet = useMemo(() => new Color("#2a1810"), [])
  const mix = useMemo(() => new Color(), [])

  useFrame(() => {
    const p = getBrew()
    if (!mesh.current) return
    const mat = mesh.current.material as MeshStandardMaterial
    mat.color.copy(mix.lerpColors(dry, wet, range(0.16, 0.42, p)))
  })

  return (
    <mesh ref={mesh} position={[0, 0.98, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.07, 0.07, 24]} />
      <meshStandardMaterial color="#6a513c" roughness={0.9} />
    </mesh>
  )
}

function Kettle() {
  const group = useRef<Group>(null)
  const stream = useRef<Mesh>(null)
  const body = useMemo(
    () =>
      lathe([
        [0.02, 0],
        [0.15, 0.02],
        [0.175, 0.12],
        [0.17, 0.22],
        [0.12, 0.3],
        [0.05, 0.33],
        [0.04, 0.37],
        [0.055, 0.39],
      ], 64),
    [],
  )
  const spout = useMemo(() => {
    const curve = new QuadraticBezierCurve3(
      new Vector3(0.15, 0.2, 0),
      new Vector3(0.3, 0.24, 0),
      new Vector3(0.42, 0.06, 0),
    )
    return new TubeGeometry(curve, 24, 0.014, 10, false)
  }, [])
  const streamUniforms = useMemo(
    () => ({
      uColor: { value: new Color("#e4c4a0") },
      uOpacity: { value: 0.7 },
    }),
    [],
  )

  useFrame(() => {
    const p = getBrew()
    const enter = range(0.04, 0.16, p)
    const bloom = range(0.16, 0.28, p) * (1 - range(0.26, 0.31, p))
    const pour = range(0.34, 0.62, p) * (1 - range(0.6, 0.7, p))
    const retreat = range(0.66, 0.82, p)
    const pouring = Math.max(bloom, pour)
    if (!group.current) return
    // Lift and step in so the spout stays above the rim while pouring.
    // A low tip makes any aim at the bed cross the right wall of the cone.
    const lift = Math.max(enter, pouring) * (1 - retreat * 0.85)
    const x = MathUtils.lerp(0.92, 0.42, lift)
    const y = MathUtils.lerp(1.22, 1.52, lift) - retreat * 0.05
    group.current.visible = retreat < 0.97
    group.current.position.set(x, y, 0.04)
    // After the inner Y flip, +Z tilt lowers the spout toward the dripper.
    group.current.rotation.z = pouring * 0.22

    if (stream.current) {
      const on = pouring
      stream.current.visible = on > 0.12
      if (on > 0.12) {
        group.current.updateMatrixWorld(true)
        group.current.parent?.updateMatrixWorld(true)
        // Work in the inner (flipped) space so the tube stays parented to the spout.
        const space = stream.current.parent
        space?.updateMatrixWorld(true)
        tipHold.set(0.42, 0.06, 0)
        space?.localToWorld(tipHold)
        // Aim through the opening centre, just below the rim, not the bed.
        // A bed target lets the column still cross the right rim on the way down.
        mouthHold.set(-0.11, 1.23, 0)
        group.current.parent?.localToWorld(mouthHold)
        midHold.lerpVectors(tipHold, mouthHold, 0.42)
        midHold.x -= 0.08 * Math.min(1, on)
        midHold.y -= 0.09 * Math.min(1, on)
        space?.worldToLocal(tipHold)
        space?.worldToLocal(mouthHold)
        space?.worldToLocal(midHold)
        pourCurve.v0.copy(tipHold)
        pourCurve.v1.copy(midHold)
        pourCurve.v2.copy(mouthHold)
        const next = new TubeGeometry(pourCurve, 36, 0.0048, 12, false)
        const prev = stream.current.geometry
        stream.current.geometry = next
        prev.dispose()
        const mat = stream.current.material as ShaderMaterial
        if (mat.uniforms?.uOpacity) mat.uniforms.uOpacity.value = 0.42 + on * 0.28
      }
    }
  })

  return (
    <group ref={group} position={[0.92, 1.22, 0.04]}>
      <group rotation={[0, Math.PI, 0]}>
        <mesh geometry={body} castShadow>
          <meshStandardMaterial color={copper} roughness={0.3} metalness={0.78} />
        </mesh>
        <mesh geometry={spout} castShadow>
          <meshStandardMaterial color={copper} roughness={0.3} metalness={0.78} />
        </mesh>
        <mesh position={[-0.18, 0.2, 0]} rotation={[Math.PI / 2, 0.55, Math.PI / 2]}>
          <torusGeometry args={[0.175, 0.016, 12, 28, Math.PI * 1.28]} />
          <meshStandardMaterial color={copper} roughness={0.3} metalness={0.78} />
        </mesh>
        <mesh ref={stream} visible={false} frustumCulled={false}>
          <shaderMaterial
            transparent
            depthWrite={false}
            uniforms={streamUniforms}
            vertexShader={`
              varying vec2 vUv;
              varying vec3 vN;
              varying vec3 vV;
              void main() {
                vUv = uv;
                vec4 w = modelMatrix * vec4(position, 1.0);
                vN = normalize(mat3(modelMatrix) * normal);
                vV = cameraPosition - w.xyz;
                gl_Position = projectionMatrix * viewMatrix * w;
              }
            `}
            fragmentShader={`
              varying vec2 vUv;
              varying vec3 vN;
              varying vec3 vV;
              uniform vec3 uColor;
              uniform float uOpacity;
              void main() {
                float edge = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.35);
                float along = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
                float soft = mix(0.55, 1.0, 1.0 - edge);
                gl_FragColor = vec4(uColor, uOpacity * along * soft);
              }
            `}
          />
        </mesh>
      </group>
    </group>
  )
}

function Studio() {
  const uniforms = useMemo(
    () => ({
      uInk: { value: new Color(ink) },
      uFoot: { value: new Color("#2c241c") },
    }),
    [],
  )
  return (
    <mesh frustumCulled={false}>
      <sphereGeometry args={[22, 32, 16]} />
      <shaderMaterial
        side={2}
        depthWrite={false}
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
          uniform vec3 uInk;
          uniform vec3 uFoot;
          void main() {
            float h = normalize(vPos).y;
            vec3 col = mix(uFoot, uInk, smoothstep(-0.35, 0.62, h));
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  )
}

function Table() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[5, 64]} />
        <meshStandardMaterial color="#1a1612" roughness={0.88} metalness={0.04} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]} receiveShadow>
        <circleGeometry args={[1.65, 64]} />
        <meshStandardMaterial color={ink2} roughness={0.62} metalness={0.08} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}>
        <ringGeometry args={[0.52, 0.528, 64]} />
        <meshStandardMaterial color={copper} roughness={0.45} metalness={0.4} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}>
        <ringGeometry args={[1.62, 1.632, 64]} />
        <meshStandardMaterial color="#d9a078" roughness={0.5} metalness={0.2} />
      </mesh>
    </group>
  )
}

export function BrewScene({ reducedMotion }: { reducedMotion: boolean }) {
  const rig = useRef<Group>(null)

  useFrame(({ camera }, delta) => {
    const p = reducedMotion ? 0.5 : getBrew()
    const keepKettle = range(0.04, 0.18, p) * (1 - range(0.66, 0.88, p))
    const x = MathUtils.lerp(0.85, 0.2, p)
    const y = MathUtils.lerp(1.45, 0.92, p) + keepKettle * 0.22
    const z = MathUtils.lerp(3.55, 2.45, p) + keepKettle * 0.20
    camera.position.x = MathUtils.damp(camera.position.x, x, 2.2, delta)
    camera.position.y = MathUtils.damp(camera.position.y, y, 2.2, delta)
    camera.position.z = MathUtils.damp(camera.position.z, z, 2.2, delta)
    camera.lookAt(0.12, 0.72 - p * 0.12 + keepKettle * 0.26, 0)
    if (rig.current && !reducedMotion) {
      rig.current.rotation.y = MathUtils.damp(
        rig.current.rotation.y,
        -0.12 + p * 0.32,
        2,
        delta,
      )
    }
  })

  return (
    <>
      <hemisphereLight args={["#efe6d8", "#1a1612", 0.55]} />
      <ambientLight intensity={0.24} color={paper} />
      <spotLight
        position={[2.0, 4.4, 3.0]}
        angle={0.55}
        penumbra={0.85}
        intensity={42}
        color={paper}
        castShadow
        shadow-mapSize={1024}
        distance={16}
        decay={1.7}
      />
      <spotLight
        position={[-2.2, 2.6, 1.8]}
        angle={0.7}
        penumbra={1}
        intensity={14}
        color={copper}
      />
      <pointLight position={[0.2, 1.6, 0.8]} intensity={4} color="#d9a078" distance={5} />
      <Studio />
      <group ref={rig}>
        <Table />
        <Carafe />
        <Dripper />
        <Bed />
        <Kettle />
        <Cup />
      </group>
    </>
  )
}
