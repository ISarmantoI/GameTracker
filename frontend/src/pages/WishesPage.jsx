import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api'

const GAME_CONFIG = {
  genshin: {
    label: 'Genshin Impact',
    accent: 'text-amber-400',
    accentBg: 'bg-amber-400',
    accentBorder: 'border-amber-400',
    accentHover: 'hover:border-amber-400',
    cardBg: 'bg-[#1a1508]',
    headerBg: 'bg-gradient-to-r from-[#1a1508] to-[#2a2010]',
    statCard: 'bg-[#221c0a] border border-amber-900/30',
    tabActive: 'border-amber-400 text-amber-400',
    tabInactive: 'border-transparent text-gray-500 hover:text-amber-300',
    banners: { character: 'Ивент персонаж', character2: 'Ивент персонаж 2', weapon: 'Оружие', standard: 'Стандартный' },
  },
  hsr: {
    label: 'Honkai: Star Rail',
    accent: 'text-violet-400',
    accentBg: 'bg-violet-400',
    accentBorder: 'border-violet-400',
    accentHover: 'hover:border-violet-400',
    cardBg: 'bg-[#0e0b1a]',
    headerBg: 'bg-gradient-to-r from-[#0e0b1a] to-[#1a1530]',
    statCard: 'bg-[#130f22] border border-violet-900/30',
    tabActive: 'border-violet-400 text-violet-400',
    tabInactive: 'border-transparent text-gray-500 hover:text-violet-300',
    banners: { character: 'Ивент персонаж', light_cone: 'Световой конус', standard: 'Стандартный', standard2: 'Стандартный 2' },
  },
  zzz: {
    label: 'Zenless Zone Zero',
    accent: 'text-yellow-300',
    accentBg: 'bg-yellow-300',
    accentBorder: 'border-yellow-300',
    accentHover: 'hover:border-yellow-300',
    cardBg: 'bg-[#0f0f0a]',
    headerBg: 'bg-gradient-to-r from-[#0f0f0a] to-[#1a1a0f]',
    statCard: 'bg-[#141408] border border-yellow-900/30',
    tabActive: 'border-yellow-300 text-yellow-300',
    tabInactive: 'border-transparent text-gray-500 hover:text-yellow-200',
    banners: { character: 'Агент', w_engine: 'W-Engine', standard: 'Стандартный' },
  },
}

const RARITY_COLORS = { 5: 'text-amber-400', 4: 'text-purple-400', 3: 'text-blue-400' }
const RARITY_ROW = { 5: 'bg-amber-400/5', 4: 'bg-purple-400/5', 3: '' }

const guideSteps = {
  genshin: [
    '1. Запусти Genshin Impact и открой историю молитв внутри игры',
    '2. Открой Windows PowerShell (поиск в меню Пуск → "Windows PowerShell")',
    '3. Вставь и запусти команду:',
    'iwr -useb stardb.gg/wish | iex',
    '4. После выполнения ссылка автоматически скопируется в буфер обмена — вставь её ниже',
  ],
  hsr: [
    '1. Запусти Honkai: Star Rail и открой записи прыжков внутри игры',
    '2. Открой Windows PowerShell (поиск в меню Пуск → "Windows PowerShell")',
    '3. Вставь и запусти команду:',
    '[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12; Invoke-Expression (New-Object Net.WebClient).DownloadString("https://gist.githubusercontent.com/Star-Rail-Station/2512df54c4f35d399cc9abbde665e8f0/raw/get_warp_link_os.ps1?cachebust=srs")',
    '4. После выполнения ссылка автоматически скопируется в буфер обмена — вставь её ниже',
  ],
  zzz: [
    '1. Запусти Zenless Zone Zero и открой историю сигналов внутри игры',
    '2. Открой Windows PowerShell (поиск в меню Пуск → "Windows PowerShell")',
    '3. Вставь и запусти команду:',
    '[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12; $set_path="C:\\Program Files\\ZenlessZoneZero Game\\ZenlessZoneZero_Data"; Invoke-Expression (New-Object Net.WebClient).DownloadString("https://gist.github.com/Star-Rail-Station/2147c886045beec7cefc301508bd83d3/raw/d0f2ad962539e52ed56bdcf6972943e9cae6d182/get_signal_link_os.ps1")',
    '⚠️ Если игра установлена не в стандартную папку — замени C:\\Program Files\\ZenlessZoneZero Game\\ZenlessZoneZero_Data на свой путь до папки ZenlessZoneZero_Data',
    '4. После выполнения ссылка автоматически скопируется в буфер обмена — вставь её ниже',
  ],
}

