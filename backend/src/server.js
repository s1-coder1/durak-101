const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const Game101 = require('./games/game101');
const Durak = require('./games/durak');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Хранилище комнат в памяти
const rooms = {};

// HTTP маршруты
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Card Games Server Running', games: ['101', 'durak'] });
});

app.get('/rooms', (req, res) => {
  const publicRooms = Object.values(rooms)
    .filter(r => !r.started)
    .map(r => ({
      id: r.id,
      game: r.game,
      players: r.players.length,
      maxPlayers: 2
    }));
  res.json(publicRooms);
});

// Генерация короткого кода комнаты
function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Создать игру по типу
function createGame(type) {
  if (type === '101') return new Game101();
  if (type === 'durak') return new Durak();
  throw new Error('Unknown game type');
}

// Socket.io события
io.on('connection', (socket) => {
  console.log(`[+] Connected: ${socket.id}`);

  // Создание комнаты
  socket.on('create_room', ({ game, playerName }) => {
    const roomId = generateRoomCode();
    const room = {
      id: roomId,
      game,
      players: [{ id: socket.id, name: playerName || 'Player 1' }],
      started: false,
      gameState: null
    };
    rooms[roomId] = room;
    socket.join(roomId);
    socket.emit('room_created', { roomId, room });
    console.log(`[ROOM] Created ${roomId} (${game}) by ${playerName}`);
  });

  // Присоединение к комнате
  socket.on('join_room', ({ roomId, playerName }) => {
    const room = rooms[roomId];
    if (!room) {
      socket.emit('error_msg', { message: 'Комната не найдена' });
      return;
    }
    if (room.players.length >= 2) {
      socket.emit('error_msg', { message: 'Комната заполнена' });
      return;
    }
    if (room.started) {
      socket.emit('error_msg', { message: 'Игра уже началась' });
      return;
    }

    room.players.push({ id: socket.id, name: playerName || 'Player 2' });
    socket.join(roomId);

    // Запуск игры при 2-х игроках
    room.started = true;
    const gameInstance = createGame(room.game);
    gameInstance.init(room.players);
    room.gameInstance = gameInstance;
    room.gameState = gameInstance.getState();

    io.to(roomId).emit('room_joined', { roomId, room: sanitizeRoom(room) });
    
    // Отправка состояния игры каждому игроку (только свои карты)
    room.players.forEach((player, idx) => {
      io.to(player.id).emit('game_started', {
        state: gameInstance.getStateForPlayer(idx),
        playerIndex: idx
      });
    });

    console.log(`[ROOM] ${playerName} joined ${roomId}, game started`);
  });

  // Игровое действие
  socket.on('game_action', ({ roomId, action, data }) => {
    const room = rooms[roomId];
    if (!room || !room.gameInstance) {
      socket.emit('error_msg', { message: 'Комната или игра не найдена' });
      return;
    }

    const playerIndex = room.players.findIndex(p => p.id === socket.id);
    if (playerIndex === -1) {
      socket.emit('error_msg', { message: 'Вы не в этой комнате' });
      return;
    }

    try {
      const result = room.gameInstance.handleAction(playerIndex, action, data);
      if (result.error) {
        socket.emit('error_msg', { message: result.error });
        return;
      }

      // Обновление всех игроков
      room.players.forEach((player, idx) => {
        io.to(player.id).emit('game_update', {
          state: room.gameInstance.getStateForPlayer(idx),
          lastAction: { action, data, playerIndex }
        });
      });

      // Проверка окончания игры
      if (result.gameOver) {
        io.to(roomId).emit('game_over', {
          winner: result.winner,
          winnerName: room.players[result.winner]?.name,
          reason: result.reason
        });
      }
    } catch (err) {
      console.error('Game action error:', err);
      socket.emit('error_msg', { message: err.message });
    }
  });

  // Чат в игре
  socket.on('chat', ({ roomId, message }) => {
    const room = rooms[roomId];
    if (!room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;
    io.to(roomId).emit('chat', {
      from: player.name,
      message,
      time: Date.now()
    });
  });

  // Отключение
  socket.on('disconnect', () => {
    console.log(`[-] Disconnected: ${socket.id}`);
    for (const roomId in rooms) {
      const room = rooms[roomId];
      const playerIndex = room.players.findIndex(p => p.id === socket.id);
      if (playerIndex !== -1) {
        io.to(roomId).emit('player_left', {
          playerName: room.players[playerIndex].name
        });
        delete rooms[roomId];
        console.log(`[ROOM] ${roomId} closed due to disconnect`);
        break;
      }
    }
  });
});

// Убираем чувствительную информацию
function sanitizeRoom(room) {
  return {
    id: room.id,
    game: room.game,
    players: room.players.map(p => ({ name: p.name })),
    started: room.started
  };
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🎴 Card Games Server running on port ${PORT}`);
  console.log(`   Games available: 101, Durak`);
});
