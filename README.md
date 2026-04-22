# 🎴 Card Games - 101 & Дурак

Multiplayer card games platform with React frontend and Node.js backend.

## Games Included
- **101** - Uzbek classic card game (2 players)
- **Дурак (Durak)** - Russian classic card game (2 players)

## Tech Stack
- **Frontend**: React 18 + Vite + Socket.io-client
- **Backend**: Node.js + Express + Socket.io

## Project Structure
```
card-games/
├── backend/          # Node.js server with game logic
│   ├── src/
│   │   ├── server.js
│   │   ├── games/
│   │   │   ├── game101.js
│   │   │   └── durak.js
│   │   └── rooms.js
│   └── package.json
├── frontend/         # React application
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   └── games/
│   └── package.json
└── README.md
```

## Installation

### Backend
```bash
cd backend
npm install
npm start
```
Backend runs on http://localhost:3001

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:5173

## How to Play

### 101 Rules (Uzbek Style)
- 2 players, 36 cards (6-A)
- Each player gets 4 cards
- Goal: Reach 101 points or make opponent bust
- Special cards:
  - **6** = -100 points (reduces opponent's score)
  - **7** = skip turn
  - **8** = +25 points
  - **A** = 11 points
  - **K** = 4, **Q** = 3, **J** = 2, **10** = 10
  - Others = face value

### Durak Rules (Дурак)
- 2 players, 36 cards
- Each player gets 6 cards
- Trump suit determined by bottom card
- Attacker plays a card, defender must beat it with higher same-suit card or trump
- Player left with cards when deck is empty = Дурак (loser)

## Multiplayer
- Create a room and share the room code
- Second player joins with the code
- Play in real-time over WebSocket

## License
MIT
