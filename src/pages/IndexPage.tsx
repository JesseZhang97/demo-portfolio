import { Link } from "react-router-dom"
import { motion } from "motion/react"
import { works } from "../catalog"
import "./IndexPage.css"

const ease = [0.16, 1, 0.3, 1] as const

export function IndexPage() {
  return (
    <main className="index">
      <motion.header
        className="index-head"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.96, ease }}
      >
        <p className="label">Jesse Zhang</p>
        <h1 className="display index-title">Works</h1>
        <p className="index-lede">
          Five studies in type, motion, and interaction.
          <br />
          One set of rules.
        </p>
      </motion.header>

      <ol className="index-list">
        {works.map((work, index) => {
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
            <motion.li
              key={work.id}
              className="index-row"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.96, delay: 0.18 + index * 0.06, ease }}
            >
              <Link
                className={work.status === "ready" ? "index-link" : "index-link is-structure"}
                to={work.path}
              >
                {inner}
              </Link>
            </motion.li>
          )
        })}
      </ol>
    </main>
  )
}
