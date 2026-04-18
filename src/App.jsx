import { useCurrentUser } from './shared/hooks/useCurrentUser'
import LoginPage from './features/auth/LoginPage'
import MainLayout from './layouts/MainLayout'

export default function App() {
  const { user, loading, login } = useCurrentUser()

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user) return <LoginPage onLogin={login} />

  return <MainLayout />
}