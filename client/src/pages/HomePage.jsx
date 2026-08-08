import { useNavigate } from 'react-router-dom'
import styles from './HomePage.module.css'

/** Landing page – creates a room via POST then navigates into it. */
export default function HomePage() {
  const navigate = useNavigate()

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('/create_room', { method: 'POST', redirect: 'manual' })
      // Flask redirects to /room/<code>; extract the code from the Location header.
      const location = res.headers.get('location') || res.url
      const match = location.match(/\/room\/([A-Z0-9]+)/i)
      if (match) {
        navigate(`/room/${match[1]}`)
      } else {
        // Fallback: let browser follow the redirect naturally.
        window.location.href = '/create_room'
      }
    } catch {
      window.location.href = '/create_room'
    }
  }

  return (
    <div className={styles.page}>
      {/* Animated blood-cell particles */}
      <Particles />

      <div className={styles.card}>
        {/* Pulse icon */}
        <div className={styles.iconWrap} aria-hidden="true">
          <HeartPulseIcon />
        </div>

        <h1 className={styles.title}>HealthChat</h1>
        <p className={styles.subtitle}>
          Real-time group chat for health-focused teams
        </p>

        <form onSubmit={handleCreate}>
          <button type="submit" className={styles.btn}>
            Create a Room
          </button>
        </form>

        {/* Health status strip */}
        <div className={styles.vitals} aria-label="Demo vital signs">
          <VitalBadge label="Heart Rate" value="72 bpm" />
          <VitalBadge label="SpO₂" value="98 %" />
          <VitalBadge label="BP" value="120/80" />
        </div>
      </div>
    </div>
  )
}

function VitalBadge({ label, value }) {
  return (
    <div className={styles.badge}>
      <span className={styles.badgeLabel}>{label}</span>
      <span className={styles.badgeValue}>{value}</span>
    </div>
  )
}

function HeartPulseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
         className="" aria-hidden="true">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  )
}

function Particles() {
  // 60 blood-cell style particles
  const items = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    size: Math.random() * 8 + 4,
    top: Math.random() * 100,
    left: Math.random() * 100,
    delay: Math.random() * 8,
    duration: Math.random() * 6 + 6,
  }))

  return (
    <div className={styles.particles} aria-hidden="true">
      {items.map((p) => (
        <span
          key={p.id}
          className={styles.particle}
          style={{
            width: p.size,
            height: p.size,
            top: `${p.top}vh`,
            left: `${p.left}vw`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  )
}
