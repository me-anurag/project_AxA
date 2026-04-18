import { format, isPast } from 'date-fns'
import { useEffect } from 'react'

export default function ChallengeCard({ challenge, currentUserId, isReceived, onToggle, onDelete, onSeen, theme }) {
  const isLocked = challenge.deadline && isPast(new Date(challenge.deadline))
  const isNew = isReceived && !challenge.seen
  const isCompleted = challenge.completed

  useEffect(() => {
    if (isNew) {
      const timer = setTimeout(() => onSeen(challenge.id), 3000)
      return () => clearTimeout(timer)
    }
  }, [isNew])

  return (
    <div
      className="rounded-2xl border p-4 mb-3 transition-all"
      style={{
        borderColor: isNew
          ? theme.accent
          : isCompleted
          ? '#166534'
          : theme.cardBorder,
        backgroundColor: isCompleted
          ? 'rgba(20,83,45,0.15)'
          : theme.cardBg,
        boxShadow: isNew ? `0 0 16px ${theme.accent}35` : 'none',
      }}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox — only receiver can tick */}
        {isReceived ? (
          <button
            onClick={() => !isLocked && onToggle(challenge.id, !isCompleted)}
            className="mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all"
            style={{
              backgroundColor: isCompleted ? theme.accent : 'transparent',
              borderColor: isCompleted ? theme.accent : '#52525b',
              cursor: isLocked ? 'not-allowed' : 'pointer',
            }}
          >
            {isCompleted && (
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        ) : (
          /* Sender sees status dot */
          <div
            className="mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{
              backgroundColor: isCompleted ? '#22c55e' : theme.accent + '60',
              boxShadow: isCompleted ? '0 0 6px #22c55e' : 'none',
            }}
          />
        )}

        <div className="flex-1 min-w-0">
          {/* Title row */}
          <div className="flex items-start justify-between gap-2">
            <p
              className={`font-semibold text-sm leading-snug ${isCompleted ? 'line-through text-zinc-500' : 'text-white'}`}
            >
              {challenge.title}
            </p>

            {/* NEW badge */}
            {isNew && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: theme.accent,
                  color: 'white',
                  boxShadow: `0 0 8px ${theme.accent}`,
                }}
              >
                NEW
              </span>
            )}

            {/* Delete — sender only */}
            {!isReceived && (
              <button
                onClick={() => onDelete(challenge.id)}
                className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors"
                style={{ backgroundColor: '#3f3f46' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#7f1d1d'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#3f3f46'}
              >
                <svg className="w-3 h-3 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Description */}
          {challenge.description && (
            <p className="text-zinc-400 text-xs mt-1 leading-relaxed">{challenge.description}</p>
          )}

          {/* Meta row */}
          <div className="flex items-center gap-2 mt-2.5 flex-wrap">
            {/* From label */}
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{ backgroundColor: theme.accent + '15', color: theme.accent }}
            >
              {isReceived ? `from ${challenge.from_user?.name}` : `to ${challenge.to_user?.name}`}
            </span>

            {/* Deadline */}
            {challenge.deadline && (
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: isLocked
                    ? isCompleted ? '#166534' : '#7f1d1d'
                    : theme.badgeBg,
                  color: isLocked
                    ? isCompleted ? '#86efac' : '#fca5a5'
                    : theme.badgeText,
                }}
              >
                {isLocked ? 'Ended' : 'Due'} {format(new Date(challenge.deadline), 'MMM d, h:mm a')}
              </span>
            )}

            {/* Completed status for sender */}
            {!isReceived && isCompleted && (
              <span className="text-xs text-green-400 font-medium flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
                Completed
              </span>
            )}
          </div>

          {/* Attachments */}
          {challenge.attachments?.length > 0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {challenge.attachments.map((url, i) => (
                <img key={i} src={url} alt="" className="w-14 h-14 object-cover rounded-lg" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}