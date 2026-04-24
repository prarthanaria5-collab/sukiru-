import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import ReviewCard from '../components/ReviewCard'
import StarRating from '../components/StarRating'
import QuizModal from '../components/QuizModal'

export default function Profile() {
  const { id } = useParams()
  const { user: currentUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({})
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [completedSession, setCompletedSession] = useState(null)
  const [showQuizModal, setShowQuizModal] = useState(false)
  const [videoFinished, setVideoFinished] = useState(false)

  const fetchProfile = async () => {
    try {
      const [profileRes, reviewRes] = await Promise.all([
        api.get(`/users/${id}`),
        api.get(`/reviews/user/${id}`)
      ])
      setProfile(profileRes.data.user)
      setStats(profileRes.data.stats)
      setReviews(reviewRes.data.reviews || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => {
    fetchProfile()
    // Check if current user has a completed session with this user
    const checkSession = async () => {
      if (!currentUser) return
      try {
        const res = await api.get('/sessions?status=completed')
        const shared = res.data.sessions?.find(s =>
          (s.teacher_id === parseInt(id) && s.learner_id === currentUser.id) ||
          (s.learner_id === parseInt(id) && s.teacher_id === currentUser.id)
        )
        if (shared) setCompletedSession(shared)
      } catch (e) {}
    }
    checkSession()
  }, [id])

  const submitReview = async (e) => {
    e.preventDefault()
    if (!completedSession) return
    setReviewLoading(true); setReviewError('')
    try {
      await api.post('/reviews', { session_id: completedSession.id, rating: reviewRating, comment: reviewComment })
      setShowReviewForm(false)
      setReviewComment('')
      fetchProfile()
    } catch (e) { setReviewError(e.response?.data?.message || 'Error submitting review.') }
    finally { setReviewLoading(false) }
  }

  if (loading) return <div className="loading-page"><div className="spinner" /></div>
  if (!profile) return <div className="loading-page"><h2>User not found</h2></div>

  const teachSkills = profile.userSkills?.filter(s => s.type === 'teach') || []
  const learnSkills = profile.userSkills?.filter(s => s.type === 'learn') || []
  const isOwnProfile = currentUser?.id === parseInt(id)

  return (
    <>
      <div className="page">
        <div className="container" style={{ maxWidth: 900 }}>
          {/* Profile Header Card */}
          <div className="card" style={{ background: 'var(--gradient-card)', marginBottom: 24 }}>
            <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div className="avatar avatar-xl" style={{ flexShrink: 0, fontSize: 36 }}>
                {profile.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h1 style={{ fontSize: 28, marginBottom: 6 }}>{profile.name}</h1>
                    {stats.avgRating > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <StarRating value={Math.round(stats.avgRating)} size={18} />
                        <span style={{ fontWeight: 700, fontSize: 16 }}>{stats.avgRating}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>({stats.totalReviews} reviews)</span>
                      </div>
                    )}
                    {profile.bio && <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 500 }}>{profile.bio}</p>}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {isOwnProfile
                      ? <Link to="/profile/setup" className="btn btn-secondary btn-sm">⚙️ Edit Profile</Link>
                      : currentUser && (
                        <>
                          {teachSkills.length > 0 && (
                            <Link to={`/book/${id}/${teachSkills[0]?.skill_id}`} className="btn btn-primary btn-sm">📅 Book Session</Link>
                          )}
                          {completedSession && !showReviewForm && (
                            <button className="btn btn-secondary btn-sm" onClick={() => setShowReviewForm(true)}>⭐ Leave Review</button>
                          )}
                        </>
                      )
                    }
                  </div>
                </div>
              </div>
            </div>

            {/* Stats row */}
            <div className="divider" />
            <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
              {[
                { label: 'Sessions Taught', val: stats.sessionsTaught || 0, icon: '📖' },
                { label: 'Sessions Learned', val: stats.sessionsLearned || 0, icon: '🎓' },
                { label: 'Skills Teaching', val: teachSkills.length, icon: '🎯' },
                { label: 'Skills Learning', val: learnSkills.length, icon: '📚' },
              ].map(s => (
                <div key={s.label}>
                  <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-display)' }}>{s.icon} {s.val}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, alignItems: 'start' }}>
            {/* Left: Reviews */}
            <div>
              {/* Review Form */}
              {showReviewForm && (
                <div className="card" style={{ marginBottom: 20, background: 'var(--gradient-card)' }}>
                  <h3 style={{ marginBottom: 16 }}>⭐ Leave a Review</h3>
                  {reviewError && <div className="alert alert-error">{reviewError}</div>}
                  <form onSubmit={submitReview} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="form-group">
                      <label className="form-label">Rating</label>
                      <StarRating value={reviewRating} onChange={setReviewRating} size={28} />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="review-comment">Comment</label>
                      <textarea id="review-comment" className="form-textarea" style={{ minHeight: 80 }}
                        placeholder="Share your experience..." value={reviewComment} onChange={e => setReviewComment(e.target.value)} />
                    </div>
                    <div className="flex gap-3">
                      <button id="submit-review-btn" type="submit" className="btn btn-primary btn-sm" disabled={reviewLoading}>
                        {reviewLoading ? 'Submitting...' : 'Submit Review'}
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowReviewForm(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              <h2 style={{ fontSize: 20, marginBottom: 16 }}>Reviews ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <div className="card text-center" style={{ padding: 40 }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>⭐</div>
                  <p style={{ color: 'var(--text-secondary)' }}>No reviews yet. Be the first!</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {reviews.map(r => <ReviewCard key={r.id} review={r} />)}
                </div>
              )}
            </div>

            {/* Right: Skills */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {teachSkills.length > 0 && (
                <div className="card">
                  <h3 style={{ fontSize: 16, marginBottom: 14 }}>📖 Can Teach</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {teachSkills.map(us => (
                      <div key={us.id}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 20 }}>{us.Skill?.icon}</span>
                            <span style={{ fontWeight: 500, fontSize: 14 }}>{us.Skill?.name}</span>
                          </div>
                          <span style={{ fontSize: 11, background: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 'var(--radius-full)', padding: '2px 8px' }}>
                            {us.proficiency_level}
                          </span>
                        </div>
                        {us.demo_video_url && (
                          <div style={{ marginTop: 12, borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border)' }}>
                            <video 
                              src={us.demo_video_url}
                              controls
                              muted
                              loop={false}
                              onEnded={() => setVideoFinished(true)}
                              style={{ width: '100%', display: 'block' }}
                            />
                          </div>
                        )}
                        {videoFinished && (
                          <div className="alert alert-success" style={{ marginTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                            <p style={{ margin: 0, fontWeight: 600, fontSize: 13 }}>Watch complete! 🎉</p>
                            <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => setShowQuizModal(true)}>
                              🧠 Take Quiz for Credits
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {learnSkills.length > 0 && (
                <div className="card">
                  <h3 style={{ fontSize: 16, marginBottom: 14 }}>🎓 Wants to Learn</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {learnSkills.map(us => (
                      <div key={us.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 20 }}>{us.Skill?.icon}</span>
                        <span style={{ fontWeight: 500, fontSize: 14 }}>{us.Skill?.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profile.availabilities?.length > 0 && (
                <div className="card">
                  <h3 style={{ fontSize: 16, marginBottom: 14 }}>📅 Availability</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {profile.availabilities.map(a => (
                      <span key={a.id} className="badge badge-emerald">{a.day_of_week?.slice(0, 3)}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <QuizModal 
        isOpen={showQuizModal} 
        category={teachSkills?.[0]?.Skill?.category}
        onClose={() => { setShowQuizModal(false); setVideoFinished(false); }}
        onReward={() => { fetchProfile(); /* refresh credits */ }}
      />
    </>
  )
}
