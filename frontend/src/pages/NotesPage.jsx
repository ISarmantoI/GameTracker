import { useEffect, useState } from 'react'
import api from '../api'

export default function NotesPage() {
  const [notes, setNotes] = useState([])
  const [form, setForm] = useState({ title: '', content: '', game: '' })
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    api.get('/notes/').then((r) => setNotes(r.data))
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (editing) {
      const { data } = await api.put(`/notes/${editing}`, form)
      setNotes(notes.map((n) => (n.id === editing ? data : n)))
      setEditing(null)
    } else {
      const { data } = await api.post('/notes/', form)
      setNotes([data, ...notes])
    }
    setForm({ title: '', content: '', game: '' })
  }

  async function handleDelete(id) {
    await api.delete(`/notes/${id}`)
    setNotes(notes.filter((n) => n.id !== id))
  }

  function startEdit(note) {
    setEditing(note.id)
    setForm({ title: note.title, content: note.content, game: note.game || '' })
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Заметки</h1>

      <form onSubmit={handleSubmit} className="bg-gray-900 rounded-2xl p-5 flex flex-col gap-3">
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Заголовок"
          required
          className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-gray-200 outline-none focus:border-indigo-500"
        />
        <input
          value={form.game}
          onChange={(e) => setForm({ ...form, game: e.target.value })}
          placeholder="Игра (необязательно)"
          className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-gray-200 outline-none focus:border-indigo-500"
        />
        <textarea
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          placeholder="Текст заметки..."
          required
          rows={4}
          className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-gray-200 outline-none focus:border-indigo-500 resize-none"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm transition-colors"
          >
            {editing ? 'Сохранить' : 'Добавить'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => { setEditing(null); setForm({ title: '', content: '', game: '' }) }}
              className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-xl text-sm transition-colors"
            >
              Отмена
            </button>
          )}
        </div>
      </form>

      <div className="flex flex-col gap-3">
        {notes.map((note) => (
          <div key={note.id} className="bg-gray-900 rounded-2xl p-5 flex flex-col gap-2">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-gray-100">{note.title}</h3>
                {note.game && <span className="text-xs text-indigo-400">{note.game}</span>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(note)} className="text-xs text-gray-400 hover:text-gray-200">
                  Изменить
                </button>
                <button onClick={() => handleDelete(note.id)} className="text-xs text-red-400 hover:text-red-300">
                  Удалить
                </button>
              </div>
            </div>
            <p className="text-gray-400 text-sm whitespace-pre-wrap">{note.content}</p>
            <span className="text-xs text-gray-600">{new Date(note.created_at).toLocaleDateString('ru')}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
