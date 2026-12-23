import { services, skills } from '../content/site.js'
import { ArrowUpRightIcon } from './Icons.jsx'
import SplitText from './SplitText.jsx'

const pad = (value) => String(value).padStart(2, '0')

export default function Services() {
  if (services.length === 0 && skills.length === 0) return null

  return (
    <section className="section services" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="section-head">
          <h2 className="section-title" id="services-title" aria-label="Services" data-reveal="split">
            <SplitText text="Services" />
          </h2>
        </div>

        {services.length > 0 && (
          <ol className="service-list">
            {services.map((service, index) => (
              <li className="service" key={service.title} data-reveal="up">
                <span className="service-num label">{pad(index + 1)}</span>
                <div className="service-main">
                  <h3>{service.title}</h3>
                  <p className="service-summary">{service.summary}</p>
                </div>
                <ul className="service-includes" aria-label={`${service.title} includes`}>
                  {service.includes.map((item) => <li key={item}>{item}</li>)}
                </ul>
                <a className="service-cta" href="#contact">
                  <span className="sr-only">Ask about {service.title}</span>
                  <ArrowUpRightIcon />
                </a>
              </li>
            ))}
          </ol>
        )}

        {skills.length > 0 && (
          <div className="toolkit" id="skills">
            <h3 className="sub-title label">Toolkit</h3>
            <dl className="toolkit-grid">
              {skills.map(({ group, tools }) => (
                <div className="toolkit-group" key={group} data-reveal="up">
                  <dt>{group}</dt>
                  {tools.map((tool) => <dd key={tool}>{tool}</dd>)}
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  )
}
