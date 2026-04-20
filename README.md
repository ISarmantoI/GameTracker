# GameTracker

Веб-приложение для отслеживания статистики игр Steam и истории круток из игр HoYoverse (Genshin Impact, Honkai: Star Rail, Zenless Zone Zero).

## Возможности

- 📊 Статистика игр Steam (время в играх, библиотека)
- 🎲 Импорт и анализ истории круток из Genshin Impact, Honkai: Star Rail, Zenless Zone Zero
- 📝 Заметки по играм
- 🎨 Уникальный дизайн для каждой игры HoYoverse
- 🔐 Авторизация с привязкой Steam аккаунта

## Стек

**Backend:**
- Python 3.12
- FastAPI
- PostgreSQL
- SQLAlchemy
- Docker

**Frontend:**
- React
- Redux Toolkit
- Tailwind CSS
- Vite

## Установка и запуск

### Требования
- Docker и Docker Compose
- Steam API ключ ([получить здесь](https://steamcommunity.com/dev/apikey))

### Шаги

1. Клонируй репозиторий:
```bash
git clone <repo-url>
cd gametracker
```

2. Создай `.env` файл и заполни переменные:
```env
POSTGRES_USER=gametracker
POSTGRES_PASSWORD=your_password_here
POSTGRES_DB=gametracker_db
SECRET_KEY=your_secret_key_here
STEAM_API_KEY=your_steam_api_key_here
```

3. Запусти проект:
```bash
docker-compose up --build
```

4. Открой в браузере:
- Фронтенд: http://localhost:5173
- API документация: http://localhost:8000/docs

## Как получить ссылку для импорта круток

### Genshin Impact
```powershell
iwr -useb stardb.gg/wish | iex
```

### Honkai: Star Rail
```powershell
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12; Invoke-Expression (New-Object Net.WebClient).DownloadString("https://gist.githubusercontent.com/Star-Rail-Station/2512df54c4f35d399cc9abbde665e8f0/raw/get_warp_link_os.ps1?cachebust=srs")
```

### Zenless Zone Zero
```powershell
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12; $set_path="C:\Program Files\ZenlessZoneZero Game\ZenlessZoneZero_Data"; Invoke-Expression (New-Object Net.WebClient).DownloadString("https://gist.github.com/Star-Rail-Station/2147c886045beec7cefc301508bd83d3/raw/d0f2ad962539e52ed56bdcf6972943e9cae6d182/get_signal_link_os.ps1")
```

## Структура проекта

```
gametracker/
├── backend/           # FastAPI приложение
│   ├── core/         # Конфигурация и база данных
│   ├── models/       # SQLAlchemy модели
│   ├── routers/      # API эндпоинты
│   ├── schemas/      # Pydantic схемы
│   └── services/     # Бизнес-логика
├── frontend/         # React приложение
│   └── src/
│       ├── components/
│       ├── pages/
│       └── store/    # Redux store
└── docker-compose.yml
```

## Лицензия

MIT
