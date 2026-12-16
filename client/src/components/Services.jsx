import { services } from '../content/site.js'

export default function Services() {
  if (services.length === 0) return null

  return (
    <section className="section" id="services" aria-labelledby="services-title">
      <div className="wrap split">
        <h2 className="section-title" id="services-title">Services</h2>
        <div className="service-list">
          {services.map((service) => (
            <article className="service" key={service.title}>
              <div>
                <h3>{service.title}</h3>
                <p>{service.summary}</p>
              </div>
              <ul aria-label={`${service.title} includes`}>
                {service.includes.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
