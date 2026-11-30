import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router-dom"
import { IndexPage } from "./pages/IndexPage"
import { StubPage } from "./pages/StubPage"

const TypeStagePage = lazy(() =>
  import("./works/type-stage/TypeStagePage").then((module) => ({
    default: module.TypeStagePage,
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
        <Route path="/brew" element={<StubPage path="/brew" />} />
        <Route path="/story" element={<StubPage path="/story" />} />
        <Route path="/raster" element={<StubPage path="/raster" />} />
        <Route path="/journey" element={<StubPage path="/journey" />} />
      </Routes>
    </Suspense>
  )
}
