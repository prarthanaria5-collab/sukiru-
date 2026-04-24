import { Link } from 'react-router-dom'

const CATEGORY_COLORS = {
  Programming: 'badge-purple',
  Design: 'badge-cyan',
  Languages: 'badge-emerald',
  Music: 'badge-amber',
  Business: 'badge-rose',
  Academic: 'badge-purple',
}

export default function SkillCard({ skill, teachers = [], onClick }) {
  const badgeClass = CATEGORY_COLORS[skill.category] || 'badge-purple'
  return (
    <div
      id={`skill-card-${skill.id}`}
      className="card"
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        display: 'flex', flexDirection: 'column', gap: 16,
        background: 'var(--gradient-card)', position: 'relative', overflow: 'hidden'
      }}
    >
      <div style={{
        position: 'absolute', top: 0, right: 0, width: 100, height: 100,
        background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />
      <div className="flex items-center gap-4">
        <div style={{
          width: 52, height: 52, borderRadius: 14,
          background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24
        }}>
          {skill.icon || '📚'}
        </div>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{skill.name}</h3>
          <span className={`badge ${badgeClass}`}>{skill.category}</span>
        </div>
      </div>
      {skill.description && (
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {skill.description}
        </p>
      )}
      {teachers.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
          <div style={{ display: 'flex' }}>
            {teachers.slice(0, 3).map((t, i) => (
              <div key={t.id} className="avatar avatar-sm"
                style={{ marginLeft: i > 0 ? -8 : 0, border: '2px solid var(--bg-primary)', fontSize: 11 }}>
                {t.name?.[0]?.toUpperCase()}
              </div>
            ))}
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {teachers.length} teacher{teachers.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  )
}
