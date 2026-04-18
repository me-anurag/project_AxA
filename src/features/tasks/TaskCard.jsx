import { format, isPast } from 'date-fns'

export default function TaskCard({ task, onToggle, onDelete, isOwn, theme }) {
  const isLocked = task.deadline && isPast(new Date(task.deadline))
  const subtasks = task.subtasks || []
  const completedCount = subtasks.filter(s => s.done).length
  const percentage = subtasks.length > 0
    ? Math.round((completedCount / subtasks.length) * 100)
    : task.completed ? 100 : 0

  const toggleSubtask = (index) => {
    if (isLocked || !isOwn) return
    const updated = subtasks.map((s, i) => i === index ? { ...s, done: !s.done } : s)
    onToggle(task.id, { subtasks: updated })
  }

  const borderColor = isLocked
    ? task.completed ? '#166534' : '#7f1d1d'
    : theme.cardBorder
  const bgColor = isLocked
    ? task.completed ? 'rgba(20,83,45,0.2)' : 'rgba(127,29,29,0.15)'
    : theme.cardBg

  return (
    <div
      className="rounded-2xl border p-4 mb-3 transition-all"
      style={{ borderColor, backgroundColor: bgColor, boxShadow: theme.glow }}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => !isLocked && isOwn && onToggle(task.id, { completed: !task.completed })}
          className="mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors"
          style={{
            backgroundColor: task.completed ? theme.accent : 'transparent',
            borderColor: task.completed ? theme.accent : '#52525b',
            cursor: isLocked || !isOwn ? 'not-allowed' : 'pointer',
          }}
        >
          {task.completed && (
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <p className={`font-medium text-sm leading-snug ${task.completed ? 'line-through text-zinc-500' : 'text-white'}`}>
            {task.title}
          </p>
          {task.description && (
            <p className="text-zinc-400 text-xs mt-1 leading-relaxed">{task.description}</p>
          )}

          {subtasks.length > 0 && (
            <div className="mt-2 space-y-1.5">
              {subtasks.map((s, i) => (
                <button key={i} onClick={() => toggleSubtask(i)} className="flex items-center gap-2 w-full text-left">
                  <div
                    className="w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors"
                    style={{
                      backgroundColor: s.done ? theme.accent : 'transparent',
                      borderColor: s.done ? theme.accent : '#52525b',
                    }}
                  >
                    {s.done && (
                      <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-xs ${s.done ? 'line-through text-zinc-600' : 'text-zinc-300'}`}>{s.text}</span>
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-zinc-600 text-xs">{task.users?.name}</span>
            {task.deadline && (
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: isLocked
                    ? task.completed ? '#166534' : '#7f1d1d'
                    : theme.badgeBg,
                  color: isLocked
                    ? task.completed ? '#86efac' : '#fca5a5'
                    : theme.badgeText,
                }}
              >
                {format(new Date(task.deadline), 'MMM d, h:mm a')}
              </span>
            )}
          </div>

          {isLocked && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-zinc-500 mb-1">
                <span>Progress</span>
                <span>{percentage}%</span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: task.completed || percentage === 100 ? '#22c55e' : '#ef4444',
                  }}
                />
              </div>
            </div>
          )}

          {task.attachments?.length > 0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {task.attachments.map((url, i) => (
                <img key={i} src={url} alt="attachment" className="w-16 h-16 object-cover rounded-lg" />
              ))}
            </div>
          )}
        </div>

        {isOwn && !isLocked && (
          <button onClick={() => onDelete(task.id)} className="text-zinc-700 hover:text-red-400 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}