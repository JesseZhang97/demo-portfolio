import { useEffect, useMemo, useRef } from "react"
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber"
import { useFBO } from "@react-three/drei"
import {
  ACESFilmicToneMapping,
  Color,
  LatheGeometry,
  MathUtils,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  SpotLight,
  SRGBColorSpace,
  Vector2,
} from "three"
import { getRaster } from "./rasterBus"
import { makeGlyphAtlas } from "./glyphAtlas"

const ink = "#161310"
const paper = "#efe6d8"
const copper = "#b5683a"

function makeLathe(pts: [number, number][], segments = 48) {
  return new LatheGeometry(
    pts.map(([x, y]) => new Vector2(x, y)),
    segments,
  )
}

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tMap;
  uniform sampler2D tAtlas;
  uniform vec2 uRes;
  uniform float uMode;

  float luma(vec3 c) {
    return dot(c, vec3(0.2126, 0.7152, 0.0722));
  }

  float bayer8(vec2 p) {
    float b[64];
    b[0]=0.;b[1]=32.;b[2]=8.;b[3]=40.;b[4]=2.;b[5]=34.;b[6]=10.;b[7]=42.;
    b[8]=48.;b[9]=16.;b[10]=56.;b[11]=24.;b[12]=50.;b[13]=18.;b[14]=58.;b[15]=26.;
    b[16]=12.;b[17]=44.;b[18]=4.;b[19]=36.;b[20]=14.;b[21]=46.;b[22]=6.;b[23]=38.;
    b[24]=60.;b[25]=28.;b[26]=52.;b[27]=20.;b[28]=62.;b[29]=30.;b[30]=54.;b[31]=22.;
    b[32]=3.;b[33]=35.;b[34]=11.;b[35]=43.;b[36]=1.;b[37]=33.;b[38]=9.;b[39]=41.;
    b[40]=51.;b[41]=19.;b[42]=59.;b[43]=27.;b[44]=49.;b[45]=17.;b[46]=57.;b[47]=25.;
    b[48]=15.;b[49]=47.;b[50]=7.;b[51]=39.;b[52]=13.;b[53]=45.;b[54]=5.;b[55]=37.;
    b[56]=63.;b[57]=31.;b[58]=55.;b[59]=23.;b[60]=61.;b[61]=29.;b[62]=53.;b[63]=21.;
    int x = int(mod(p.x, 8.0));
    int y = int(mod(p.y, 8.0));
    return b[x + y * 8] / 64.0;
  }

  void main() {
    vec3 inkC = vec3(0.086, 0.075, 0.063);
    vec3 paperC = vec3(0.937, 0.902, 0.847);
    vec3 copperC = vec3(0.710, 0.408, 0.227);
    vec3 src = texture2D(tMap, vUv).rgb;
    float lum = luma(src);

    if (uMode < 0.5) {
      float t = bayer8(gl_FragCoord.xy);
      float levels = 4.0;
      float q = floor(lum * levels + t * 0.85) / (levels - 1.0);
      q = clamp(q, 0.0, 1.0);
      vec3 col = mix(inkC, copperC, smoothstep(0.15, 0.55, q));
      col = mix(col, paperC, smoothstep(0.45, 1.0, q));
      gl_FragColor = vec4(col, 1.0);
      return;
    }

    if (uMode < 1.5) {
      float cols = 52.0;
      float rows = cols * (uRes.y / max(uRes.x, 1.0));
      vec2 cell = vec2(cols, rows);
      vec2 id = floor(vUv * cell);
      vec2 mid = (id + 0.5) / cell;
      float l = luma(texture2D(tMap, mid).rgb);
      float idx = floor(l * 15.99);
      vec2 glyph = vec2(mod(idx, 4.0), 3.0 - floor(idx / 4.0));
      vec2 atlasUv = (glyph + fract(vUv * cell)) / 4.0;
      float g = texture2D(tAtlas, atlasUv).r;
      vec3 col = mix(inkC, mix(copperC, paperC, smoothstep(0.35, 0.85, l)), g);
      gl_FragColor = vec4(col, 1.0);
      return;
    }

    float cols = 96.0;
    float rows = cols * (uRes.y / max(uRes.x, 1.0));
    vec2 cell = vec2(cols, rows);
    vec2 mid = (floor(vUv * cell) + 0.5) / cell;
    float l = luma(texture2D(tMap, mid).rgb);
    vec3 col = inkC;
    if (l > 0.07) col = copperC;
    if (l > 0.38) col = paperC;
    gl_FragColor = vec4(col, 1.0);
  }
