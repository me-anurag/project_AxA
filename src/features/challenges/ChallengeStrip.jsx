export default function ChallengeStrip({ theme, onOpenChallenges, challenges, currentUserId, otherName }) {
  const incoming = challenges.filter(c => c.to_user_id === currentUserId)
  const unseen = incoming.filter(c => !c.seen).length

  return (
    <button
      onClick={onOpenChallenges}
      className="w-full px-4 py-2.5 flex items-center justify-between transition-all"
      style={{
        backgroundColor: unseen > 0 ? theme.accent + '15' : theme.cardBg,
        borderBottom: `1px solid ${unseen > 0 ? theme.accent + '60' : theme.cardBorder}`,
        boxShadow: unseen > 0 ? `0 0 12px ${theme.accent}30` : 'none',
      }}
    >
      <div className="flex items-center gap-2.5">
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center"
          style={{
            backgroundColor: theme.accent + '20',
            border: `1px solid ${theme.accent}60`,
            boxShadow: unseen > 0 ? `0 0 8px ${theme.accent}80` : 'none',
          }}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: theme.accent }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <span className="text-xs font-medium" style={{ color: unseen > 0 ? theme.accent : '#71717a' }}>
          Challenges from {otherName}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {unseen > 0 && (
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-full animate-pulse"
            style={{
              backgroundColor: theme.accent,
              color: 'white',
              boxShadow: `0 0 8px ${theme.accent}`,
            }}
          >
            {unseen} new
          </span>
        )}
        <svg className="w-4 h-4 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  )
}