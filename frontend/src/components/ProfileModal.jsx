import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../api'

export default function ProfileModal({ onClose }) {
  const [user, setUser] = useState(null)
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    api.get('/auth/me').then(r => setUser(r.data))

    if (searchParams.get('steam') === 'linked') {
      setSearchParams({})
      api.get('/auth/me').then(r => setUser(r.data))
    }
  }, [])

  const token = useSelector(s => s.auth.token)

  function handleSteamLink() {
    window.location.href = `/api/auth/steam?token=${token}`
  }

  if (!user) return null

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-gray-900 rounded-2xl p-6 w-96 flex flex-col gap-5"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-100">Профиль</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 text-xl leading-none">&times;</button>
        </div>

        <div className="flex items-center gap-3">
          {user.avatar_url
            ? <img src={user.avatar_url} className="w-12 h-12 rounded-full" />
            : <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                {user.username[0].toUpperCase()}
              </div>
          }
          <div>
            <p className="font-medium text-gray-100">{user.username}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-4 flex flex-col gap-3">
          <p className="text-sm text-gray-400 font-medium">Интеграции</p>
          <div className="flex items-center justify-between bg-gray-800 rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="text-gray-300 text-sm">Steam</span>
              {user.steam_id
                ? <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">Привязан</span>
                : <span className="text-xs text-gray-500 bg-gray-700 px-2 py-0.5 rounded-full">Не привязан</span>
              }
            </div>
            {!user.steam_id && (
              <button
                onClick={handleSteamLink}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors"
              >
                Привязать
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
