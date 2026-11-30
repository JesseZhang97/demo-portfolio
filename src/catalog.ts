export type WorkStatus = "ready" | "structure"

export type Work = {
  id: string
  number: string
  path: string
  title: string
  titleZh: string
  lede: string
  status: WorkStatus
}

export const works: Work[] = [
  {
    id: "type-stage",
    number: "01",
    path: "/type-stage",
    title: "Type & Stage",
    titleZh: "字体与舞台",
    lede: "DOM type and WebGL objects share one room.",
    status: "ready",
  },
  {
    id: "brew",
    number: "02",
    path: "/brew",
    title: "Scroll brew",
    titleZh: "滚动冲煮",
    lede: "A scroll-driven coffee ritual in real time.",
    status: "structure",
  },
  {
    id: "story",
    number: "03",
    path: "/story",
    title: "Short play",
    titleZh: "互动短篇",
    lede: "An original playable narrative.",
    status: "structure",
  },
  {
    id: "raster",
    number: "04",
    path: "/raster",
    title: "Raster lab",
    titleZh: "光栅实验室",
    lede: "ASCII, dither, and type as a playable piece.",
    status: "structure",
  },
  {
    id: "journey",
    number: "05",
    path: "/journey",
    title: "Generated ride",
    titleZh: "生成旅程",
    lede: "A short 3D journey from a date or a riding season.",
    status: "structure",
  },
]

export function workByPath(path: string): Work | undefined {
  return works.find((work) => work.path === path)
}
