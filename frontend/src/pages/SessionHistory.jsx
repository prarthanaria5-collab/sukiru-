import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import api from '../api/axios'
import SessionCard from '../components/SessionCard'

const TABS = ['All', 'Upcoming', 'Completed', 'Cancelled']

export default function SessionHistory() {
  const location = useLocation()
  const [sessions, setSessions] = useState([])
  const [tab, setTab] = useState('All')
  const [role, setRole] = useState('all')
  const [loading, setLoading] = useState(true)
  const [success] = useState(location.state?.success || '')

  const fetchSessions = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (tab !== 'All') params.append('status', tab.toLowerCase())
      if (role !== 'all') params.append('role', role)
      const res = await api.get(`/sessions?${params}`)
      setSessions(res.data.sessions || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchSessions() }, [tab, role])

  const upcoming = sessions.filter(s => s.status === 'confirmed' || s.status === 'pending')
  const completed = sessions.filter(s => s.status === 'completed')
  const cancelled = sessions.filter(s => s.status === 'cancelled')

  const displayed = tab === 'All' ? sessions
    : tab === 'Upcoming' ? upcoming
    : tab === 'Completed' ? completed
    : cancelled

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My <span className="gradient-text">Sessions</span></h1>
          <p className="page-subtitle">Track all your teaching and learning sessions.</p>
        </div>

        {success && <div className="alert alert-success">{success}</div>}

        {/* Stats */}
        <div className="grid grid-3 gap-4" style={{ marginBottom: 32 }}>
          {[
            { label: 'Upcoming', val: upcoming.length, color: '#22d3ee' },
            { label: 'Completed', val: completed.length, color: '#34d399' },
            { label: 'Cancelled', val: cancelled.length, color: '#fb7185' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs & Role filter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {TABS.map(t => (
              <button key={t} id={`tab-${t.toLowerCase()}`}
                onClick={() => setTab(t)}
                style={{
                  padding: '8px 18px', borderRadius: 'var(--radius-full)', fontSize: 13, fontWeight: 600,
                  cursor: 'pointer', border: `1px solid ${tab === t ? 'var(--accent-primary)' : 'var(--border)'}`,
                  background: tab === t ? 'rgba(139,92,246,0.2)' : 'var(--bg-card)',
                  color: tab === t ? '#a78bfa' : 'var(--text-secondary)', transition: 'var(--transition)'
                }}>{t}</button>
            ))}
          </div>
          <select id="role-filter" className="form-select" style={{ width: 160 }}
            value={role} onChange={e => setRole(e.target.value)}>
            <option value="all">All Roles</option>
            <option value="teacher">As Teacher</option>
            <option value="learner">As Learner</option>
          </select>
        </div>

        {/* Sessions List */}
        {loading ? (
          <div className="loading-page"><div className="spinner" /></div>
        ) : displayed.length === 0 ? (
          <div className="card text-center" style={{ padding: 60 }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>📭</div>
            <h3 style={{ marginBottom: 8 }}>No sessions found</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Book or teach a session to get started.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {displayed.map(s => <SessionCard key={s.id} session={s} onUpdate={fetchSessions} />)}
          </div>
        )}
      </div>
    </div>
  )
}
