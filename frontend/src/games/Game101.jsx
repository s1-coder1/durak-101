import React, { useState } from 'react';
import Card from '../components/Card';
import Chat from '../components/Chat';

export default function Game101({ state, playerIndex, onAction, chatMessages, onChat }) {
  const [selectedCard, setSelectedCard] = useState(null);

  const isMyTurn = state.currentPlayer === playerIndex;
  const myScore = state.scores[playerIndex];
  const opponentScore = state.scores[1 - playerIndex];
  const myName = state.players[playerIndex].name;
  const opponentName = state.players[1 - playerIndex].name;

  const playCard = (cardId) => {
    if (!isMyTurn) return;
    onAction('play_card', { cardId });
    setSelectedCard(null);
  };

  return (
    <div className="game-table game-101">
      <Chat messages={chatMessages} onSend={onChat} />

      {/* Верхняя панель - противник */}
      <div className={`player-panel opponent ${!isMyTurn ? 'active-turn' : ''}`}>
        <div className="player-info">
          <div className="player-name">{opponentName}</div>
          <div className="player-score">Очки: <strong>{opponentScore}</strong></div>
        </div>
        <div className="hand hand-opponent">
          {Array.from({ length: state.opponentHandSize }).map((_, i) => (
            <Card key={i} faceDown small />
          ))}
        </div>
      </div>

      {/* Центр стола */}
      <div className="table-center">
        <div className="game-info">
          <div className="deck-info">
            <div className="deck-pile">
              {state.deckSize > 0 && <Card faceDown />}
              <div className="deck-count">{state.deckSize}</div>
            </div>
            <span>Колода</span>
          </div>
          <div className="turn-indicator">
            {isMyTurn ? (
              <div className="turn-mine">🎯 Ваш ход!</div>
            ) : (
              <div className="turn-opponent">⏳ Ход соперника</div>
            )}
          </div>
          <div className="target-info">
            <div className="target-score">🎯 101</div>
          </div>
        </div>

        <div className="played-cards">
          {state.table.length === 0 ? (
            <div className="table-empty">Стол пуст</div>
          ) : (
            state.table.map((card, i) => (
              <div
                key={card.id + i}
                className={`played-card ${card.playedBy === playerIndex ? 'played-mine' : 'played-opp'}`}
              >
                <Card card={card} small />
              </div>
            ))
          )}
        </div>

        <div className="game-message">{state.message}</div>
      </div>

      {/* Нижняя панель - я */}
      <div className={`player-panel me ${isMyTurn ? 'active-turn' : ''}`}>
        <div className="player-info">
          <div className="player-name">{myName} (Вы)</div>
          <div className="player-score">Очки: <strong>{myScore}</strong></div>
        </div>
        <div className="hand hand-me">
          {state.myHand.map(card => (
            <Card
              key={card.id}
              card={card}
              onClick={() => playCard(card.id)}
              disabled={!isMyTurn}
              selected={selectedCard === card.id}
            />
          ))}
        </div>
      </div>

      {/* Подсказка правил */}
      <div className="rules-hint">
        <details>
          <summary>📖 Правила 101</summary>
          <ul>
            <li><strong>6</strong> — минус 100 очков сопернику</li>
            <li><strong>7</strong> — соперник пропускает ход</li>
            <li><strong>8</strong> — плюс 25 очков</li>
            <li><strong>A</strong> = 11, <strong>K</strong> = 4, <strong>Q</strong> = 3, <strong>J</strong> = 2, <strong>10</strong> = 10</li>
            <li>Цель: набрать ровно <strong>101</strong>. Перебор = проигрыш.</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