`

function StillLife() {
  const key = useRef<SpotLight>(null)
  const bottle = useMemo(
    () =>
      makeLathe([
        [0, 0],
        [0.062, 0.008],
        [0.08, 0.03],
        [0.086, 0.1],
        [0.084, 0.2],
        [0.074, 0.28],
        [0.05, 0.33],
        [0.03, 0.37],
        [0.024, 0.44],
        [0.028, 0.485],
        [0.016, 0.5],
        [0, 0.5],
      ]),
    [],
  )
  useEffect(() => () => bottle.dispose(), [bottle])

  useFrame((_, delta) => {
    const raster = getRaster()
    if (!key.current) return
    const x = raster.lx * 2.6
    const z = 1.8 - raster.ly * 1.4
    key.current.position.x = MathUtils.damp(key.current.position.x, x, 4, delta)
    key.current.position.z = MathUtils.damp(key.current.position.z, z, 4, delta)
    key.current.intensity = MathUtils.damp(
      key.current.intensity,
      raster.held ? 52 : 40,
      3,
      delta,
    )
  })

  return (
    <>
      <hemisphereLight args={["#b9b0a2", ink, 0.28]} />
      <ambientLight intensity={0.1} color={paper} />
      <spotLight
        ref={key}
        position={[1.4, 3.2, 1.6]}
        angle={0.55}
        penumbra={0.85}
        intensity={40}
        color={paper}
        castShadow
        shadow-mapSize={1024}
        distance={14}
        decay={1.8}
      />
      <spotLight position={[-2.2, 1.8, 0.8]} angle={0.7} penumbra={1} intensity={14} color={copper} />
      <pointLight position={[0, 1.4, 1.6]} intensity={8} color={paper} distance={6} />
      <hemisphereLight args={["#efe6d8", "#161310", 0.4]} />

      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[4.4, 64]} />
        <meshStandardMaterial color="#1a1612" roughness={0.9} metalness={0.04} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, 0]} receiveShadow>
        <circleGeometry args={[1.15, 64]} />
        <meshStandardMaterial color="#221e1a" roughness={0.72} />
      </mesh>

      <group position={[-0.46, 0, 0.1]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.17, 0.15, 0.3, 32, 1, true]} />
          <meshStandardMaterial color={paper} roughness={0.48} metalness={0.04} side={2} />
        </mesh>
        <mesh position={[0, 0.012, 0]} rotation-x={-Math.PI / 2} receiveShadow>
          <circleGeometry args={[0.15, 32]} />
          <meshStandardMaterial color="#d9cbb8" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.31, 0]} rotation-x={Math.PI / 2} castShadow>
          <torusGeometry args={[0.17, 0.016, 10, 32]} />
          <meshStandardMaterial color={paper} roughness={0.42} />
        </mesh>
      </group>

      <mesh position={[0.38, 0.03, 0.16]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[0.36, 40]} />
        <meshStandardMaterial color={copper} roughness={0.28} metalness={0.8} />
      </mesh>
      <mesh position={[0.38, 0.055, 0.16]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.28, 0.36, 40]} />
        <meshStandardMaterial color="#d9a078" roughness={0.3} metalness={0.7} />
      </mesh>

      <mesh position={[0.3, 0, 0.08]} castShadow receiveShadow geometry={bottle}>
        <meshStandardMaterial color="#c98456" roughness={0.46} metalness={0.06} />
      </mesh>

      <mesh position={[0.53, 0.07, 0.23]} rotation={[0.55, 0.7, 0.18]} scale={[1.2, 0.48, 0.82]} castShadow>
        <sphereGeometry args={[0.12, 24, 18]} />
        <meshStandardMaterial color="#8a4e2c" roughness={0.68} />
      </mesh>

      <group position={[0.0, 0, -0.28]} rotation={[0, 0.28, 0]}>
        <mesh position={[0, 0.055, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, 0.09, 0.28]} />
          <meshStandardMaterial color="#6a5340" roughness={0.78} />
        </mesh>
        <mesh position={[-0.205, 0.055, 0]} castShadow>
          <boxGeometry args={[0.012, 0.09, 0.28]} />
          <meshStandardMaterial color="#4a3a2c" roughness={0.7} />
        </mesh>
        <mesh position={[0.01, 0.105, 0.008]}>
          <boxGeometry args={[0.39, 0.01, 0.25]} />
          <meshStandardMaterial color={paper} roughness={0.58} />
        </mesh>
      </group>

      <mesh position={[0.05, 0.122, -0.26]} rotation={[-0.02, 0.48, 0]} castShadow>
        <boxGeometry args={[0.26, 0.006, 0.2]} />
        <meshStandardMaterial color="#f3e9d8" roughness={0.52} />
      </mesh>
    </>
  )
}

function Pipeline() {
  const { gl, size } = useThree()
  const still = useMemo(() => {
    const scene = new Scene()
    scene.background = new Color(ink)
    scene.fog = null
    return scene
  }, [])
  const camera = useMemo(() => {
    const cam = new PerspectiveCamera(30, 1, 0.1, 30)
    cam.position.set(0.1, 1.15, 2.55)
    cam.lookAt(0, 0.16, 0)
    return cam
  }, [])
  const target = useFBO()
  const material = useRef<ShaderMaterial>(null)
  const atlas = useMemo(() => makeGlyphAtlas(), [])
  const res = useMemo(() => new Vector2(), [])

  useEffect(() => () => atlas.dispose(), [atlas])

  useFrame(() => {
    camera.aspect = size.width / Math.max(size.height, 1)
    camera.updateProjectionMatrix()
    gl.setRenderTarget(target)
    gl.render(still, camera)
    gl.setRenderTarget(null)
    if (material.current) {
      material.current.uniforms.tMap.value = target.texture
      material.current.uniforms.uRes.value = res.set(size.width, size.height)
      material.current.uniforms.uMode.value = getRaster().mode
    }
  })

  const uniforms = useMemo(
    () => ({
      tMap: { value: target.texture },
      tAtlas: { value: atlas },
      uRes: { value: new Vector2(size.width, size.height) },
      uMode: { value: 0 },
    }),
    [atlas, target.texture, size.width, size.height],
  )

  return (
    <>
      {createPortal(<StillLife />, still)}
      <mesh frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          ref={material}
          args={[{ uniforms, vertexShader: vertex, fragmentShader: fragment }]}
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
    </>
  )
}

export function RasterCanvas() {
  return (
    <Canvas
      className="raster-canvas"
      shadows
      dpr={[1, 1.5]}
      orthographic
      camera={{ position: [0, 0, 1], zoom: 1 }}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1
        gl.outputColorSpace = SRGBColorSpace
        camera.position.set(0, 0, 1)
      }}
    >
      <color attach="background" args={[ink]} />
      <Pipeline />
    </Canvas>
  )
}
