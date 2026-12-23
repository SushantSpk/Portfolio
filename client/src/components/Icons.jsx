// Small inline icons. All are decorative (aria-hidden); the surrounding link or button carries the label.
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
}

// An arrow and its replacement. When the link or button around it is pointed at, the first one
// leaves and the second follows it in (see "Arrow swap" in styles.css).
function SwappingArrow({ path, down = false }) {
  return (
    <span className={`arrow${down ? ' arrow--down' : ''}`} aria-hidden="true">
      <svg {...base}><path d={path} /></svg>
      <svg {...base}><path d={path} /></svg>
    </span>
  )
}

export function ArrowUpRightIcon() {
  return <SwappingArrow path="M7 17 17 7M8 7h9v9" />
}

export function ArrowDownIcon() {
  return <SwappingArrow path="M12 5v14M6 13l6 6 6-6" down />
}

export function CheckIcon() {
  return (
    <svg {...base}>
      <path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

export function PlusIcon() {
  return (
    <svg {...base}>
      <path d="M12 4v16M4 12h16" />
    </svg>
  )
}

export function MoonIcon(props) {
  return (
    <svg {...base} {...props}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}

export function SunIcon(props) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2v2.4M12 19.6V22M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7" />
    </svg>
  )
}

export function MenuIcon() {
  return (
    <svg {...base}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg {...base}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

export function EmailIcon() {
  return (
    <svg {...base}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  )
}

export function LinkedInIcon() {
  return (
    <svg {...base}>
      <path d="M16 8a6 6 0 0 1 6 6v6h-4v-6a2 2 0 0 0-4 0v6h-4v-6a6 6 0 0 1 6-6z" />
      <path d="M6 9H2v11h4z" />
      <path d="M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
    </svg>
  )
}

export function GitHubIcon() {
  return (
    <svg {...base}>
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-1-2.6c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.3-3.5 1.3a12 12 0 0 0-6 0C6.1 1.2 5 1.5 5 1.5a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 3.5 8.5c0 5 3 6.2 6 6.5a3.4 3.4 0 0 0-1 2.6V22" />
    </svg>
  )
}

export function DashboardIcon() {
  return (
    <svg {...base}>
      <rect x="3.5" y="3.5" width="7" height="9" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="5" rx="1.5" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="1.5" />
      <rect x="3.5" y="15.5" width="7" height="5" rx="1.5" />
    </svg>
  )
}

export function ProjectsIcon() {
  return (
    <svg {...base}>
      <path d="m12 3 9 5-9 5-9-5z" />
      <path d="m3 12.5 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </svg>
  )
}

export function ProfileIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="8" r="4.2" />
      <path d="M4 20.5c.8-4 4-6 8-6s7.2 2 8 6" />
    </svg>
  )
}

export function UploadIcon() {
  return (
    <svg {...base}>
      <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
    </svg>
  )
}

export function SignOutIcon() {
  return (
    <svg {...base}>
      <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />
    </svg>
  )
}
