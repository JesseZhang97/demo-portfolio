# Works

Visual studies in type, motion, and interaction. Five separate pieces, one design language.

1. **Type & Stage** — typography and WebGL objects in the same room *(this branch)*
2. **Scroll brew** — a scroll-driven coffee ritual *(structure only)*
3. **Short play** — an original playable narrative *(structure only)*
4. **Raster lab** — a playable ASCII / dither / type study *(structure only)*
5. **Generated ride** — a short 3D journey from a date or a riding season *(structure only)*

The shared design language is in [DESIGN.md](./DESIGN.md). Fonts are Fraunces Variable and Geist Variable, both OFL-1.1, self-hosted.

## Preview

```bash
npm install
npm run dev
```

Then open the printed URL (Vite’s default is `http://localhost:5173`). The index lists all five works. Only *Type & Stage* is built out on this branch.

```bash
npm run build
npm run preview
```

## Stack

React, Vite, React Three Fiber, Drei, custom GLSL, GSAP, Motion.
