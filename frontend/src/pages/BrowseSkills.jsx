import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import SkillCard from '../components/SkillCard'
import StarRating from '../components/StarRating'
import QuizModal from '../components/QuizModal'

export default function BrowseSkills() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [skills, setSkills] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [search, setSearch] = useState('')
  const [selectedSkill, setSelectedSkill] = useState(null)
  const [showQuizModal, setShowQuizModal] = useState(false)
  const [videoFinished, setVideoFinished] = useState(false)
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [teachersLoading, setTeachersLoading] = useState(false)

  useEffect(() => {
    const fetchSkills = async () => {
      const [skillsRes, catRes] = await Promise.all([
        api.get('/skills'),
        api.get('/skills/categories')
      ])
      setSkills(skillsRes.data.skills || [])
      setCategories(catRes.data.categories || [])
      setLoading(false)
    }
    fetchSkills()
  }, [])

  useEffect(() => {
    const fetchFiltered = async () => {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (selectedCategory) params.append('category', selectedCategory)
      const res = await api.get(`/skills?${params}`)
      setSkills(res.data.skills || [])
    }
    const t = setTimeout(fetchFiltered, 300)
    return () => clearTimeout(t)
  }, [search, selectedCategory])

  const handleSkillClick = async (skill) => {
    setSelectedSkill(skill)
    setVideoFinished(false)
    setTeachersLoading(true)
    const res = await api.get(`/skills/${skill.id}/teachers`)
    setTeachers(res.data.teachers || [])
    setTeachersLoading(false)
  }

  const CATEGORY_ICONS = { Programming: '💻', Design: '🎨', Languages: '🌐', Music: '🎵', Business: '📈', Academic: '📚' }

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Browse <span className="gradient-text">Skills</span></h1>
          <p className="page-subtitle">Find experts in any field and book a session with your credits.</p>
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap' }}>
          <input id="skill-search-input" className="form-input" style={{ flex: 1, minWidth: 220 }}
            placeholder="🔍  Search skills..." value={search} onChange={e => setSearch(e.target.value)} />
          <select id="category-filter" className="form-select" style={{ flex: '0 0 180px' }}
            value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>)}
          </select>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 32, flexWrap: 'wrap' }}>
          <button id="cat-all" onClick={() => setSelectedCategory('')}
            className={`btn btn-sm ${selectedCategory === '' ? 'btn-primary' : 'btn-secondary'}`}>All</button>
          {categories.map(c => (
            <button key={c} id={`cat-${c}`} onClick={() => setSelectedCategory(selectedCategory === c ? '' : c)}
              className={`btn btn-sm ${selectedCategory === c ? 'btn-primary' : 'btn-secondary'}`}>
              {CATEGORY_ICONS[c]} {c}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: selectedSkill ? '1fr 380px' : '1fr', gap: 32, alignItems: 'start' }}>
          {/* Skills Grid */}
          <div>
            {loading ? (
              <div className="loading-page"><div className="spinner" /></div>
            ) : skills.length === 0 ? (
              <div className="card text-center" style={{ padding: 48 }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
                <h3>No skills found</h3>
                <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>Try a different search or category.</p>
              </div>
            ) : (
              <div className="grid grid-3 gap-4">
                {skills.map(skill => (
                  <SkillCard key={skill.id} skill={skill}
                    onClick={() => handleSkillClick(skill)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Teacher Panel */}
          {selectedSkill && (
            <div style={{ position: 'sticky', top: 90 }}>
              <div className="card" style={{ background: 'var(--gradient-card)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div>
                    <div style={{ fontSize: 24, marginBottom: 4 }}>{selectedSkill.icon} {selectedSkill.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{selectedSkill.description}</div>
                  </div>
                  <button onClick={() => setSelectedSkill(null)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 20 }}>✕</button>
                </div>

                <div className="divider" />

                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Available Teachers
                </div>

                {teachersLoading ? (
                  <div style={{ textAlign: 'center', padding: 32 }}><div className="spinner" style={{ width: 28, height: 28 }} /></div>
                ) : teachers.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: 36, marginBottom: 8 }}>🎓</div>
                    <p>No teachers yet for this skill.</p>
                    <p style={{ fontSize: 13, marginTop: 4 }}>Be the first to teach it!</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {teachers.map(t => (
                      <div key={t.id} style={{
                        background: 'var(--bg-card)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)', padding: 16,
                        display: 'flex', flexDirection: 'column', gap: 12
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div className="avatar avatar-md">{t.name?.[0]?.toUpperCase()}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: 15 }}>{t.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                              <StarRating value={Math.round(t.avgRating)} size={14} />
                              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                ({t.totalReviews})
                              </span>
                            </div>
                          </div>
                          <span style={{ fontSize: 11, background: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 'var(--radius-full)', padding: '3px 10px' }}>
                            {t.proficiency_level}
                          </span>
                        </div>
                        {t.bio && <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{t.bio.slice(0, 100)}{t.bio.length > 100 ? '...' : ''}</p>}
                        
                        {t.demo_video_url && (
                          <div style={{ marginTop: 8, borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                            <video 
                              src={t.demo_video_url}
                              controls
                              autoPlay
                              muted
                              loop={false}
                              onEnded={() => setVideoFinished(true)}
                              style={{ width: '100%', display: 'block' }}
                            />
                          </div>
                        )}

                        {videoFinished && (
                          <div className="alert alert-success" style={{ marginTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                            <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>Video finished! 🎉</p>
                            <button className="btn btn-primary btn-sm" onClick={() => setShowQuizModal(true)}>
                              🧠 Take Quiz to Earn Credits
                            </button>
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ fontSize: 13, fontWeight: 600 }}>Rating:</span>
                            <StarRating value={Math.round(t.avgRating)} size={16} />
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({t.avgRating})</span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.sessionsTaught} sessions taught</div>
                        </div>

                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link to={`/profile/${t.id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>View Profile</Link>
                          {user && user.id !== t.id && (
                            <Link to={`/book/${t.id}/${selectedSkill.id}`} id={`book-${t.id}-${selectedSkill.id}`}
                              className="btn btn-primary btn-sm" style={{ flex: 1 }}>Book · ⚡10</Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <QuizModal 
          isOpen={showQuizModal} 
          category={selectedSkill?.category}
          onClose={() => { setShowQuizModal(false); setVideoFinished(false); }}
          onReward={() => { /* refresh balance if needed */ }}
        />
      </div>
    </div>
  )
}
