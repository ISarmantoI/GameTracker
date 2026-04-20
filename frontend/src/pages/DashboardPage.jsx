import { useEffect, useState } from 'react'
import api from '../api'

export default function DashboardPage() {
  const [games, setGames] = useState([])

  useEffect(() => {
    api.get('/steam/games').then((r) => setGames(r.data.slice(0, 5)))
  }, [])

  const formatHours = (minutes) => `${Math.round(minutes / 60)}ч`

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="bg-gray-900 rounded-2xl p-5">
        <h2 className="text-lg font-semibold mb-4 text-indigo-400">Топ 5 игр по времени</h2>
        <div className="flex flex-col gap-3">
          {games.map((g) => (
            <div key={g.appid} className="flex justify-between items-center">
              <span className="text-gray-200">{g.name}</span>
              <span className="text-gray-400 text-sm">{formatHours(g.playtime_forever)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
