import { useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { STORAGE_BUCKET } from '../../lib/constants'

export default function ChallengeForm({ fromUser, toUser, onAdd, onClose, theme }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState('')
  const [attachments, setAttachments] = useState([])
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef()
  const deadlineRef = useRef()

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    setUploading(true)
    const urls = []
    for (const file of files) {
      const path = `challenges/${Date.now()}-${file.name}`
      const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, { upsert: true })
      if (!error) {
        const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
        urls.push(data.publicUrl)
      }
    }
    setAttachments(prev => [...prev, ...urls])
    setUploading(false)
  }

  const handleSubmit = async () => {
    if (!title.trim()) return
    console.log('Submitting challenge from:', fromUser?.name, fromUser?.id, 'to:', toUser?.name, toUser?.id)
    if (!fromUser?.id || !toUser?.id) {
      console.error('Missing user IDs!')
      return
    }
    const { error } = await onAdd({
      from_user: fromUser.id,
      to_user: toUser.id,
      title: title.trim(),
      description: description.trim(),
      deadline: deadline || null,
      attachments,
      completed: false,
      seen: false,
    })
    if (!error) onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-4 pb-8">
      <div
        className="w-full max-w-lg rounded-2xl p-5 border"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-base">
            Challenge <span style={{ color: theme.accent }}>{toUser.name}</span>
          </h3>
          <button onClick={onClose} className="text-zinc-500 hover:text-white text-xl">✕</button>
        </div>

        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Challenge title"
          className="w-full bg-transparent text-white placeholder-zinc-600 text-sm font-medium outline-none pb-2 mb-3 border-b"
          style={{ borderColor: theme.cardBorder }}
          autoFocus
        />

        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Description (optional)"
          rows={2}
          className="w-full bg-transparent text-zinc-300 placeholder-zinc-600 text-sm outline-none resize-none mb-3"
        />

        {/* Deadline */}
        <div
          className="rounded-xl px-3 py-2.5 mb-3 flex items-center justify-between cursor-pointer"
          style={{ backgroundColor: theme.bg, border: `1px solid ${theme.cardBorder}` }}
          onClick={() => deadlineRef.current?.showPicker?.()}
        >
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: theme.accent }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm" style={{ color: deadline ? 'white' : '#52525b' }}>
              {deadline
                ? `Deadline: ${new Date(deadline).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`
                : 'Set deadline'}
            </span>
          </div>
          {deadline && (
            <button onClick={e => { e.stopPropagation(); setDeadline('') }} className="text-zinc-600 hover:text-red-400 text-xs">✕</button>
          )}
          <input
            ref={deadlineRef}
            type="datetime-local"
            value={deadline}
            onChange={e => setDeadline(e.target.value)}
            className="absolute opacity-0 w-0 h-0"
          />
        </div>

        {attachments.length > 0 && (
          <div className="flex gap-2 mb-3 flex-wrap">
            {attachments.map((url, i) => (
              <div key={i} className="relative">
                <img src={url} alt="" className="w-14 h-14 object-cover rounded-lg" />
                <button
                  onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs"
                >✕</button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: theme.cardBorder }}>
          <div className="flex gap-3 items-center">
            <button onClick={() => fileRef.current.click()} style={{ color: theme.accent }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
            {uploading && <span className="text-xs text-zinc-500">Uploading...</span>}
            <button onClick={onClose} className="text-zinc-500 text-xs">Cancel</button>
          </div>
          <button
            onClick={handleSubmit}
            disabled={!title.trim() || uploading}
            className="text-white text-xs font-semibold px-4 py-2 rounded-xl disabled:opacity-40"
            style={{ backgroundColor: theme.buttonBg }}
          >
            Send Challenge 🎯
          </button>
        </div>
      </div>
    </div>
  )
}