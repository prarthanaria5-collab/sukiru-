import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { useState } from 'react'

const STATUS_STYLES = {
  pending:   { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: 'rgba(245,158,11,0.3)' },
  confirmed: { bg: 'rgba(6,182,212,0.15)',  color: '#22d3ee', border: 'rgba(6,182,212,0.3)' },
  completed: { bg: 'rgba(16,185,129,0.15)', color: '#34d399', border: 'rgba(16,185,129,0.3)' },
  cancelled: { bg: 'rgba(244,63,94,0.15)',  color: '#fb7185', border: 'rgba(244,63,94,0.3)' },
}

export default function SessionCard({ session, onUpdate }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const s = STATUS_STYLES[session.status] || STATUS_STYLES.pending
  const isTeacher = user?.id === session.teacher_id
  const other = isTeacher ? session.learner : session.teacher
  const date = new Date(session.scheduled_at)

  const handleComplete = async () => {
    setLoading(true)
    try {
      await api.put(`/sessions/${session.id}/complete`)
      onUpdate?.()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
    finally { setLoading(false) }
  }

  const handleCancel = async () => {
    if (!confirm('Cancel this session and get a refund?')) return
    setLoading(true)
    try {
      await api.put(`/sessions/${session.id}/cancel`)
      onUpdate?.()
    } catch (e) { alert(e.response?.data?.message || 'Error') }
    finally { setLoading(false) }
  }

  return (
    <div id={`session-card-${session.id}`} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="avatar avatar-md">{other?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>{other?.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{isTeacher ? '🎓 You are teaching' : '📚 You are learning'}</div>
          </div>
        </div>
        <span style={{
          padding: '4px 12px', borderRadius: 'var(--radius-full)', fontSize: 12, fontWeight: 600,
          background: s.bg, color: s.color, border: `1px solid ${s.border}`
        }}>{session.status}</span>
      </div>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Skill</div>
          <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>{session.skill?.icon} {session.skill?.name}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</div>
          <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>{date.toLocaleDateString()}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Time</div>
          <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Duration</div>
          <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>{session.duration_minutes} min</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Credits</div>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#fbbf24', marginTop: 2 }}>⚡ {session.credit_cost}</div>
        </div>
      </div>

      {session.status === 'confirmed' && (
        <div className="flex gap-3" style={{ marginTop: 4 }}>
          {isTeacher && (
            <button id={`complete-session-${session.id}`} className="btn btn-primary btn-sm" onClick={handleComplete} disabled={loading}>
              ✅ Mark Complete
            </button>
          )}
          <button id={`cancel-session-${session.id}`} className="btn btn-danger btn-sm" onClick={handleCancel} disabled={loading}>
            Cancel
          </button>
        </div>
      )}
    </div>
  )
}
