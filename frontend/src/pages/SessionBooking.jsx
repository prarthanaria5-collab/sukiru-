import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import StarRating from '../components/StarRating'
import QuizModal from '../components/QuizModal'

export default function SessionBooking() {
  const { teacherId, skillId } = useParams()
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const [teacher, setTeacher] = useState(null)
  const [skill, setSkill] = useState(null)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('10:00')
  const [duration, setDuration] = useState(30)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [error, setError] = useState('')
  const [showQuizModal, setShowQuizModal] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    const fetch = async () => {
      const [teacherRes, skillRes] = await Promise.all([
        api.get(`/users/${teacherId}`),
        api.get(`/skills?search=`)
      ])
      setTeacher(teacherRes.data.user)
      const found = skillRes.data.skills.find(s => s.id === parseInt(skillId))
      setSkill(found)
      setPageLoading(false)
    }
    fetch()
  }, [teacherId, skillId])

  const creditCost = Math.ceil(duration / 30) * 10
  const canAfford = user?.credits_balance >= creditCost

  const handleBook = async (e) => {
    e.preventDefault()
    if (!canAfford) return setError(`Not enough credits. You need ${creditCost}, you have ${user.credits_balance}.`)
    setLoading(true); setError('')
    try {
      const scheduledAt = new Date(`${date}T${time}:00`).toISOString()
      const res = await api.post('/sessions', {
        teacher_id: parseInt(teacherId),
        skill_id: parseInt(skillId),
        scheduled_at: scheduledAt,
        duration_minutes: duration,
        notes
      })
      updateUser({ ...user, credits_balance: res.data.credits_remaining })
      setIsSuccess(true)
      // navigate('/sessions', { state: { success: 'Session booked successfully! 🎉' } })
    } catch (e) {
      setError(e.response?.data?.message || 'Booking failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (pageLoading) return <div className="loading-page"><div className="spinner" /></div>

  // Min date = today
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 720 }}>
        <Link to="/browse" style={{ color: 'var(--text-secondary)', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 32 }}>
          ← Back to Browse
        </Link>

        <div className="page-header">
          <h1 className="page-title">Book a Session</h1>
          <p className="page-subtitle">Schedule your {skill?.name} session with {teacher?.name}.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
          {/* Form */}
          <div className="card">
            {!isSuccess ? (
              <form onSubmit={handleBook} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {error && <div className="alert alert-error">{error}</div>}
              <div className="form-group">
                <label className="form-label">Skill</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 22 }}>{skill?.icon}</span>
                  <span style={{ fontWeight: 600 }}>{skill?.name}</span>
                  <span className="badge badge-purple" style={{ marginLeft: 'auto' }}>{skill?.category}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="session-date">Date</label>
                  <input id="session-date" type="date" className="form-input" min={today} required
                    value={date} onChange={e => setDate(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="session-time">Time</label>
                  <input id="session-time" type="time" className="form-input" required
                    value={time} onChange={e => setTime(e.target.value)} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Duration</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {[30, 60, 90].map(d => (
                    <button key={d} type="button" id={`duration-${d}`}
                      onClick={() => setDuration(d)}
                      style={{
                        flex: 1, padding: '10px', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 600, cursor: 'pointer',
                        border: `1px solid ${duration === d ? 'var(--accent-primary)' : 'var(--border)'}`,
                        background: duration === d ? 'rgba(139,92,246,0.2)' : 'var(--bg-card)',
                        color: duration === d ? '#a78bfa' : 'var(--text-secondary)', transition: 'var(--transition)'
                      }}>
                      {d} min<br />
                      <span style={{ fontSize: 11, fontWeight: 400 }}>⚡ {Math.ceil(d / 30) * 10} credits</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="session-notes">Session Notes (optional)</label>
                <textarea id="session-notes" className="form-textarea" placeholder="Tell your teacher what you'd like to focus on..."
                  value={notes} onChange={e => setNotes(e.target.value)} style={{ minHeight: 80 }} />
              </div>

              <button id="book-confirm-btn" type="submit" className="btn btn-primary" disabled={loading || !canAfford} style={{ marginTop: 8 }}>
                {loading ? 'Booking...' : `Confirm Booking · ⚡ ${creditCost} Credits`}
              </button>

              {!canAfford && (
                <div className="alert alert-error">
                  ⚠️ Not enough credits! You need {creditCost} but have {user?.credits_balance}. Teach sessions to earn more.
                </div>
              )}
            </form>
          ) : (
              <div className="text-center" style={{ padding: '40px 20px' }}>
                <div style={{ fontSize: 60, marginBottom: 20 }}>📅</div>
                <h2 style={{ fontSize: 28, marginBottom: 12 }}>Booking Successful!</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 32 }}>
                  Your session with {teacher?.name} has been scheduled.
                </p>
                <div className="card" style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid var(--accent-primary)', marginBottom: 32 }}>
                  <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 12 }}>🎁 Bonus Reward Opportunity!</p>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 20 }}>
                    Take a quick quiz about our platform and earn up to <strong>10 credits</strong> back!
                  </p>
                  <button className="btn btn-primary" onClick={() => setShowQuizModal(true)}>🧠 Take Quiz Now</button>
                </div>
                <button className="btn btn-ghost" onClick={() => navigate('/sessions')}>Go to Session History</button>
              </div>
            )}
          </div>

          {/* Teacher info sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card" style={{ background: 'var(--gradient-card)' }}>
              <div style={{ textAlign: 'center', paddingBottom: 16 }}>
                <div className="avatar avatar-xl" style={{ margin: '0 auto 12px' }}>{teacher?.name?.[0]?.toUpperCase()}</div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{teacher?.name}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>
                  {teacher?.bio?.slice(0, 80) || 'Passionate teacher'}
                </div>
              </div>
              <div className="divider" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  ['⚡', 'Your Balance', `${user?.credits_balance} credits`],
                  ['💸', 'Session Cost', `${creditCost} credits`],
                  ['✅', 'Remaining', `${Math.max(0, (user?.credits_balance || 0) - creditCost)} credits`],
                ].map(([icon, label, val]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{icon} {label}</span>
                    <span style={{ fontWeight: 600 }}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
            <Link to={`/profile/${teacherId}`} className="btn btn-secondary w-full">View Full Profile</Link>
          </div>
        </div>
        <QuizModal 
          isOpen={showQuizModal} 
          onClose={() => { setShowQuizModal(false); navigate('/sessions'); }}
          onReward={() => { /* refresh logic handled by updateUser elsewhere */ }}
        />
      </div>
    </div>
  )
}
