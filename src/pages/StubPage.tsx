import { Link } from "react-router-dom"
import { workByPath } from "../catalog"
import "./StubPage.css"

export function StubPage({ path }: { path: string }) {
  const work = workByPath(path)

  if (!work) {
    return null
  }

  return (
    <main className="stub">
      <p className="label">
        <Link to="/">Works</Link>
        <span aria-hidden="true"> / </span>
        {work.number}
      </p>
      <h1 className="display stub-title">{work.title}</h1>
      <p className="stub-zh">{work.titleZh}</p>
      <p className="stub-note">
        The structure is in place. This piece is not built yet.
      </p>
    </main>
  )
}
