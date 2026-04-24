import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  { icon: '⚡', title: 'Skill Credits', desc: 'Earn credits by teaching, spend them to learn. A fair economy for everyone.' },
  { icon: '🎯', title: 'Short Sessions', desc: '30-60 min focused sessions that respect your schedule and maximize learning.' },
  { icon: '🌐', title: 'Any Skill', desc: 'From coding to guitar, languages to design — teach what you know, learn what you love.' },
  { icon: '⭐', title: 'Verified Reviews', desc: 'Real ratings from real sessions help you find the best teachers.' },
  { icon: '🏆', title: 'Leaderboard', desc: 'Top teachers earn recognition and bonus credits for excellent sessions.' },
  { icon: '🚀', title: 'Welcome Bonus', desc: 'New users get 50 free credits to book their first sessions instantly.' },
]

const STEPS = [
  { num: '01', title: 'Create Profile', desc: 'Add the skills you can teach and what you want to learn.' },
  { num: '02', title: 'Browse & Book', desc: 'Find teachers for any skill and book a session with your credits.' },
  { num: '03', title: 'Learn & Teach', desc: 'Complete sessions, earn credits, and grow your knowledge network.' },
]

export default function Landing() {
  const { user } = useAuth()
  return (
    <div>
      {/* Hero */}
      <section style={{
        minHeight: '92vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--gradient-hero)', position: 'relative', overflow: 'hidden'
      }}>
        {/* BG orbs */}
        <div style={{ position: 'absolute', top: '10%', left: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div className="container text-center" style={{ position: 'relative', zIndex: 1 }}>
          <div className="badge badge-purple" style={{ fontSize: 13, padding: '6px 16px', marginBottom: 24, display: 'inline-flex' }}>
            ⚡ Free 50 credits when you join
          </div>
          <h1 style={{ fontSize: 'clamp(40px, 7vw, 80px)', fontWeight: 900, lineHeight: 1.1, marginBottom: 24 }}>
            Learn Anything.<br />
            <span className="gradient-text">Teach Everything.</span>
          </h1>
          <p style={{ fontSize: 'clamp(16px, 2.5vw, 20px)', color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 40px', lineHeight: 1.7 }}>
            A peer-to-peer platform where knowledge is currency. Teach your skills to earn credits. Spend credits to learn from others.
          </p>
          <div className="flex justify-center gap-4" style={{ flexWrap: 'wrap' }}>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">Go to Dashboard →</Link>
            ) : (
              <>
                <Link to="/register" id="hero-get-started" className="btn btn-primary btn-lg">Start for Free →</Link>
                <Link to="/browse" className="btn btn-secondary btn-lg">Browse Skills</Link>
              </>
            )}
          </div>
          {/* Stats row */}
          <div className="flex justify-center gap-8" style={{ marginTop: 64, flexWrap: 'wrap' }}>
            {[['24+', 'Skills Available'], ['50', 'Welcome Credits'], ['0', 'Cost to Join'], ['∞', 'Learning Potential']].map(([val, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 32, fontWeight: 900, fontFamily: 'var(--font-display)' }} className="gradient-text">{val}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <div className="text-center" style={{ marginBottom: 56 }}>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', marginBottom: 12 }}>How It Works</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 17 }}>Three simple steps to start your learning journey</p>
          </div>
          <div className="grid grid-3 gap-6">
            {STEPS.map((step) => (
              <div key={step.num} className="card" style={{ textAlign: 'center', padding: 40, position: 'relative' }}>
                <div style={{
                  fontSize: 64, fontWeight: 900, fontFamily: 'var(--font-display)',
                  background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  lineHeight: 1, marginBottom: 20, opacity: 0.4
                }}>{step.num}</div>
                <h3 style={{ fontSize: 20, marginBottom: 10 }}>{step.title}</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <div className="text-center" style={{ marginBottom: 56 }}>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', marginBottom: 12 }}>Everything You Need</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 17 }}>Built for learners and teachers alike</p>
          </div>
          <div className="grid grid-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 32 }}>{f.icon}</div>
                <h3 style={{ fontSize: 17 }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container text-center">
          <div style={{
            background: 'var(--gradient-card)', border: '1px solid var(--border-active)',
            borderRadius: 'var(--radius-xl)', padding: 'clamp(40px, 6vw, 80px)',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', marginBottom: 16 }}>Ready to Start Learning?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 18, marginBottom: 32 }}>
              Join Sukiru Intercambio today and get 50 free credits to book your first session.
            </p>
            <Link to="/register" id="cta-register" className="btn btn-primary btn-lg">
              Join Sukiru Intercambio — It's Free ✨
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: 'var(--bg-primary)', borderTop: '1px solid var(--border)', padding: '32px 0', textAlign: 'center' }}>
        <div className="container">
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
            Sukiru <span className="gradient-text">Intercambio</span>
          </span>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 8 }}>
            Peer-to-Peer Knowledge Exchange Platform · Built for Hackathon 2026
          </p>
        </div>
      </footer>
    </div>
  )
}
