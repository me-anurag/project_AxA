import { useState } from 'react'

export default function LoginPage({ onLogin }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (name) => {
    setLoading(true)
    setError('')
    const result = await onLogin(name)
    if (result?.error) setError(result.error)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-6">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold text-white tracking-tight">CompApp</h1>
        <p className="text-zinc-400 mt-2 text-sm">Who are you?</p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button
          onClick={() => handleLogin('Anurag')}
          disabled={loading}
          className="w-full py-4 rounded-2xl bg-brand text-white font-semibold text-lg active:opacity-80 transition-opacity disabled:opacity-50"
        >
          Anurag
        </button>
        <button
          onClick={() => handleLogin('Anshuman')}
          disabled={loading}
          className="w-full py-4 rounded-2xl bg-zinc-800 text-white font-semibold text-lg active:opacity-80 transition-opacity disabled:opacity-50"
        >
          Anshuman
        </button>
      </div>

      {error && <p className="text-red-400 mt-6 text-sm">{error}</p>}
      <p className="text-zinc-600 mt-10 text-xs text-center">
        Your session stays saved on this device
      </p>
    </div>
  )
}