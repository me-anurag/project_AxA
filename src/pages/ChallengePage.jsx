import { useState } from 'react'
import ChallengeCard from '../features/challenges/ChallengeCard'
import { useCurrentUser } from '../shared/hooks/useCurrentUser'

export default function ChallengePage({ theme, challenges, toggleChallenge, deleteChallenge, markSeen, onBack }) {
  const { user } = useCurrentUser()
  const [activeTab, setActiveTab] = useState('received')

  const incoming = challenges.filter(c => c.to_user_id === user?.id)
  const outgoing = challenges.filter(c => c.from_user_id === user?.id)
  const unseenCount = incoming.filter(c => !c.seen).length

  const displayed = activeTab === 'received' ? incoming : outgoing

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div
        className="px-4 py-3 flex items-center gap-3 border-b"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
        <button
          onClick={onBack}
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: theme.accent + '20', border: `1px solid ${theme.accent}40` }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: theme.accent }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <p className="text-white font-semibold text-sm flex-1">Challenges</p>
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center"
          style={{ backgroundColor: theme.accent + '20', border: `1px solid ${theme.accent}40` }}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: theme.accent }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="flex border-b"
        style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
      >
        <button
          onClick={() => setActiveTab('received')}
          className="flex-1 py-3 text-sm font-medium relative transition-colors"
          style={{ color: activeTab === 'received' ? theme.accent : '#71717a' }}
        >
          Received
          {unseenCount > 0 && (
            <span
              className="ml-1.5 text-xs font-bold px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: theme.accent, color: 'white' }}
            >
              {unseenCount}
            </span>
          )}
          {activeTab === 'received' && (
            <div
              className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
              style={{ backgroundColor: theme.accent }}
            />
          )}
        </button>
        <button
          onClick={() => setActiveTab('sent')}
          className="flex-1 py-3 text-sm font-medium relative transition-colors"
          style={{ color: activeTab === 'sent' ? theme.accent : '#71717a' }}
        >
          Sent
          {outgoing.length > 0 && (
            <span
              className="ml-1.5 text-xs font-bold px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: theme.accent + '30', color: theme.accent }}
            >
              {outgoing.length}
            </span>
          )}
          {activeTab === 'sent' && (
            <div
              className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
              style={{ backgroundColor: theme.accent }}
            />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-4">
        {displayed.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-20 gap-3">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center opacity-30"
              style={{ border: `2px solid ${theme.accent}` }}
            >
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: theme.accent }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <p className="text-zinc-600 text-sm text-center">
              {activeTab === 'received'
                ? 'No challenges received yet'
                : 'You haven\'t sent any challenges yet'}
            </p>
          </div>
        ) : (
          displayed.map(c => (
            <ChallengeCard
              key={c.id}
              challenge={c}
              currentUserId={user.id}
              isReceived={activeTab === 'received'}
              onToggle={toggleChallenge}
              onDelete={deleteChallenge}
              onSeen={markSeen}
              theme={theme}
            />
          ))
        )}
      </div>
    </div>
  )
}