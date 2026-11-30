import { Link } from "react-router-dom"
import { works } from "../catalog"
import "./IndexPage.css"

export function IndexPage() {
  return (
    <main className="index">
      <header className="index-head">
        <p className="label">Jesse Zhang</p>
        <h1 className="display index-title">Works</h1>
        <p className="index-lede">
          Five studies in type, motion, and interaction. One set of rules.
        </p>
      </header>

      <ol className="index-list">
        {works.map((work) => {
          const inner = (
            <>
              <span className="index-num">{work.number}</span>
              <span className="index-names">
                <span className="display index-en">{work.title}</span>
                <span className="index-zh">{work.titleZh}</span>
              </span>
              <span className="index-lede-row">{work.lede}</span>
              <span className="index-state">
                {work.status === "ready" ? "Enter" : "Structure"}
              </span>
            </>
          )

          return (
            <li key={work.id} className="index-row">
              <Link
                className={work.status === "ready" ? "index-link" : "index-link is-structure"}
                to={work.path}
              >
                {inner}
              </Link>
            </li>
          )
        })}
      </ol>
    </main>
  )
}
