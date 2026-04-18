export default function NoteCard({ note, onDelete, isOwn, theme }) {
  return (
    <div
      className="rounded-2xl border p-4 mb-3"
      style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg, boxShadow: theme.glow }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm leading-relaxed whitespace-pre-wrap">{note.content}</p>
          {note.attachments?.length > 0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {note.attachments.map((url, i) => (
                <img key={i} src={url} alt="attachment" className="w-16 h-16 object-cover rounded-lg" />
              ))}
            </div>
          )}
          <p className="text-zinc-600 text-xs mt-2">{note.users?.name}</p>
        </div>
        {isOwn && (
          <button onClick={() => onDelete(note.id)} className="text-zinc-700 hover:text-red-400 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}