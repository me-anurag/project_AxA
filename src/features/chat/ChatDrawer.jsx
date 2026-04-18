import { useEffect, useRef, useState } from 'react'
import MessageBubble from './MessageBubble'
import ChatInput from './ChatInput'

export default function ChatDrawer({ user, theme, messages, sendMessage, addReaction, deleteMessage, clearUnread, chatTop }) {
  const bottomRef = useRef()
  const [lightboxImg, setLightboxImg] = useState(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    clearUnread()
  }, [])

  const handleSend = ({ text, imageUrl }) => {
    sendMessage({ senderId: user.id, text, imageUrl, _userName: user.name })
  }

  return (
    <>
      <div
        className="fixed left-0 right-0 max-w-2xl mx-auto z-30 flex flex-col"
        style={{
          top: `${chatTop}px`,
          bottom: '56px',
          backgroundColor: theme.bg,
          borderTop: `1px solid ${theme.cardBorder}`,
        }}
      >
        {/* Header */}
        <div
          className="px-4 py-3 flex items-center gap-3 border-b flex-shrink-0"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: theme.buttonBg + '33',
              border: `2px solid ${theme.accent}`,
              boxShadow: `0 0 10px ${theme.accent}40`,
            }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: theme.accent }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-white font-semibold text-sm">Chat</p>
            <p className="text-xs" style={{ color: theme.accent + '80' }}>Anurag & Anshuman</p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-medium">Live</span>
          </div>
        </div>

        {/* Messages */}
        <div
          className="flex-1 overflow-y-auto px-4 py-3"
          style={{
            backgroundImage: `radial-gradient(${theme.accent}08 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        >
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full gap-3 opacity-30">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: theme.accent }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-zinc-500 text-sm">No messages yet</p>
            </div>
          )}
          {messages.map(msg => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.sender_id === user.id}
              onReact={(msgId, emoji) => addReaction(msgId, emoji, user.id)}
              onDelete={deleteMessage}
              theme={theme}
              onImageClick={setLightboxImg}
            />
          ))}
          <div ref={bottomRef} />
        </div>

        <ChatInput onSend={handleSend} theme={theme} />
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.93)' }}
          onClick={() => setLightboxImg(null)}
        >
          <img
            src={lightboxImg}
            alt="full"
            style={{ maxWidth: '95vw', maxHeight: '88vh', objectFit: 'contain', borderRadius: 12 }}
            onClick={e => e.stopPropagation()}
          />
          <button
            className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-white text-lg"
            style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
            onClick={() => setLightboxImg(null)}
          >
            ✕
          </button>
        </div>
      )}
    </>
  )
}