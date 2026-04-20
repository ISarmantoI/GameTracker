import { useState, useEffect } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { logout } from '../store/authSlice'
import ProfileModal from './ProfileModal'

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/steam', label: 'Steam' },
  { to: '/wishes/genshin', label: 'Genshin Impact' },
  { to: '/wishes/hsr', label: 'Honkai: Star Rail' },
  { to: '/wishes/zzz', label: 'Zenless Zone Zero' },
  { to: '/notes', label: 'Заметки' },
]

export default function Layout() {
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()
  const [showProfile, setShowProfile] = useState(false)

  useEffect(() => {
    if (location.pathname === '/settings') {
      setShowProfile(true)
      navigate('/', { replace: true })
    }
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex">
      <aside className="w-56 bg-gray-900 flex flex-col p-4 gap-2">
        <span className="text-xl font-bold mb-4 text-indigo-400">GameTracker</span>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-800'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
        <div className="mt-auto flex flex-col gap-1">
          <button
            onClick={() => setShowProfile(true)}
            className="px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-800 text-left"
          >
            Профиль
          </button>
          <button
            onClick={() => dispatch(logout())}
            className="px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-800 text-left"
          >
            Выйти
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  )
}
