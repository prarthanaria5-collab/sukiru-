import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function ProfileSetup() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const [skills, setSkills] = useState([])
  const [userSkills, setUserSkills] = useState([])
  const [bio, setBio] = useState(user?.bio || '')
  const [availability, setAvailability] = useState([])
  const [loading, setLoading] = useState(false)
  const [skillsLoading, setSkillsLoading] = useState(true)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')
  const [searchSkill, setSearchSkill] = useState('')
  const [skillType, setSkillType] = useState('teach')
  const [proficiency, setProficiency] = useState('intermediate')

  useEffect(() => {
    const fetchData = async () => {
      const [skillsRes, profileRes] = await Promise.all([
        api.get('/skills'),
        api.get('/users/profile')
      ])
      setSkills(skillsRes.data.skills || [])
      setUserSkills(profileRes.data.user?.userSkills || [])
      setBio(profileRes.data.user?.bio || '')
      setAvailability(profileRes.data.user?.availabilities || [])
      setSkillsLoading(false)
    }
    fetchData()
  }, [])

  const saveProfile = async () => {
    setLoading(true); setError(''); setSuccess('')
    try {
      const { data } = await api.put('/users/profile', { bio })
      updateUser({ ...user, ...data.user })
      setSuccess('Profile updated!')
    } catch (e) { setError('Failed to save profile.') }
    finally { setLoading(false) }
  }

  const addSkill = async (skillId) => {
    try {
      await api.post('/users/skills', { skill_id: skillId, type: skillType, proficiency_level: proficiency })
      const res = await api.get('/users/profile')
      setUserSkills(res.data.user?.userSkills || [])
    } catch (e) { setError(e.response?.data?.message || 'Error adding skill.') }
  }

  const removeSkill = async (userSkillId) => {
    try {
      await api.delete(`/users/skills/${userSkillId}`)
      setUserSkills(us => us.filter(s => s.id !== userSkillId))
    } catch (e) { setError('Error removing skill.') }
  }

  const saveAvailability = async () => {
    setLoading(true)
    try {
      await api.post('/users/availability', { availabilities: availability })
      setSuccess('Availability saved!')
    } catch (e) { setError('Error saving availability.') }
    finally { setLoading(false) }
  }

  const toggleDay = (day) => {
    const existing = availability.find(a => a.day_of_week === day)
    if (existing) {
      setAvailability(av => av.filter(a => a.day_of_week !== day))
    } else {
      setAvailability(av => [...av, { day_of_week: day, start_time: '09:00:00', end_time: '17:00:00' }])
    }
  }

  const filteredSkills = skills.filter(s =>
    s.name.toLowerCase().includes(searchSkill.toLowerCase()) &&
    !userSkills.some(us => us.skill_id === s.id && us.type === skillType)
  )

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header">
          <h1 className="page-title">Setup Your Profile</h1>
          <p className="page-subtitle">Tell the community what you can teach and what you want to learn.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Bio */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, marginBottom: 20 }}>✍️ About You</h2>
          <div className="form-group">
            <label className="form-label" htmlFor="bio-input">Bio</label>
            <textarea id="bio-input" className="form-textarea" placeholder="Tell others about yourself, your experience, and what you're passionate about..."
              value={bio} onChange={e => setBio(e.target.value)} />
          </div>
          <button className="btn btn-primary btn-sm" style={{ marginTop: 16 }} onClick={saveProfile} disabled={loading}>Save Bio</button>
        </div>

        {/* Skills */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, marginBottom: 20 }}>🎯 Your Skills</h2>

          {/* Current skills */}
          {userSkills.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Added Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {userSkills.map(us => (
                  <div key={us.id} style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: us.type === 'teach' ? 'rgba(139,92,246,0.15)' : 'rgba(6,182,212,0.15)',
                    border: `1px solid ${us.type === 'teach' ? 'rgba(139,92,246,0.3)' : 'rgba(6,182,212,0.3)'}`,
                    borderRadius: 'var(--radius-full)', padding: '6px 14px', fontSize: 13
                  }}>
                    <span>{us.Skill?.icon}</span>
                    <span style={{ fontWeight: 600 }}>{us.Skill?.name}</span>
                    <span style={{ color: us.type === 'teach' ? '#a78bfa' : '#22d3ee', fontSize: 11 }}>
                      {us.type === 'teach' ? '📖 Teach' : '🎓 Learn'}
                    </span>
                    <button onClick={() => removeSkill(us.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 14, lineHeight: 1 }}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add skill controls */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
            <select id="skill-type-select" className="form-select" style={{ flex: '0 0 130px' }} value={skillType} onChange={e => setSkillType(e.target.value)}>
              <option value="teach">📖 I can Teach</option>
              <option value="learn">🎓 I want to Learn</option>
            </select>
            <select id="proficiency-select" className="form-select" style={{ flex: '0 0 160px' }} value={proficiency} onChange={e => setProficiency(e.target.value)}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
            <input id="skill-search" className="form-input" style={{ flex: 1, minWidth: 160 }} placeholder="Search skills..." value={searchSkill} onChange={e => setSearchSkill(e.target.value)} />
          </div>

          {skillsLoading ? <div className="spinner" style={{ width: 24, height: 24 }} /> : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, maxHeight: 240, overflowY: 'auto' }}>
              {filteredSkills.slice(0, 30).map(s => (
                <button key={s.id} id={`add-skill-${s.id}`} onClick={() => addSkill(s.id)}
                  style={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-full)', padding: '6px 14px', fontSize: 13,
                    cursor: 'pointer', color: 'var(--text-primary)', transition: 'var(--transition)',
                    display: 'flex', alignItems: 'center', gap: 6
                  }}
                  onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
                  onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  {s.icon} {s.name} <span style={{ color: 'var(--accent-primary)', fontSize: 16 }}>+</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Availability */}
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, marginBottom: 20 }}>📅 Your Availability</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
            {DAYS.map(day => {
              const active = availability.some(a => a.day_of_week === day)
              return (
                <button key={day} id={`day-${day}`} onClick={() => toggleDay(day)}
                  style={{
                    padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer', border: `1px solid ${active ? 'rgba(139,92,246,0.5)' : 'var(--border)'}`,
                    background: active ? 'rgba(139,92,246,0.2)' : 'var(--bg-card)',
                    color: active ? '#a78bfa' : 'var(--text-secondary)', transition: 'var(--transition)'
                  }}>
                  {day.slice(0, 3)}
                </button>
              )
            })}
          </div>
          <button className="btn btn-primary btn-sm" onClick={saveAvailability} disabled={loading}>Save Availability</button>
        </div>

        <div className="flex justify-between" style={{ marginTop: 8 }}>
          <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>
          <button className="btn btn-primary" onClick={() => navigate('/browse')}>Browse Skills →</button>
        </div>
      </div>
    </div>
  )
}
