import { useEffect, useState } from 'react'
import api from '../api'

export default function SteamPage() {
  const [games, setGames] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/steam/games').then((r) => setGames(r.data))
  }, [])

  const filtered = games.filter((g) => g.name?.toLowerCase().includes(search.toLowerCase()))
  const formatHours = (minutes) => `${Math.round(minutes / 60)}ч`

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Steam библиотека</h1>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Поиск игры..."
        className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-2 text-gray-200 outline-none focus:border-indigo-500 w-80"
      />
      <div className="bg-gray-900 rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-400 border-b border-gray-800">
              <th className="text-left px-4 py-3">Игра</th>
              <th className="text-right px-4 py-3">Время</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((g) => (
              <tr key={g.appid} className="border-b border-gray-800 hover:bg-gray-800 transition-colors">
                <td className="px-4 py-3 text-gray-200">{g.name}</td>
                <td className="px-4 py-3 text-right text-gray-400">{formatHours(g.playtime_forever)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
