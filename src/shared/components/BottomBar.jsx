import { USER_THEMES } from '../../lib/constants'

export default function BottomBar({ user, chatOpen, setChatOpen, viewingUser, setViewingUser, myTheme, otherName, unread }) {
  const otherTheme = USER_THEMES[otherName]
  const isViewingOther = viewingUser === otherName

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto z-40">
      <div
        className="px-4 py-2 flex items-center justify-between border-t"
        style={{ backgroundColor: myTheme.cardBg, borderColor: myTheme.cardBorder }}
      >
        {/* My name */}
        <button
          onClick={() => setViewingUser(null)}
          className="text-sm font-semibold transition-all px-3 py-1.5 rounded-full"
          style={{
            backgroundColor: !isViewingOther ? myTheme.buttonBg : 'transparent',
            color: !isViewingOther ? 'white' : myTheme.accent,
          }}
        >
          {USER_THEMES[user?.name]?.displayName || user?.name}
        </button>

        {/* Chat button with unread badge */}
        <button
          onClick={setChatOpen}
          className="text-white text-xs font-semibold px-5 py-2 rounded-full relative active:opacity-80 transition-opacity"
          style={{ backgroundColor: myTheme.accent }}
        >
          Chat
          {unread > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {/* Other person */}
        <button
          onClick={() => setViewingUser(isViewingOther ? null : otherName)}
          className="text-sm font-semibold transition-all px-3 py-1.5 rounded-full"
          style={{
            backgroundColor: isViewingOther ? otherTheme.buttonBg : 'transparent',
            color: isViewingOther ? 'white' : otherTheme.accent,
          }}
        >
          {otherTheme?.displayName || otherName}
        </button>
      </div>
    </div>
  )
}