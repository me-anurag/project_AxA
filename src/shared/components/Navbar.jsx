import { useCurrentUser } from '../hooks/useCurrentUser'

export default function Navbar({ activePage, setActivePage, theme, onChallenge, otherName }) {
  const { logout } = useCurrentUser()

  return (
    <nav
      id="main-navbar"
      className="px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b"
      style={{ backgroundColor: theme.cardBg, borderColor: theme.cardBorder }}
    >
      <span className="text-white font-bold text-base tracking-tight">CompApp</span>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setActivePage('workspace')}
          className="text-xs px-3 py-1.5 rounded-full transition-colors font-medium"
          style={{
            backgroundColor: activePage === 'workspace' ? theme.buttonBg : 'transparent',
            color: activePage === 'workspace' ? 'white' : '#71717a',
          }}
        >
          Workspace
        </button>
        <button
          onClick={() => setActivePage('syllabus')}
          className="text-xs px-3 py-1.5 rounded-full transition-colors font-medium"
          style={{
            backgroundColor: activePage === 'syllabus' ? theme.buttonBg : 'transparent',
            color: activePage === 'syllabus' ? 'white' : '#71717a',
          }}
        >
          Syllabus
        </button>

        <div className="relative group">
          <button className="text-zinc-400 hover:text-white p-1 ml-1" tabIndex={0}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="absolute right-0 top-8 bg-zinc-900 border border-zinc-700 rounded-xl shadow-xl w-48 py-1 hidden group-focus-within:block z-50">
            <button
              onClick={onChallenge}
              className="w-full text-left px-4 py-2.5 text-sm text-zinc-200 hover:bg-zinc-800 flex items-center gap-2"
            >
              🎯 Challenge {otherName}
            </button>
            <button
              onClick={() => setActivePage('challenges')}
              className="w-full text-left px-4 py-2.5 text-sm text-zinc-200 hover:bg-zinc-800 flex items-center gap-2"
            >
              📋 View Challenges
            </button>
            <div className="border-t border-zinc-800 my-1" />
            <button
              onClick={logout}
              className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-zinc-800"
            >
              Switch User
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}