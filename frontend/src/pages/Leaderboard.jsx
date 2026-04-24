import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import StarRating from '../components/StarRating'

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/leaderboard')
      .then(res => setLeaderboard(res.data.leaderboard || []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const MEDALS = ['🥇', '🥈', '🥉']

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header text-center">
          <h1 className="page-title">🏆 <span className="gradient-text">Leaderboard</span></h1>
          <p className="page-subtitle">Our top teachers ranked by sessions taught and average rating.</p>
        </div>

        {loading ? (
          <div className="loading-page"><div className="spinner" /></div>
        ) : leaderboard.length === 0 ? (
          <div className="card text-center" style={{ padding: 60 }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>🏆</div>
            <h3>No teachers yet</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>Be the first to teach a session and claim the top spot!</p>
          </div>
        ) : (
          <>
            {/* Top 3 Podium */}
            {leaderboard.length >= 3 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 16, marginBottom: 40 }}>
                {/* 2nd */}
                <div style={{ textAlign: 'center', flex: 1, maxWidth: 180 }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🥈</div>
                  <div className="avatar avatar-lg" style={{ margin: '0 auto 8px', border: '3px solid #94a3b8' }}>{leaderboard[1]?.name?.[0]}</div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{leaderboard[1]?.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{leaderboard[1]?.sessionsTaught} sessions</div>
                  <div style={{ height: 80, background: 'rgba(148,163,184,0.15)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '8px 8px 0 0', marginTop: 12 }} />
                </div>
                {/* 1st */}
                <div style={{ textAlign: 'center', flex: 1, maxWidth: 200 }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🥇</div>
                  <div className="avatar avatar-xl" style={{ margin: '0 auto 8px', border: '3px solid #fbbf24', boxShadow: '0 0 20px rgba(251,191,36,0.4)' }}>{leaderboard[0]?.name?.[0]}</div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{leaderboard[0]?.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{leaderboard[0]?.sessionsTaught} sessions</div>
                  <div style={{ height: 110, background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: '8px 8px 0 0', marginTop: 12 }} />
                </div>
                {/* 3rd */}
                <div style={{ textAlign: 'center', flex: 1, maxWidth: 180 }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🥉</div>
                  <div className="avatar avatar-lg" style={{ margin: '0 auto 8px', border: '3px solid #cd7f32' }}>{leaderboard[2]?.name?.[0]}</div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{leaderboard[2]?.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{leaderboard[2]?.sessionsTaught} sessions</div>
                  <div style={{ height: 60, background: 'rgba(205,127,50,0.1)', border: '1px solid rgba(205,127,50,0.2)', borderRadius: '8px 8px 0 0', marginTop: 12 }} />
                </div>
              </div>
            )}

            {/* Full List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {leaderboard.map((teacher, idx) => (
                <div key={teacher.id} id={`leaderboard-rank-${idx + 1}`} className="card"
                  style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px' }}>
                  {/* Rank */}
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 900, fontSize: idx < 3 ? 22 : 16,
                    background: idx === 0 ? 'rgba(251,191,36,0.15)' : idx === 1 ? 'rgba(148,163,184,0.15)' : idx === 2 ? 'rgba(205,127,50,0.15)' : 'var(--bg-card)',
                    flexShrink: 0
                  }}>
                    {idx < 3 ? MEDALS[idx] : `#${idx + 1}`}
                  </div>

                  {/* Avatar */}
                  <div className="avatar avatar-md" style={{ flexShrink: 0 }}>{teacher.name?.[0]?.toUpperCase()}</div>

                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{teacher.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      {teacher.bio?.slice(0, 60) || 'Sukiru Intercambio Teacher'}
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display: 'flex', gap: 24, flexShrink: 0 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 700, color: '#22d3ee' }}>{teacher.sessionsTaught}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Sessions</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 700, color: '#fbbf24' }}>{teacher.avgRating > 0 ? teacher.avgRating : '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rating</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 700, color: '#a78bfa' }}>{teacher.totalReviews}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Reviews</div>
                    </div>
                  </div>

                  <Link to={`/profile/${teacher.id}`} className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>View →</Link>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
