import { useState } from 'react'
import { format } from 'date-fns'

const EMOJIS = ['👍', '❤️', '😂', '😮', '🔥', '⚡']

export default function MessageBubble({ message, isOwn, onReact, onDelete, theme, onImageClick }) {
  const [showPicker, setShowPicker] = useState(false)
  const reactions = message.reactions || {}
  const hasReactions = Object.keys(reactions).length > 0

  return (
    <div className={`flex mb-4 ${isOwn ? 'justify-end' : 'justify-start'} relative`}>
      <div className={`max-w-[78%] flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
        {!isOwn && (
          <span className="text-xs mb-1 ml-2 font-medium" style={{ color: theme.accent }}>
            {message.users?.name}
          </span>
        )}

        <div
          className="relative rounded-2xl overflow-hidden cursor-pointer active:opacity-80"
          style={{
            backgroundColor: isOwn ? theme.buttonBg : theme.cardBg,
            border: isOwn ? 'none' : `1px solid ${theme.cardBorder}`,
            borderBottomRightRadius: isOwn ? 4 : 16,
            borderBottomLeftRadius: isOwn ? 16 : 4,
            boxShadow: isOwn ? theme.glow : 'none',
          }}
          onClick={() => setShowPicker(p => !p)}
        >
          {message.image_url && (
            <img
              src={message.image_url}
              alt="attachment"
              className="max-w-full block"
              style={{ maxHeight: 220, objectFit: 'cover' }}
              onClick={e => { e.stopPropagation(); onImageClick(message.image_url) }}
            />
          )}
          {message.text && (
            <p className="text-white text-sm leading-relaxed px-4 py-2.5">{message.text}</p>
          )}
          {!message.text && message.image_url && (
            <div className="px-3 py-1.5" />
          )}
          <span className={`text-xs px-4 pb-2 block ${isOwn ? 'text-right text-white/40' : 'text-zinc-600'}`}>
            {format(new Date(message.created_at), 'h:mm a')}
          </span>
        </div>

        {/* Reactions display */}
        {hasReactions && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {Object.entries(reactions).map(([emoji, users]) => (
              <button
                key={emoji}
                onClick={() => onReact(message.id, emoji)}
                className="flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs border"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
              >
                <span>{emoji}</span>
                <span className="text-zinc-400 ml-0.5">{users.length}</span>
              </button>
            ))}
          </div>
        )}

        {/* Emoji picker */}
        {showPicker && (
          <div
            className="flex gap-1 mt-1 rounded-2xl px-3 py-2 border shadow-xl z-10"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
          >
            {EMOJIS.map(emoji => (
              <button
                key={emoji}
                onClick={() => { onReact(message.id, emoji); setShowPicker(false) }}
                className="text-xl hover:scale-125 transition-transform active:scale-110"
              >
                {emoji}
              </button>
            ))}
            {isOwn && (
              <>
                <div className="w-px mx-1" style={{ backgroundColor: theme.cardBorder }} />
                <button
                  onClick={() => { onDelete(message.id); setShowPicker(false) }}
                  className="text-red-400 hover:text-red-300 text-sm px-1"
                >
                  🗑️
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}