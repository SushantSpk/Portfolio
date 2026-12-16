import { skills } from '../content/site.js'

export default function Skills() {
  if (skills.length === 0) return null

  return (
    <section className="section" id="skills" aria-labelledby="skills-title">
      <div className="wrap split">
        <h2 className="section-title" id="skills-title">Skills &amp; tools</h2>
        <dl className="skill-list">
          {skills.map(({ group, tools }) => (
            <div className="skill-row" key={group}>
              <dt>{group}</dt>
              <dd>{tools.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
