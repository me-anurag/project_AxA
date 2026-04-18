import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../../lib/supabase'

export function useChat(currentUserId) {
  const [messages, setMessages] = useState([])
  const [unread, setUnread] = useState(0)
  const unreadRef = useRef(0)
  const currentUserIdRef = useRef(currentUserId)
  const tempIdsRef = useRef(new Set())

  useEffect(() => {
    currentUserIdRef.current = currentUserId
  }, [currentUserId])

  useEffect(() => {
    if (!currentUserId) return

    supabase
      .from('messages')
      .select('*, users(name)')
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (error) console.error('Messages fetch error:', error)
        if (data) setMessages(data)
      })

    const channel = supabase
      .channel(`chat-global`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        async ({ new: row }) => {
          // Skip if this is our own optimistic message
          if (tempIdsRef.current.has(row.id)) return

          const { data, error } = await supabase
            .from('messages')
            .select('*, users(name)')
            .eq('id', row.id)
            .single()

          if (error) return
          if (!data) return

          setMessages(prev => {
            // Check if already exists (could be our own optimistic)
            const exists = prev.find(m => m.id === data.id)
            if (exists) return prev
            // Check if we have a temp version of this
            const hasTemp = prev.find(m =>
              m.id.startsWith('temp-') &&
              m.sender_id === data.sender_id &&
              m.text === data.text
            )
            if (hasTemp) {
              return prev.map(m =>
                m.id.startsWith('temp-') && m.sender_id === data.sender_id && m.text === data.text
                  ? data
                  : m
              )
            }
            return [...prev, data]
          })

          if (data.sender_id !== currentUserIdRef.current) {
            setUnread(prev => {
              const next = prev + 1
              unreadRef.current = next
              return next
            })
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        ({ new: row }) => {
          setMessages(prev =>
            prev.map(m => m.id === row.id ? { ...m, ...row } : m)
          )
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'messages' },
        ({ old: row }) => {
          setMessages(prev => prev.filter(m => m.id !== row.id))
        }
      )
      .subscribe((status, err) => {
        console.log('Chat realtime status:', status, err || '')
      })

    const pollInterval = setInterval(async () => {
      const { data } = await supabase
        .from('messages')
        .select('*, users(name)')
        .order('created_at', { ascending: true })
      if (data) setMessages(data)
    }, 3000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(pollInterval)
    }
  }, [currentUserId])

  const sendMessage = useCallback(async ({ senderId, text, imageUrl, _userName }) => {
    const tempId = 'temp-' + Date.now()

    const optimistic = {
      id: tempId,
      sender_id: senderId,
      text: text || null,
      image_url: imageUrl || null,
      reactions: {},
      created_at: new Date().toISOString(),
      users: { name: _userName },
    }

    setMessages(prev => [...prev, optimistic])

    const { data, error } = await supabase
      .from('messages')
      .insert([{
        sender_id: senderId,
        text: text || null,
        image_url: imageUrl || null,
        reactions: {},
      }])
      .select('*, users(name)')
      .single()

    if (error) {
      console.error('Send error:', error)
      setMessages(prev => prev.filter(m => m.id !== tempId))
      return { error }
    }

    // Replace temp with real
    setMessages(prev =>
      prev.map(m => m.id === tempId ? data : m)
    )
    return { data }
  }, [])

  const addReaction = useCallback(async (messageId, emoji, userId) => {
    setMessages(prev => {
      const msg = prev.find(m => m.id === messageId)
      if (!msg) return prev
      const reactions = { ...(msg.reactions || {}) }
      if (!reactions[emoji]) reactions[emoji] = []
      if (reactions[emoji].includes(userId)) {
        reactions[emoji] = reactions[emoji].filter(id => id !== userId)
        if (reactions[emoji].length === 0) delete reactions[emoji]
      } else {
        reactions[emoji] = [...reactions[emoji], userId]
      }
      supabase.from('messages').update({ reactions }).eq('id', messageId)
      return prev.map(m => m.id === messageId ? { ...m, reactions } : m)
    })
  }, [])

  const deleteMessage = useCallback(async (messageId) => {
    setMessages(prev => prev.filter(m => m.id !== messageId))
    await supabase.from('messages').delete().eq('id', messageId)
  }, [])

  const clearUnread = useCallback(() => {
    setUnread(0)
    unreadRef.current = 0
  }, [])

  return { messages, unread, sendMessage, addReaction, deleteMessage, clearUnread }
}