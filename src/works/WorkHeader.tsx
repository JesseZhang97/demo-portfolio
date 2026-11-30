import { Link } from "react-router-dom"
import "./WorkHeader.css"

export function WorkHeader({
  number,
  titleZh,
}: {
  number: string
  titleZh: string
}) {
  return (
    <header className="work-top">
      <p className="label">
        <Link to="/">Works</Link>
        <span aria-hidden="true"> / {number}</span>
      </p>
      <p className="label work-zh">{titleZh}</p>
    </header>
  )
}
