import { useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { STORAGE_BUCKET } from '../../lib/constants'

export default function ChatInput({ onSend, theme }) {
  const [text, setText] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef()

  const handleSend = () => {
    if (!text.trim()) return
    onSend({ text: text.trim() })
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const path = `chat/${Date.now()}-${file.name}`
    const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file)
    if (!error) {
      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
      onSend({ imageUrl: data.publicUrl })
    }
    setUploading(false)
    e.target.value = ''
  }

  return (
    <div
      className="flex items-center gap-2 px-3 py-2 border-t"
      style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
    >
      {/* Image button */}
      <button
        onClick={() => fileRef.current.click()}
        className="text-zinc-500 hover:text-zinc-300 transition-colors flex-shrink-0"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

      {/* Text input */}
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={uploading ? 'Uploading...' : 'Message...'}
        disabled={uploading}
        className="flex-1 bg-zinc-800 text-white placeholder-zinc-600 text-sm rounded-full px-4 py-2 outline-none"
      />

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={!text.trim() || uploading}
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center disabled:opacity-40 transition-opacity active:opacity-70"
        style={{ backgroundColor: theme.buttonBg }}
      >
        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
      </button>
    </div>
  )
}