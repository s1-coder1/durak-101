import React, { useState } from 'react';

export default function Lobby({ onCreateRoom, onJoinRoom }) {
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [name, setName] = useState('');
  const [selectedGame, setSelectedGame] = useState('101');
  const [roomCode, setRoomCode] = useState('');

  const handleCreate = () => {
    if (!name.trim()) {
      alert('Введите ваше имя');
      return;
    }
    onCreateRoom(selectedGame, name);
  };

  const handleJoin = () => {
    if (!name.trim()) {
      alert('Введите ваше имя');
      return;
    }
    if (!roomCode.trim()) {
      alert('Введите код комнаты');
      return;
    }
    onJoinRoom(roomCode.toUpperCase(), name);
  };

  if (!mode) {
    return (
      <div className="lobby">
        <div className="lobby-card">
          <h2>Добро пожаловать!</h2>
          <p className="lobby-hint">Выберите действие</p>
          <button className="btn btn-primary btn-large" onClick={() => setMode('create')}>
            🎮 Создать игру
          </button>
          <button className="btn btn-secondary btn-large" onClick={() => setMode('join')}>
            🚪 Присоединиться
          </button>

          <div className="games-info">
            <h3>Доступные игры</h3>
            <div className="game-card-list">
              <div className="game-info-card">
                <h4>🎯 101</h4>
                <p>Узбекская карточная игра. Наберите 101 очко первым!</p>
              </div>
              <div className="game-info-card">
                <h4>🃏 Дурак</h4>
                <p>Классический подкидной дурак. Избавься от карт!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'create') {
    return (
      <div className="lobby">
        <div className="lobby-card">
          <button className="btn-back" onClick={() => setMode(null)}>← Назад</button>
          <h2>Создать комнату</h2>

          <label>Ваше имя</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Например: Ali"
            maxLength={20}
          />

          <label>Выберите игру</label>
          <div className="game-selector">
            <button
              className={`game-option ${selectedGame === '101' ? 'active' : ''}`}
              onClick={() => setSelectedGame('101')}
            >
              <div className="game-option-icon">🎯</div>
              <div className="game-option-title">101</div>
              <div className="game-option-desc">Узбекская игра</div>
            </button>
            <button
              className={`game-option ${selectedGame === 'durak' ? 'active' : ''}`}
              onClick={() => setSelectedGame('durak')}
            >
              <div className="game-option-icon">🃏</div>
              <div className="game-option-title">Дурак</div>
              <div className="game-option-desc">Подкидной</div>
            </button>
          </div>

          <button className="btn btn-primary btn-large" onClick={handleCreate}>
            Создать комнату
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'join') {
    return (
      <div className="lobby">
        <div className="lobby-card">
          <button className="btn-back" onClick={() => setMode(null)}>← Назад</button>
          <h2>Присоединиться к комнате</h2>

          <label>Ваше имя</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Например: Vali"
            maxLength={20}
          />

          <label>Код комнаты</label>
          <input
            type="text"
            value={roomCode}
            onChange={e => setRoomCode(e.target.value.toUpperCase())}
            placeholder="Например: ABC123"
            maxLength={6}
            style={{ textTransform: 'uppercase', letterSpacing: '4px', textAlign: 'center' }}
          />

          <button className="btn btn-primary btn-large" onClick={handleJoin}>
            Войти в игру
          </button>
        </div>
      </div>
    );
  }
}
