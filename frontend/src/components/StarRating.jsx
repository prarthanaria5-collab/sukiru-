export default function StarRating({ value = 0, onChange, size = 20 }) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          id={`star-${star}`}
          onClick={() => onChange?.(star)}
          style={{
            fontSize: size,
            cursor: onChange ? 'pointer' : 'default',
            color: star <= value ? '#fbbf24' : 'var(--border)',
            transition: 'var(--transition)',
            filter: star <= value ? 'drop-shadow(0 0 4px rgba(251,191,36,0.6))' : 'none'
          }}
        >★</span>
      ))}
    </div>
  )
}
