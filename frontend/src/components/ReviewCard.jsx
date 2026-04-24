import StarRating from './StarRating'

export default function ReviewCard({ review }) {
  const date = new Date(review.created_at).toLocaleDateString()
  return (
    <div className="card" style={{ gap: 12, display: 'flex', flexDirection: 'column' }}>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="avatar avatar-sm">{review.reviewer?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{review.reviewer?.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{date}</div>
          </div>
        </div>
        <StarRating value={review.rating} size={16} />
      </div>
      {review.comment && (
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, fontStyle: 'italic' }}>
          "{review.comment}"
        </p>
      )}
    </div>
  )
}