function BannerStats({ wishes, config }) {
  if (!wishes.length) return (
    <p className="text-gray-600 text-sm py-8 text-center">Нет данных</p>
  )

  const fiveStars = wishes.filter(w => w.rarity === 5)
  const fourStars = wishes.filter(w => w.rarity === 4)
  const lastFiveStar = wishes.findIndex(w => w.rarity === 5)
  const pity = lastFiveStar === -1 ? wishes.length : lastFiveStar

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Всего', value: wishes.length },
          { label: '5★', value: fiveStars.length },
          { label: '4★', value: fourStars.length },
          { label: 'Pity', value: pity },
        ].map(s => (
          <div key={s.label} className={`${config.statCard} rounded-xl p-3 flex flex-col gap-1`}>
            <span className="text-gray-500 text-xs">{s.label}</span>
            <span className={`text-xl font-bold ${config.accent}`}>{s.value}</span>
          </div>
        ))}
      </div>

      <div className="rounded-xl overflow-hidden border border-white/5">
        <table className="w-full text-sm">
          <thead>
            <tr className={`${config.cardBg} text-gray-500 text-xs`}>
              <th className="text-left px-4 py-2">#</th>
              <th className="text-left px-4 py-2">Предмет</th>
              <th className="text-left px-4 py-2">Тип</th>
              <th className="text-right px-4 py-2">Дата</th>
            </tr>
          </thead>
          <tbody>
            {wishes.map((w, i) => (
              <tr key={w.id} className={`border-t border-white/5 ${RARITY_ROW[w.rarity]} hover:bg-white/5 transition-colors`}>
                <td className="px-4 py-2 text-gray-600 text-xs">{i + 1}</td>
                <td className={`px-4 py-2 font-medium ${RARITY_COLORS[w.rarity] || 'text-gray-300'}`}>
                  {w.item_name}
                </td>
                <td className="px-4 py-2 text-gray-500 text-xs">{w.item_type}</td>
                <td className="px-4 py-2 text-right text-gray-600 text-xs">
                  {new Date(w.pulled_at).toLocaleDateString('ru')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function WishesPage() {
  const { game } = useParams()
  const config = GAME_CONFIG[game]
  const bannerKeys = Object.keys(config.banners)

  const [wishes, setWishes] = useState([])
  const [activeTab, setActiveTab] = useState(bannerKeys[0])
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    setActiveTab(bannerKeys[0])
    api.get(`/wishes/${game}`).then(r => setWishes(r.data))
  }, [game])

  async function handleImport() {
    setLoading(true)
    try {
      await api.post('/wishes/import', { game, url })
      const { data } = await api.get(`/wishes/${game}`)
      setWishes(data)
      setUrl('')
    } finally {
      setLoading(false)
    }
  }

  const bannerWishes = wishes.filter(w => w.banner_type === activeTab)

  return (
    <div className="flex flex-col gap-5">
      <div className={`${config.headerBg} rounded-2xl p-5 flex flex-col gap-4`}>
        <div className="flex justify-between items-center">
          <h1 className={`text-2xl font-bold ${config.accent}`}>{config.label}</h1>
          <button
            onClick={() => setShowGuide(!showGuide)}
            className="text-xs text-gray-500 hover:text-gray-300 underline"
          >
            Как получить ссылку?
          </button>
        </div>

        {showGuide && (
          <div className="flex flex-col gap-2 bg-black/30 rounded-xl p-3">
            {guideSteps[game].map((step, i) => {
              const isCommand = step.startsWith('[Net.') || step.startsWith('Set-') || step.startsWith('iwr')
              const isWarning = step.startsWith('⚠️')
              if (isCommand) return (
                <div key={i} className="bg-black/50 rounded-lg p-2 flex justify-between items-center gap-2">
                  <code className="text-green-400 text-xs break-all">{step}</code>
                  <button onClick={() => navigator.clipboard.writeText(step)} className="text-xs text-gray-500 hover:text-white shrink-0">
                    Копировать
                  </button>
                </div>
              )
              if (isWarning) return <p key={i} className="text-xs text-yellow-400 bg-yellow-400/10 rounded-lg px-3 py-2">{step}</p>
              return <p key={i} className="text-sm text-gray-400">{step}</p>
            })}
          </div>
        )}

        <div className="flex gap-2">
          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="Вставь ссылку из игры..."
            className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-2 text-gray-200 outline-none focus:border-white/30 text-sm"
          />
          <button
            onClick={handleImport}
            disabled={loading || !url}
            className={`${config.accentBg} disabled:opacity-40 text-black font-medium px-4 py-2 rounded-xl text-sm transition-opacity`}
          >
            {loading ? 'Загрузка...' : 'Импорт'}
          </button>
        </div>
      </div>

      <div className="flex border-b border-white/10 gap-1">
        {bannerKeys.map(key => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2 text-sm border-b-2 transition-colors -mb-px ${activeTab === key ? config.tabActive : config.tabInactive}`}
          >
            {config.banners[key]}
          </button>
        ))}
      </div>

      <BannerStats wishes={bannerWishes} config={config} />
    </div>
  )
}
