import { isImageUrl } from '../utils/links.js'
import { projectLinks, projectTags, sortProjects } from '../utils/projects.js'
import { ArrowUpRightIcon, PlusIcon } from './Icons.jsx'
import SplitText from './SplitText.jsx'

const TONES = ['accent', 'ink', 'accent-2']
const pad = (value) => String(value).padStart(2, '0')
// Length of the longest word, used to size the poster text so it never breaks mid-word.
const longestWord = (text) => Math.max(...String(text).split(/\s+/).map((word) => [...word].length), 2)

export default function Projects({ projects }) {
  const ordered = sortProjects(projects)

  return (
    <section className="section work" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-head">
          <h2 className="section-title" id="work-title" aria-label="Selected work" data-reveal="split">
            <SplitText text="Selected work" />
          </h2>
          <p className="section-count label" data-reveal="up">{pad(ordered.length)} {ordered.length === 1 ? 'project' : 'projects'}</p>
        </div>
        <ol className="work-list">
          {ordered.map((project, index) => (
            <li className="work-card" style={{ '--i': index }} data-reveal="up" key={project.id || project.title}>
              <ProjectCard project={project} index={index} total={ordered.length} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// Fills the outlined category word with ink up to the mouse, wherever it is on the card.
function fillWord(event) {
  const word = event.currentTarget.querySelector('.poster-word')
  if (!word || event.pointerType !== 'mouse') return
  const box = word.getBoundingClientRect()
  const share = ((event.clientX - box.left) / box.width) * 100
  word.style.setProperty('--fill', `${Math.min(100, Math.max(0, share)).toFixed(1)}%`)
}

function emptyWord(event) {
  event.currentTarget.querySelector('.poster-word')?.style.removeProperty('--fill')
}

// One project as it appears on the site; the admin uses it as a live preview.
export function ProjectCard({ project, index = 0, total = 1 }) {
  const tags = projectTags(project.tech_stack)
  const links = projectLinks(project)
  const hasImage = isImageUrl(project.image_url)

  return (
    <article className="work-card-inner" onPointerMove={fillWord} onPointerLeave={emptyWord}>
      <div className="work-media">
        {hasImage ? (
          <img
            src={project.image_url}
            alt={`Screenshot of ${project.title}`}
            width="1600"
            height="1000"
            loading="lazy"
            decoding="async"
          />
        ) : (
          // Until a screenshot is uploaded, the card shows the project's category as a poster.
          <div className="work-poster" data-tone={TONES[index % TONES.length]} aria-hidden="true">
            <span className="poster-top label">
              <span>{pad(index + 1)}</span>
              <PlusIcon />
            </span>
            <span
              className="poster-word"
              data-word={project.category || project.title}
              style={{ '--len': longestWord(project.category || project.title) }}
            >
              {project.category || project.title}
            </span>
          </div>
        )}
      </div>
      <div className="work-info">
        <p className="work-index label">
          <span>{pad(index + 1)} / {pad(total)}</span>
          {project.category && <span>{project.category}</span>}
        </p>
        <h3>{project.title}</h3>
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
    </article>
  )
}
