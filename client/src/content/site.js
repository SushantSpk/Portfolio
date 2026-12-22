// Everything the public page says that is not managed in the admin dashboard lives here.
// Profile details (name, role, bio, location, email, photo, resume) and projects come from
// the admin dashboard; this file holds the rest. Edit the text here, not in the components.
//
// Keep every claim true and checkable. Sections with an empty list are hidden.

export const site = {
  // Used for link previews and search results when SITE_URL is not set at build time.
  title: 'Sushant Sapkota - AI & Automation Engineer',
  description:
    'Sushant Sapkota is an AI & automation engineer who builds automation workflows and full-stack software products.',
  // Check both links point to your own accounts.
  social: {
    github: 'https://github.com/SushantSpk',
    linkedin: 'https://www.linkedin.com/in/sushantsapkota',
  },
}

export const hero = {
  // Shown next to your location in the first screen. Leave empty to hide it.
  availability: 'Available for select projects',
}

// What you do, in a few words each. Shown in the moving band under the first screen and on the
// cards that swing around in it. Keep every item true.
export const disciplines = ['AI automation', 'Web development', 'Meta Ads', 'Workflow consulting', 'Video editing']

export const about = {
  // Your own words about how you work and what you care about. One idea per paragraph.
  paragraphs: [
    'I find where work breaks down and engineer the system that fixes it.',
  ],
}

// Newest first. The section is hidden when this list is empty.
// `url` is optional: when it is set, the organisation name links to it.
// Replace the placeholder organisation names with real ones before publishing.
export const experience = [
  {
    // Add the year you started, for example '2025 - Present'.
    period: 'Present',
    role: 'Marketing and Meta Ads Head',
    organization: 'Avernek Technologies Pvt. Ltd.',
    url: 'https://avernek.com',
  },
  {
    period: '2024 - Present',
    role: 'Founder & Lead Engineer',
    organization: 'Independent Studio',
    summary: 'Designing and building AI automation systems and full-stack products for companies.',
  },
  {
    period: '2022 - 2024',
    role: 'Full-Stack Developer',
    organization: 'Product and Platform Teams',
    summary: 'Shipped inventory, event, and management platforms used in production.',
  },
  {
    period: '2021 - 2022',
    role: 'Automation Engineer',
    organization: 'Operations and Integrations',
    summary: 'Built automation pipelines connecting business tools and reducing manual work.',
  },
  {
    period: '2020 - 2021',
    role: 'Developer and Video Editor',
    organization: 'Freelance',
    summary: 'Built web apps while producing product videos that made tools easy to understand.',
  },
]

export const skills = [
  { group: 'AI & automation', tools: ['LLM agents', 'RAG', 'OpenAI', 'n8n', 'Make', 'Zapier'] },
  { group: 'Full-stack development', tools: ['React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL'] },
  { group: 'Architecture & infrastructure', tools: ['System design', 'Docker', 'CI/CD', 'AWS'] },
  { group: 'Business systems', tools: ['CRM', 'ERP', 'Reporting', 'Process mapping'] },
  { group: 'Video editing', tools: ['Premiere', 'After Effects'] },
]

export const services = [
  {
    title: 'AI automation',
    summary: 'Workflows that take repetitive operations off your team.',
    includes: ['Agentic process automation', 'LLM and RAG integrations', 'Tool and API orchestration'],
  },
  {
    title: 'Full-stack web development',
    summary: 'Web apps and dashboards, from database to interface.',
    includes: ['Web apps and dashboards', 'APIs and databases', 'Auth, billing and roles'],
  },
  {
    title: 'Workflow and systems consulting',
    summary: 'Process reviews and architecture plans before anything gets built.',
    includes: ['Process analysis and mapping', 'Architecture planning', 'Reliability review'],
  },
]

export const contact = {
  heading: 'Let’s talk',
  intro: 'Need something built or automated? Tell me about the problem you want to solve. I’ll reply within a day.',
}

// Removed from the page because they could not be backed up:
// - hero stats ("20+ systems shipped", "5 yrs", "40k+ hours saved")
// - the animated bar chart and "status: building intelligent systems" card
// Add numbers back only if you can show where they come from.
