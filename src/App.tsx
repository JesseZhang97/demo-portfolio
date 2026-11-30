import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router-dom"
import { IndexPage } from "./pages/IndexPage"

const TypeStagePage = lazy(() =>
  import("./works/type-stage/TypeStagePage").then((module) => ({
    default: module.TypeStagePage,
  })),
)

const BrewPage = lazy(() =>
  import("./works/brew/BrewPage").then((module) => ({
    default: module.BrewPage,
  })),
)

const StoryPage = lazy(() =>
  import("./works/story/StoryPage").then((module) => ({
    default: module.StoryPage,
  })),
)

const RasterPage = lazy(() =>
  import("./works/raster/RasterPage").then((module) => ({
    default: module.RasterPage,
  })),
)

const JourneyPage = lazy(() =>
  import("./works/journey/JourneyPage").then((module) => ({
    default: module.JourneyPage,
  })),
)

function StageFallback() {
  return <div className="stage-fallback" />
}

export function App() {
  return (
    <Suspense fallback={<StageFallback />}>
      <Routes>
        <Route path="/" element={<IndexPage />} />
        <Route path="/type-stage" element={<TypeStagePage />} />
        <Route path="/brew" element={<BrewPage />} />
        <Route path="/story" element={<StoryPage />} />
        <Route path="/raster" element={<RasterPage />} />
        <Route path="/journey" element={<JourneyPage />} />
      </Routes>
    </Suspense>
  )
}
