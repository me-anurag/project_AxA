import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'

export function useTasks() {
  const [tasks, setTasks] = useState([])

  useEffect(() => {
    supabase.from('tasks')
      .select('*, users(name)')
      .order('created_at', { ascending: true })
      .then(({ data }) => { if (data) setTasks(data) })

    const channel = supabase
      .channel('tasks-realtime')
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'tasks'
      }, async ({ new: row }) => {
        const { data } = await supabase
          .from('tasks').select('*, users(name)').eq('id', row.id).single()
        if (data) setTasks(prev => {
          if (prev.find(t => t.id === data.id)) return prev
          return [...prev, data]
        })
      })
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'tasks'
      }, ({ new: row }) => {
        setTasks(prev => prev.map(t => t.id === row.id ? { ...t, ...row } : t))
      })
      .on('postgres_changes', {
        event: 'DELETE', schema: 'public', table: 'tasks'
      }, ({ old: row }) => {
        setTasks(prev => prev.filter(t => t.id !== row.id))
      })
      .subscribe((status) => {
        console.log('Tasks channel status:', status)
      })

    const pollInterval = setInterval(async () => {
      const { data } = await supabase
        .from('tasks')
        .select('*, users(name)')
        .order('created_at', { ascending: true })
      if (data) setTasks(data)
    }, 3000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(pollInterval)
    }
  }, [])

  const addTask = useCallback(async (task) => {
    const tempId = 'temp-' + Date.now()
    const { _userName, ...taskData } = task  // strip FIRST
    
    const optimistic = {
      ...taskData,
      id: tempId,
      users: { name: _userName },
      created_at: new Date().toISOString()
    }
    setTasks(prev => [...prev, optimistic])

    const { data, error } = await supabase
      .from('tasks')
      .insert([taskData])
      .select('*, users(name)')
      .single()

    if (error) {
      console.error('Task insert error:', error)
      setTasks(prev => prev.filter(t => t.id !== tempId))
      return { error }
    }
    setTasks(prev => prev.map(t => t.id === tempId ? data : t))
    return { data }
  }, [])

  const updateTask = useCallback(async (id, updates) => {
    // Optimistic update immediately
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
    const { error } = await supabase.from('tasks').update(updates).eq('id', id)
    if (error) {
      // Revert on error - refetch
      supabase.from('tasks').select('*, users(name)').order('created_at', { ascending: true })
        .then(({ data }) => { if (data) setTasks(data) })
    }
    return { error }
  }, [])

  const deleteTask = useCallback(async (id) => {
    // Optimistic delete immediately
    setTasks(prev => prev.filter(t => t.id !== id))
    await supabase.from('tasks').delete().eq('id', id)
  }, [])

  return { tasks, addTask, updateTask, deleteTask }
}