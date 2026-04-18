import { useState, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { STORAGE_BUCKET } from '../../lib/constants'

export default function TaskForm({ userId, userName, onAdd, onClose, theme }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState('')
  const [subtasks, setSubtasks] = useState([])
  const [currentSubtask, setCurrentSubtask] = useState('')
  const [showSubtaskInput, setShowSubtaskInput] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [attachments, setAttachments] = useState([])
  const fileRef = useRef()
  const subtaskInputRef = useRef()
  const deadlineRef = useRef()

  const handleAddSubtask = () => {
    if (currentSubtask.trim()) {
      setSubtasks(prev => [...prev, { text: currentSubtask.trim(), done: false }])
      setCurrentSubtask('')
    } else {
      setShowSubtaskInput(false)
    }
  }

  const handleSubtaskKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (currentSubtask.trim()) {
        setSubtasks(prev => [...prev, { text: currentSubtask.trim(), done: false }])
        setCurrentSubtask('')
      }
    }
    if (e.key === 'Escape') {
      handleAddSubtask()
      setShowSubtaskInput(false)
    }
  }

  const removeSubtask = (index) => {
    setSubtasks(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    setUploading(true)
    const urls = []
    for (const file of files) {
      const path = `tasks/${Date.now()}-${file.name}`
      const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, { upsert: true })
      if (!error) {
        const { data: urlData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(path)
        urls.push(urlData.publicUrl)
      } else {
        console.error('Upload error:', error)
      }
    }
    setAttachments(prev => [...prev, ...urls])
    setUploading(false)
  }

  const handleSubmit = async () => {
    if (!title.trim()) return

    const { error } = await onAdd({
      title: title.trim(),
      description: description.trim(),
      deadline: deadline || null,
      created_by: userId,
      attachments,
      completed: false,
      subtasks,
      _userName: userName
    })

    if (!error) onClose()
  }

  return (
    <div
      className="rounded-2xl p-4 mb-4 border"
      style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
    >
      {/* Title */}
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Task title"
        className="w-full bg-transparent text-white placeholder-zinc-600 text-sm font-medium outline-none pb-2 mb-3 border-b"
        style={{ borderColor: theme.cardBorder }}
      />

      {/* Description */}
      <textarea
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Description (optional)"
        rows={2}
        className="w-full bg-transparent text-zinc-300 placeholder-zinc-600 text-sm outline-none resize-none mb-3"
      />

      {/* Subtasks list */}
      {subtasks.length > 0 && (
        <div className="mb-2 space-y-1.5">
          {subtasks.map((s, i) => (
            <div key={i} className="flex items-center gap-2 group">
              <div
                className="w-4 h-4 rounded-full border-2 flex-shrink-0"
                style={{ borderColor: theme.accent }}
              />
              <span className="text-zinc-300 text-sm flex-1">{s.text}</span>
              <button
                onClick={() => removeSubtask(i)}
                className="text-zinc-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Subtask input */}
      {showSubtaskInput && (
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-4 h-4 rounded-full border-2 flex-shrink-0"
            style={{ borderColor: theme.accent }}
          />
          <input
            ref={subtaskInputRef}
            value={currentSubtask}
            onChange={e => setCurrentSubtask(e.target.value)}
            onKeyDown={handleSubtaskKeyDown}
            onBlur={handleAddSubtask}
            placeholder="Type subtask, Enter to add more"
            className="flex-1 bg-transparent text-zinc-200 placeholder-zinc-600 text-sm outline-none"
            autoFocus
          />
        </div>
      )}

      {/* Add subtask button */}
      <button
        onClick={() => {
          setShowSubtaskInput(true)
          setTimeout(() => subtaskInputRef.current?.focus(), 50)
        }}
        className="flex items-center gap-2 mb-3 transition-colors"
        style={{ color: theme.accent + 'aa' }}
      >
        <div
          className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors"
          style={{ borderColor: theme.accent + 'aa' }}
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <span className="text-xs">Add subtask</span>
      </button>

      {/* Deadline — full clickable row */}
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
            {deadline ? `Deadline: ${new Date(deadline).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : 'Set deadline'}
          </span>
        </div>
        {deadline && (
          <button
            onClick={e => { e.stopPropagation(); setDeadline('') }}
            className="text-zinc-600 hover:text-red-400 text-xs"
          >
            ✕
          </button>
        )}
        <input
          ref={deadlineRef}
          type="datetime-local"
          value={deadline}
          onChange={e => setDeadline(e.target.value)}
          className="absolute opacity-0 w-0 h-0"
        />
      </div>

      {/* Attachments preview */}
      {attachments.length > 0 && (
        <div className="flex gap-2 mb-3 flex-wrap">
          {attachments.map((url, i) => (
            <div key={i} className="relative">
              <img src={url} alt="" className="w-14 h-14 object-cover rounded-lg" />
              <button
                onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Bottom actions */}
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
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleUpload}
          />
          {uploading && <span className="text-xs text-zinc-500">Uploading...</span>}
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 text-xs">Cancel</button>
        </div>
        <button
          onClick={handleSubmit}
          disabled={!title.trim() || uploading}
          className="text-white text-xs font-semibold px-4 py-2 rounded-xl disabled:opacity-40 active:opacity-80"
          style={{ backgroundColor: theme.buttonBg }}
        >
          Add Task
        </button>
      </div>
    </div>
  )
}