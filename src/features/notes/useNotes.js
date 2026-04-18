import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'

export function useNotes() {
  const [notes, setNotes] = useState([])

  useEffect(() => {
    supabase.from('notes')
      .select('*, users(name)')
      .order('created_at', { ascending: true })
      .then(({ data }) => { if (data) setNotes(data) })

    const channel = supabase
      .channel('notes-realtime')
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'notes'
      }, async ({ new: row }) => {
        const { data } = await supabase
          .from('notes').select('*, users(name)').eq('id', row.id).single()
        if (data) setNotes(prev => {
          if (prev.find(n => n.id === data.id)) return prev
          return [...prev, data]
        })
      })
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'notes'
      }, ({ new: row }) => {
        setNotes(prev => prev.map(n => n.id === row.id ? { ...n, ...row } : n))
      })
      .on('postgres_changes', {
        event: 'DELETE', schema: 'public', table: 'notes'
      }, ({ old: row }) => {
        setNotes(prev => prev.filter(n => n.id !== row.id))
      })
      .subscribe((status) => {
        console.log('Notes channel status:', status)
      })

    const pollInterval = setInterval(async () => {
      const { data } = await supabase
        .from('notes')
        .select('*, users(name)')
        .order('created_at', { ascending: true })
      if (data) setNotes(data)
    }, 3000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(pollInterval)
    }
  }, [])

  const addNote = useCallback(async (note) => {
    const tempId = 'temp-' + Date.now()
    const { _userName, ...noteData } = note  // strip first

    const optimistic = {
      ...noteData,
      id: tempId,
      users: { name: _userName },
      created_at: new Date().toISOString()
    }
    setNotes(prev => [...prev, optimistic])

    const { data, error } = await supabase
      .from('notes')
      .insert([noteData])
      .select('*, users(name)')
      .single()

    if (error) {
      console.error('Note insert error:', error)
      setNotes(prev => prev.filter(n => n.id !== tempId))
      return { error }
    }
    setNotes(prev => prev.map(n => n.id === tempId ? data : n))
    return { data }
  }, [])

  const deleteNote = useCallback(async (id) => {
    setNotes(prev => prev.filter(n => n.id !== id))
    await supabase.from('notes').delete().eq('id', id)
  }, [])

  return { notes, addNote, deleteNote }
}