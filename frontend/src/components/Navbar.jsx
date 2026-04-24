import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const initials = user ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : ''

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)', height: '70px'
    }}>
      <div className="container flex items-center justify-between" style={{ height: '70px' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18
          }}>⚡</div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20 }}>
            Sukiru <span className="gradient-text">Intercambio</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-4" style={{ display: 'flex' }}>
          <Link to="/browse" className="btn btn-ghost btn-sm">Browse Skills</Link>
          <Link to="/leaderboard" className="btn btn-ghost btn-sm">Leaderboard</Link>

          {user ? (
            <>
              <Link to="/sessions" className="btn btn-ghost btn-sm">My Sessions</Link>
              {/* Credit Badge */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)',
                borderRadius: 'var(--radius-full)', padding: '5px 12px'
              }}>
                <span>⚡</span>
                <span style={{ fontWeight: 700, color: '#fbbf24', fontSize: 14 }}>
                  {user.credits_balance}
                </span>
              </div>
              {/* Avatar Menu */}
              <div style={{ position: 'relative' }}>
                <button
                  id="nav-avatar-btn"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="avatar avatar-sm"
                  style={{ cursor: 'pointer', border: 'none', fontSize: 13 }}
                >
                  {initials}
                </button>
                {menuOpen && (
                  <div style={{
                    position: 'absolute', right: 0, top: '110%',
                    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)', minWidth: 180,
                    boxShadow: 'var(--shadow-lg)', overflow: 'hidden', zIndex: 200
                  }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{user.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{user.email}</div>
                    </div>
                    <Link to={`/profile/${user.id}`} onClick={() => setMenuOpen(false)}
                      style={{ display: 'block', padding: '10px 16px', fontSize: 14, color: 'var(--text-secondary)' }}
                      onMouseOver={e => e.target.style.background='var(--bg-card)'}
                      onMouseOut={e => e.target.style.background='transparent'}
                    >👤 My Profile</Link>
                    <Link to="/profile/setup" onClick={() => setMenuOpen(false)}
                      style={{ display: 'block', padding: '10px 16px', fontSize: 14, color: 'var(--text-secondary)' }}
                      onMouseOver={e => e.target.style.background='var(--bg-card)'}
                      onMouseOut={e => e.target.style.background='transparent'}
                    >⚙️ Edit Profile</Link>
                    <button onClick={handleLogout}
                      style={{
                        display: 'block', width: '100%', textAlign: 'left',
                        padding: '10px 16px', fontSize: 14, color: '#fb7185',
                        background: 'transparent', border: 'none', cursor: 'pointer',
                        borderTop: '1px solid var(--border)'
                      }}
                      onMouseOver={e => e.target.style.background='rgba(244,63,94,0.08)'}
                      onMouseOut={e => e.target.style.background='transparent'}
                    >🚪 Logout</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
