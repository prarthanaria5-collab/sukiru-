import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import SessionCard from '../components/SessionCard'

export default function Dashboard() {
  const { user, updateUser } = useAuth()
  const [sessions, setSessions] = useState([])
  const [transactions, setTransactions] = useState([])
  const [stats, setStats] = useState({ sessionsTaught: 0, sessionsLearned: 0, avgRating: 0 })
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [sessRes, txRes, profRes] = await Promise.all([
        api.get('/sessions?status=confirmed'),
        api.get('/users/transactions/history'),
        api.get('/users/profile')
      ])
      setSessions(sessRes.data.sessions || [])
      setTransactions(txRes.data.transactions?.slice(0, 5) || [])
      setStats(profRes.data.stats)
      updateUser({ ...user, credits_balance: profRes.data.user.credits_balance })
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  if (loading) return <div className="loading-page"><div className="spinner" /><span>Loading dashboard...</span></div>

  const TX_TYPE_STYLES = {
    earn: { color: '#34d399', icon: '↑' },
    spend: { color: '#fb7185', icon: '↓' },
    bonus: { color: '#fbbf24', icon: '★' },
    welcome: { color: '#a78bfa', icon: '🎁' }
  }

  return (
    <div className="page">
      <div className="container">
        {/* Header */}
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 className="page-title">Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋</h1>
            <p className="page-subtitle">Here's what's happening with your learning journey.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/browse" className="btn btn-primary">🔍 Find a Teacher</Link>
            <Link to="/profile/setup" className="btn btn-secondary">⚙️ Edit Profile</Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-4 gap-4" style={{ marginBottom: 40 }}>
          <div className="stat-card">
            <div className="stat-value gradient-text">⚡ {user?.credits_balance}</div>
            <div className="stat-label">Credits Balance</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#22d3ee' }}>{sessions.length}</div>
            <div className="stat-label">Upcoming Sessions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#34d399' }}>{stats.sessionsTaught}</div>
            <div className="stat-label">Sessions Taught</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#fbbf24' }}>{stats.avgRating > 0 ? `${stats.avgRating}★` : '—'}</div>
            <div className="stat-label">Avg Rating</div>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start' }}>
          {/* Upcoming Sessions */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 20 }}>Upcoming Sessions</h2>
              <Link to="/sessions" style={{ color: 'var(--accent-primary)', fontSize: 14 }}>View all →</Link>
            </div>
            {sessions.length === 0 ? (
              <div className="card text-center" style={{ padding: 48 }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>📅</div>
                <h3 style={{ marginBottom: 8 }}>No upcoming sessions</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Browse skills and book your first session!</p>
                <Link to="/browse" className="btn btn-primary">Browse Skills →</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {sessions.map(s => <SessionCard key={s.id} session={s} onUpdate={fetchData} />)}
              </div>
            )}
          </div>

          {/* Credit History */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 20 }}>Credit History</h2>
            </div>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {transactions.length === 0 ? (
                <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
                  No transactions yet
                </div>
              ) : (
                transactions.map((tx, i) => {
                  const style = TX_TYPE_STYLES[tx.type] || TX_TYPE_STYLES.earn
                  return (
                    <div key={tx.id} style={{
                      padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      borderBottom: i < transactions.length - 1 ? '1px solid var(--border)' : 'none'
                    }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{tx.description}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                          {new Date(tx.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, color: style.color, fontSize: 15 }}>
                        {style.icon} {Math.abs(tx.amount)}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Quick Actions */}
            <div style={{ marginTop: 24 }}>
              <h2 style={{ fontSize: 20, marginBottom: 16 }}>Quick Actions</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Link to="/browse" className="btn btn-secondary w-full">🔍 Browse All Skills</Link>
                <Link to="/sessions" className="btn btn-secondary w-full">📋 My Session History</Link>
                <Link to="/leaderboard" className="btn btn-secondary w-full">🏆 View Leaderboard</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
