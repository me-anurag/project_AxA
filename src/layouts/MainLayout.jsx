import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useCurrentUser } from '../shared/hooks/useCurrentUser'
import { USER_THEMES } from '../lib/constants'
import { useChat } from '../features/chat/useChat'
import { useChallenges } from '../features/challenges/useChallenges'
import Navbar from '../shared/components/Navbar'
import BottomBar from '../shared/components/BottomBar'
import WorkspacePage from '../pages/WorkspacePage'
import SyllabusPage from '../pages/SyllabusPage'
import ChallengePage from '../pages/ChallengePage'
import ChatDrawer from '../features/chat/ChatDrawer'
import ChallengeForm from '../features/challenges/ChallengeForm'
import ChallengeStrip from '../features/challenges/ChallengeStrip'

export default function MainLayout() {
  const { user } = useCurrentUser()
  const [activePage, setActivePage] = useState('workspace')
  const [chatOpen, setChatOpen] = useState(false)
  const [viewingUser, setViewingUser] = useState(null)
  const [showChallengeForm, setShowChallengeForm] = useState(false)
  const [otherUserData, setOtherUserData] = useState(null)
  const headerRef = useRef(null)
  const [chatTop, setChatTop] = useState(105)

  const otherName = user?.name === 'Anurag' ? 'Anshuman' : 'Anurag'
  const activeUserName = viewingUser || user?.name
  const theme = USER_THEMES[activeUserName] || USER_THEMES['Anurag']
  const myTheme = USER_THEMES[user?.name] || USER_THEMES['Anurag']

  const { messages, unread, sendMessage, addReaction, deleteMessage, clearUnread } = useChat(user?.id)
  const { challenges, addChallenge, toggleChallenge, deleteChallenge, markSeen } = useChallenges(user?.id)

  // Fetch other user only when current user is known
  useEffect(() => {
    if (!user?.name) return
    const other = user.name === 'Anurag' ? 'Anshuman' : 'Anurag'
    supabase
      .from('users')
      .select('*')
      .eq('name', other)
      .single()
      .then(({ data, error }) => {
        if (error) console.error('Failed to fetch other user:', error)
        if (data) {
          console.log('otherUserData loaded:', data)
          setOtherUserData(data)
        }
      })
  }, [user?.name])

  useEffect(() => {
    if (headerRef.current) {
      setChatTop(headerRef.current.offsetHeight)
    }
  }, [activePage])

  const handleChatOpen = () => {
    setChatOpen(prev => {
      if (!prev) clearUnread()
      return !prev
    })
  }

  return (
    <div
      className="min-h-screen flex flex-col max-w-2xl mx-auto relative transition-colors duration-500"
      style={{ backgroundColor: theme.bg }}
    >
      <div ref={headerRef}>
        <Navbar
          activePage={activePage}
          setActivePage={setActivePage}
          theme={myTheme}
          onChallenge={() => setShowChallengeForm(true)}
          otherName={otherName}
        />
        {activePage !== 'challenges' && (
          <ChallengeStrip
            theme={myTheme}
            onOpenChallenges={() => setActivePage('challenges')}
            challenges={challenges}
            currentUserId={user?.id}
            otherName={otherName}
          />
        )}
      </div>

      {viewingUser && activePage === 'workspace' && (
        <div
          className="px-4 py-2 text-xs font-medium text-center"
          style={{
            backgroundColor: theme.cardBg,
            color: theme.accent,
            borderBottom: `1px solid ${theme.cardBorder}`
          }}
        >
          Viewing {theme.displayName}'s workspace
        </div>
      )}

      <main className="flex-1 overflow-y-auto pb-24 pt-2">
        {activePage === 'workspace' && (
          <WorkspacePage viewingUserName={activeUserName} theme={theme} />
        )}
        {activePage === 'syllabus' && <SyllabusPage />}
        {activePage === 'challenges' && (
          <ChallengePage
            theme={myTheme}
            challenges={challenges}
            toggleChallenge={toggleChallenge}
            deleteChallenge={deleteChallenge}
            markSeen={markSeen}
            onBack={() => setActivePage('workspace')}
          />
        )}
      </main>

      {chatOpen && (
        <ChatDrawer
          user={user}
          theme={myTheme}
          messages={messages}
          sendMessage={sendMessage}
          addReaction={addReaction}
          deleteMessage={deleteMessage}
          clearUnread={clearUnread}
          chatTop={chatTop}
        />
      )}

      {showChallengeForm && otherUserData && (
        <ChallengeForm
          fromUser={user}
          toUser={otherUserData}
          onAdd={addChallenge}
          onClose={() => setShowChallengeForm(false)}
          theme={myTheme}
        />
      )}

      <BottomBar
        user={user}
        chatOpen={chatOpen}
        setChatOpen={handleChatOpen}
        viewingUser={viewingUser}
        setViewingUser={setViewingUser}
        myTheme={myTheme}
        otherName={otherName}
        unread={unread}
      />
    </div>
  )
}