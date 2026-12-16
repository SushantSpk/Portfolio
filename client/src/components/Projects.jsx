import { isImageUrl } from '../utils/links.js'
import { projectLinks, projectTags, sortProjects } from '../utils/projects.js'
import { ArrowUpRightIcon } from './Icons.jsx'

export default function Projects({ projects }) {
  const ordered = sortProjects(projects)

  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="wrap split">
        <h2 className="section-title" id="work-title">Selected work</h2>
        <ul className="work-list">
          {ordered.map((project) => (
            <ProjectItem project={project} key={project.id || project.title} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function ProjectItem({ project }) {
  const tags = projectTags(project.tech_stack)
  const links = projectLinks(project)
  const hasImage = isImageUrl(project.image_url)

  return (
    <li className={`work-item${hasImage ? ' has-media' : ''}`}>
      <div className="work-body">
        <div className="work-heading">
          <h3>{project.title}</h3>
          {project.category && <span className="work-category">{project.category}</span>}
        </div>
        {project.description && <p className="work-desc">{project.description}</p>}
        {tags.length > 0 && (
          <ul className="tag-list" aria-label="Built with">
            {tags.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
        )}
        {links.length > 0 && (
          <div className="work-links">
            {links.map(([label, url]) => (
              <a className="text-link" href={url} key={label} target="_blank" rel="noopener noreferrer">
                {label}
                <span className="sr-only"> for {project.title} (opens in a new tab)</span>
                <ArrowUpRightIcon />
              </a>
            ))}
          </div>
        )}
      </div>
      {hasImage && (
        <figure className="work-media">
          <img
            src={project.image_url}
            alt={`Screenshot of ${project.title}`}
            width="1600"
            height="1000"
            loading="lazy"
            decoding="async"
          />
        </figure>
      )}
    </li>
  )
}
