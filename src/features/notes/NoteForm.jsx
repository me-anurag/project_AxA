import { useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { STORAGE_BUCKET } from '../../lib/constants'

export default function NoteForm({ userId, userName, onAdd, onClose, theme }) {
  const [content, setContent] = useState('')
  const [attachments, setAttachments] = useState([])
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef()

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files)
    setUploading(true)
    const urls = []
    for (const file of files) {
      const path = `notes/${Date.now()}-${file.name}`
      const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file)
      if (!error) {
        const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
        urls.push(data.publicUrl)
      }
    }
    setAttachments(prev => [...prev, ...urls])
    setUploading(false)
  }

  const handleSubmit = async () => {
    if (!content.trim()) return

    const { error } = await onAdd({
      content: content.trim(),
      created_by: userId,
      attachments,
      _userName: userName,
    })

    if (!error) onClose()
  }

  return (
    <div
      className="rounded-2xl p-4 mb-4 border"
      style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
    >
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Write a note..."
        rows={3}
        className="w-full bg-transparent text-white placeholder-zinc-600 text-sm outline-none resize-none mb-3"
        autoFocus
      />
      {attachments.length > 0 && (
        <div className="flex gap-2 mb-3 flex-wrap">
          {attachments.map((url, i) => (
            <img key={i} src={url} alt="" className="w-14 h-14 object-cover rounded-lg" />
          ))}
        </div>
      )}
      <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: theme.cardBorder }}>
        <div className="flex gap-3 items-center">
          <button
            onClick={() => fileRef.current.click()}
            className="transition-colors"
            style={{ color: theme.accent }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 text-xs">Cancel</button>
        </div>
        <button
          onClick={handleSubmit}
          disabled={!content.trim() || uploading}
          className="text-white text-xs font-semibold px-4 py-2 rounded-xl disabled:opacity-40 active:opacity-80"
          style={{ backgroundColor: theme.buttonBg }}
        >
          {uploading ? 'Uploading...' : 'Add Note'}
        </button>
      </div>
    </div>
  )
}