import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'

export function useChallenges(currentUserId) {
  const [challenges, setChallenges] = useState([])

  const fetchChallenges = async () => {
    const { data, error } = await supabase.from('challenges')
      .select(`
        id, title, description, deadline, completed, seen, attachments, created_at,
        from_user_id:from_user,
        to_user_id:to_user,
        from_user:users!challenges_from_user_fkey(name),
        to_user:users!challenges_to_user_fkey(name)
      `)
      .order('created_at', { ascending: true })
    if (data) setChallenges(data)
    if (error) console.error('Challenges fetch error:', error)
  }

  useEffect(() => {
    if (!currentUserId) return

    fetchChallenges()

    const channel = supabase
      .channel('challenges-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'challenges' },
        async ({ new: row }) => {
          const { data } = await supabase.from('challenges')
            .select(`
              id, title, description, deadline, completed, seen, attachments, created_at,
              from_user_id:from_user,
              to_user_id:to_user,
              from_user:users!challenges_from_user_fkey(name),
              to_user:users!challenges_to_user_fkey(name)
            `)
            .eq('id', row.id).single()
          if (data) setChallenges(prev => {
            if (prev.find(c => c.id === data.id)) return prev
            return [...prev, data]
          })
        }
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'challenges' },
        ({ new: row }) => {
          setChallenges(prev => prev.map(c => c.id === row.id ? { ...c, ...row } : c))
        }
      )
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'challenges' },
        ({ old: row }) => {
          setChallenges(prev => prev.filter(c => c.id !== row.id))
        }
      )
      .subscribe((status) => {
        console.log('Challenges channel status:', status)
      })

    const pollInterval = setInterval(async () => {
      const { data } = await supabase.from('challenges')
        .select(`
          id, title, description, deadline, completed, seen, attachments, created_at,
          from_user_id:from_user,
          to_user_id:to_user,
          from_user:users!challenges_from_user_fkey(name),
          to_user:users!challenges_to_user_fkey(name)
        `)
        .order('created_at', { ascending: true })
      if (data) setChallenges(data)
    }, 3000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(pollInterval)
    }
  }, [currentUserId])

  const addChallenge = useCallback(async (challenge) => {
    const { error } = await supabase.from('challenges').insert([challenge])
    if (!error) fetchChallenges()
    return { error }
  }, [])

  const toggleChallenge = useCallback(async (id, completed) => {
    setChallenges(prev => prev.map(c => c.id === id ? { ...c, completed } : c))
    await supabase.from('challenges').update({ completed }).eq('id', id)
  }, [])

  const markSeen = useCallback(async (id) => {
    setChallenges(prev => prev.map(c => c.id === id ? { ...c, seen: true } : c))
    await supabase.from('challenges').update({ seen: true }).eq('id', id)
  }, [])

  const deleteChallenge = useCallback(async (id) => {
    setChallenges(prev => prev.filter(c => c.id !== id))
    await supabase.from('challenges').delete().eq('id', id)
  }, [])

  return { challenges, addChallenge, toggleChallenge, markSeen, deleteChallenge }
}