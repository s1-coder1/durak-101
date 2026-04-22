import React, { useState, useEffect } from 'react';
import { socket } from './socket';
import Lobby from './components/Lobby';
import Game101 from './games/Game101';
import Durak from './games/Durak';
import GameOver from './components/GameOver';

export default function App() {
  const [screen, setScreen] = useState('lobby'); // lobby | waiting | game | gameover
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [gameType, setGameType] = useState(null); // '101' | 'durak'
  const [gameState, setGameState] = useState(null);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [error, setError] = useState('');
  const [gameResult, setGameResult] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);

  useEffect(() => {
    socket.on('room_created', ({ roomId }) => {
      setRoomId(roomId);
      setScreen('waiting');
    });

    socket.on('room_joined', ({ roomId }) => {
      setRoomId(roomId);
    });

    socket.on('game_started', ({ state, playerIndex }) => {
      setGameState(state);
      setPlayerIndex(playerIndex);
      setScreen('game');
      setError('');
    });

    socket.on('game_update', ({ state }) => {
      setGameState(state);
    });

    socket.on('game_over', (result) => {
      setGameResult(result);
      setScreen('gameover');
    });

    socket.on('player_left', ({ playerName }) => {
      setError(`Игрок ${playerName} покинул комнату`);
      setTimeout(() => {
        resetGame();
      }, 3000);
    });

    socket.on('error_msg', ({ message }) => {
      setError(message);
      setTimeout(() => setError(''), 4000);
    });

    socket.on('chat', (msg) => {
      setChatMessages(prev => [...prev, msg].slice(-20));
    });

    return () => {
      socket.off('room_created');
      socket.off('room_joined');
      socket.off('game_started');
      socket.off('game_update');
      socket.off('game_over');
      socket.off('player_left');
      socket.off('error_msg');
      socket.off('chat');
    };
  }, []);

  const createRoom = (game, name) => {
    setPlayerName(name);
    setGameType(game);
    socket.emit('create_room', { game, playerName: name });
  };

  const joinRoom = (code, name) => {
    setPlayerName(name);
    setRoomId(code);
    socket.emit('join_room', { roomId: code, playerName: name });
  };

  const sendAction = (action, data) => {
    socket.emit('game_action', { roomId, action, data });
  };

  const sendChat = (message) => {
    socket.emit('chat', { roomId, message });
  };

  const resetGame = () => {
    setScreen('lobby');
    setRoomId('');
    setGameType(null);
    setGameState(null);
    setGameResult(null);
    setChatMessages([]);
    setError('');
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🎴 Card Games</h1>
        <span className="subtitle">101 & Дурак · Мультиплеер</span>
      </header>

      {error && <div className="error-banner">{error}</div>}

      {screen === 'lobby' && (
        <Lobby onCreateRoom={createRoom} onJoinRoom={joinRoom} />
      )}

      {screen === 'waiting' && (
        <div className="waiting">
          <h2>Ожидание второго игрока...</h2>
          <div className="room-code-box">
            <p>Код комнаты:</p>
            <div className="room-code">{roomId}</div>
            <button
              className="btn-copy"
              onClick={() => {
                navigator.clipboard.writeText(roomId);
                alert('Код скопирован!');
              }}
            >
              📋 Скопировать
            </button>
          </div>
          <p className="hint">Поделитесь этим кодом с другом, чтобы играть вместе</p>
          <button className="btn btn-secondary" onClick={resetGame}>
            Отмена
          </button>
        </div>
      )}

      {screen === 'game' && gameState && (
        <>
          {gameState.game === '101' && (
            <Game101
              state={gameState}
              playerIndex={playerIndex}
              onAction={sendAction}
              chatMessages={chatMessages}
              onChat={sendChat}
            />
          )}
          {gameState.game === 'durak' && (
            <Durak
              state={gameState}
              playerIndex={playerIndex}
              onAction={sendAction}
              chatMessages={chatMessages}
              onChat={sendChat}
            />
          )}
        </>
      )}

      {screen === 'gameover' && gameResult && (
        <GameOver
          result={gameResult}
          playerIndex={playerIndex}
          onPlayAgain={resetGame}
        />
      )}
    </div>
  );
}
