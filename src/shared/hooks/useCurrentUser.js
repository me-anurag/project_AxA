import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { CURRENT_USER_KEY } from '../../lib/constants'

export function useCurrentUser() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem(CURRENT_USER_KEY)
    if (stored) {
      setUser(JSON.parse(stored))
    }
    setLoading(false)
  }, [])

  const login = async (name) => {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('name', name)
      .single()

    if (error || !data) return { error: 'User not found' }

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(data))
    setUser(data)
    return { data }
  }

  const logout = () => {
    localStorage.removeItem(CURRENT_USER_KEY)
    setUser(null)
  }

  return { user, loading, login, logout }
}