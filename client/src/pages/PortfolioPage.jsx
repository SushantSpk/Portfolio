import { useEffect, useState } from 'react'
import { getProfile, getProjects } from '../api/portfolioApi.js'
import About from '../components/About.jsx'
import Contact from '../components/Contact.jsx'
import Experience from '../components/Experience.jsx'
import Footer from '../components/Footer.jsx'
import Hero from '../components/Hero.jsx'
import Navbar from '../components/Navbar.jsx'
import Projects from '../components/Projects.jsx'
import Services from '../components/Services.jsx'
import Skills from '../components/Skills.jsx'
import { fallbackProfile, fallbackProjects } from '../data/fallbackData.js'

function initialProfile(initialData) {
  return { ...fallbackProfile, ...(initialData?.profile || {}) }
}

function initialProjects(initialData) {
  const projects = initialData?.projects
  return Array.isArray(projects) && projects.length > 0 ? projects : fallbackProjects
}

// initialData is the content the page was pre-rendered with at build time. Starting from the
// same data lets React take over the existing HTML; fresh content is then fetched from the API.
export default function PortfolioPage({ initialData }) {
  const [profile, setProfile] = useState(() => initialProfile(initialData))
  const [projects, setProjects] = useState(() => initialProjects(initialData))

  useEffect(() => {
    let active = true
    let lastLoadedAt = 0

    async function loadContent() {
      lastLoadedAt = Date.now()
      const [profileResult, projectsResult] = await Promise.allSettled([getProfile(), getProjects()])
      if (!active) return

      if (profileResult.status === 'fulfilled' && profileResult.value) {
        setProfile({ ...fallbackProfile, ...profileResult.value })
      }

      if (projectsResult.status === 'fulfilled') {
        const projectsData = projectsResult.value
        if (Array.isArray(projectsData) && projectsData.length > 0) setProjects(projectsData)
      }
      // If a request fails, the page keeps the content it already shows.
    }

    loadContent()
    // Pick up admin edits when the tab becomes visible again, at most once a minute.
    const refreshWhenVisible = () => {
      if (!document.hidden && Date.now() - lastLoadedAt > 60_000) loadContent()
    }

    document.addEventListener('visibilitychange', refreshWhenVisible)

    return () => {
      active = false
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar profile={profile} />
      <main id="main" tabIndex={-1}>
        <Hero profile={profile} />
        <Projects projects={projects} />
        <About profile={profile} />
        <Experience resumeUrl={profile.resume_url} />
        <Skills />
        <Services />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
    </>
  )
}
