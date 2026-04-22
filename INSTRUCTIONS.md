# 🚀 Установка и запуск

## Требования
- Node.js 16+ и npm
- Два браузера (или два устройства) для тестирования мультиплеера

## Шаг 1: Backend

Откройте терминал в папке `backend`:

```bash
cd backend
npm install
npm start
```

Вы увидите:
```
🎴 Card Games Server running on port 3001
   Games available: 101, Durak
```

Backend запущен на http://localhost:3001

## Шаг 2: Frontend

Откройте **новый терминал** в папке `frontend`:

```bash
cd frontend
npm install
npm run dev
```

Vite запустит сервер разработки на http://localhost:5173

## Шаг 3: Играем!

### Игрок 1:
1. Откройте http://localhost:5173
2. Нажмите **"Создать игру"**
3. Введите имя, выберите игру (101 или Дурак)
4. Нажмите **"Создать комнату"**
5. Скопируйте **код комнаты** и отправьте другу

### Игрок 2:
1. Откройте http://localhost:5173 (другой браузер или устройство)
2. Нажмите **"Присоединиться"**
3. Введите имя и **код комнаты**
4. Нажмите **"Войти в игру"**

Игра начнётся автоматически!

## Деплой на продакшн

### Backend (Heroku, Railway, Render):
- Установите переменную `PORT` (обычно автоматически)
- Стартовая команда: `node src/server.js`

### Frontend (Vercel, Netlify):
- Build команда: `npm run build`
- Output директория: `dist`
- Environment variable: `VITE_SERVER_URL` = URL вашего backend сервера

## Устранение проблем

**"Cannot connect to server"**: Убедитесь, что backend запущен на порту 3001

**"Комната не найдена"**: Проверьте код комнаты (6 символов, большие буквы/цифры)

**Карты не отображаются**: Обновите страницу (F5)

## Структура проекта

```
card-games/
├── backend/
│   ├── src/
│   │   ├── server.js          # Socket.io сервер
│   │   └── games/
│   │       ├── game101.js     # Логика игры 101
│   │       └── durak.js       # Логика Дурака
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Главный компонент
│   │   ├── socket.js          # Socket.io клиент
│   │   ├── main.jsx
│   │   ├── styles.css         # Все стили
│   │   ├── components/
│   │   │   ├── Lobby.jsx      # Экран входа
│   │   │   ├── Card.jsx       # Компонент карты
│   │   │   ├── Chat.jsx       # Чат
│   │   │   └── GameOver.jsx   # Экран победы/поражения
│   │   └── games/
│   │       ├── Game101.jsx    # UI для 101
│   │       └── Durak.jsx      # UI для Дурака
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── README.md
└── INSTRUCTIONS.md
```
