import { useState } from 'react'
import { format } from 'date-fns'
import { useCurrentUser } from '../shared/hooks/useCurrentUser'
import { useTasks } from '../features/tasks/useTasks'
import { useNotes } from '../features/notes/useNotes'
import TaskCard from '../features/tasks/TaskCard'
import NoteCard from '../features/notes/NoteCard'
import TaskForm from '../features/tasks/TaskForm'
import NoteForm from '../features/notes/NoteForm'

export default function WorkspacePage({ viewingUserName, theme }) {
  const { user } = useCurrentUser()
  const { tasks, addTask, updateTask, deleteTask } = useTasks()
  const { notes, addNote, deleteNote } = useNotes()
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [showNoteForm, setShowNoteForm] = useState(false)

  const isOwnWorkspace = viewingUserName === user?.name

  const filteredTasks = tasks.filter(t => t.users?.name === viewingUserName)
  const filteredNotes = notes.filter(n => n.users?.name === viewingUserName)

  const allItems = [
    ...filteredTasks.map(t => ({ ...t, _type: 'task' })),
    ...filteredNotes.map(n => ({ ...n, _type: 'note' })),
  ].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))

  const grouped = allItems.reduce((acc, item) => {
    const dateKey = format(new Date(item.created_at), 'MMMM d, yyyy')
    if (!acc[dateKey]) acc[dateKey] = []
    acc[dateKey].push(item)
    return acc
  }, {})

  return (
    <div className="px-4 py-4">
      {isOwnWorkspace && (
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => { setShowTaskForm(true); setShowNoteForm(false) }}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
            style={{ backgroundColor: theme.cardBg, color: theme.accent, border: `1px solid ${theme.cardBorder}` }}
          >
            + Task
          </button>
          <button
            onClick={() => { setShowNoteForm(true); setShowTaskForm(false) }}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
            style={{ backgroundColor: theme.cardBg, color: theme.accent, border: `1px solid ${theme.cardBorder}` }}
          >
            + Note
          </button>
        </div>
      )}

      {isOwnWorkspace && showTaskForm && (
        <TaskForm
          userId={user.id}
          userName={user.name}
          onAdd={addTask}
          onClose={() => setShowTaskForm(false)}
          theme={theme}
        />
      )}

      {isOwnWorkspace && showNoteForm && (
        <NoteForm
          userId={user.id}
          userName={user.name}
          onAdd={addNote}
          onClose={() => setShowNoteForm(false)}
          theme={theme}
        />
      )}

      {Object.entries(grouped).map(([date, items]) => (
        <div key={date} className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px flex-1" style={{ backgroundColor: theme.cardBorder }} />
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: theme.accent + '99' }}>
              {date}
            </p>
            <div className="h-px flex-1" style={{ backgroundColor: theme.cardBorder }} />
          </div>
          {items.map(item =>
            item._type === 'task' ? (
              <TaskCard
                key={item.id}
                task={item}
                isOwn={item.created_by === user.id}
                onToggle={(id, updates) => updateTask(id, updates)}
                onDelete={deleteTask}
                theme={theme}
              />
            ) : (
              <NoteCard
                key={item.id}
                note={item}
                isOwn={item.created_by === user.id}
                onDelete={deleteNote}
                theme={theme}
              />
            )
          )}
        </div>
      ))}

      {allItems.length === 0 && !showTaskForm && !showNoteForm && (
        <p className="text-zinc-600 text-sm text-center mt-24">
          {isOwnWorkspace ? 'Nothing yet. Add a task or note.' : `${viewingUserName} hasn't added anything yet.`}
        </p>
      )}
    </div>
  )
}