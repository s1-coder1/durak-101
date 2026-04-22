import React, { useState } from 'react';
import Card from '../components/Card';
import Chat from '../components/Chat';

export default function Durak({ state, playerIndex, onAction, chatMessages, onChat }) {
  const [selectedAttackIdx, setSelectedAttackIdx] = useState(null);

  const isAttacker = state.attacker === playerIndex;
  const isDefender = state.defender === playerIndex;
  const myName = state.players[playerIndex].name;
  const opponentName = state.players[1 - playerIndex].name;

  const needDefend = isDefender && state.table.some(p => !p.defense);
  const allDefended = state.table.length > 0 && state.table.every(p => p.defense);

  const handleCardClick = (card) => {
    if (isAttacker) {
      onAction('attack', { cardId: card.id });
      setSelectedAttackIdx(null);
    } else if (isDefender) {
      // Должен выбрать какую атаку отбить
      if (selectedAttackIdx === null) {
        // Автоматически выбираем первую неотбитую
        const firstUndefended = state.table.findIndex(p => !p.defense);
        if (firstUndefended === -1) return;
        onAction('defend', { cardId: card.id, attackIndex: firstUndefended });
      } else {
        onAction('defend', { cardId: card.id, attackIndex: selectedAttackIdx });
        setSelectedAttackIdx(null);
      }
    }
  };

  const takeCards = () => {
    onAction('take', {});
  };

  const passTurn = () => {
    onAction('pass', {});
  };

  return (
    <div className="game-table game-durak">
      <Chat messages={chatMessages} onSend={onChat} />

      {/* Верхняя панель - противник */}
      <div className={`player-panel opponent ${state.attacker === 1 - playerIndex ? 'active-turn' : ''}`}>
        <div className="player-info">
          <div className="player-name">{opponentName}</div>
          <div className="player-role">
            {state.attacker === 1 - playerIndex ? '⚔️ Атакует' : '🛡️ Защищается'}
          </div>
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
              {state.trumpCard && state.deckSize > 0 && (
                <div className="trump-card">
                  <Card card={state.trumpCard} small />
                </div>
              )}
              <div className="deck-count">{state.deckSize}</div>
            </div>
            <span>Козырь: <strong className={state.trump === '♥' || state.trump === '♦' ? 'red' : 'black'}>{state.trump}</strong></span>
          </div>
          <div className="turn-indicator">
            {isAttacker ? (
              <div className="turn-mine">⚔️ Вы атакуете</div>
            ) : (
              <div className="turn-opponent">🛡️ Вы защищаетесь</div>
            )}
          </div>
          <div className="discard-info">
            <span>Бито: {state.discardSize}</span>
          </div>
        </div>

        <div className="battle-area">
          {state.table.length === 0 ? (
            <div className="table-empty">
              {isAttacker ? 'Выберите карту для атаки' : 'Ожидание атаки...'}
            </div>
          ) : (
            state.table.map((pair, i) => (
              <div
                key={i}
                className={`battle-pair ${selectedAttackIdx === i ? 'selected' : ''}`}
                onClick={() => {
                  if (isDefender && !pair.defense) setSelectedAttackIdx(i);
                }}
              >
                <div className="battle-attack">
                  <Card card={pair.attack} />
                </div>
                {pair.defense && (
                  <div className="battle-defense">
                    <Card card={pair.defense} />
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="game-message">{state.message}</div>

        {/* Кнопки действий */}
        <div className="action-buttons">
          {isDefender && needDefend && (
            <button className="btn btn-warning" onClick={takeCards}>
              📥 Взять карты
            </button>
          )}
          {isAttacker && allDefended && (
            <button className="btn btn-success" onClick={passTurn}>
              ✅ Бито
            </button>
          )}
        </div>
      </div>

      {/* Нижняя панель - я */}
      <div className={`player-panel me ${state.attacker === playerIndex ? 'active-turn' : ''}`}>
        <div className="player-info">
          <div className="player-name">{myName} (Вы)</div>
          <div className="player-role">
            {isAttacker ? '⚔️ Атакуете' : '🛡️ Защищаетесь'}
          </div>
        </div>
        <div className="hand hand-me">
          {state.myHand.map(card => (
            <Card
              key={card.id}
              card={card}
              onClick={() => handleCardClick(card)}
              disabled={state.gameOver}
            />
          ))}
        </div>
      </div>

      <div className="rules-hint">
        <details>
          <summary>📖 Правила Дурака</summary>
          <ul>
            <li>Атакующий играет карту, защитник должен <strong>побить</strong> её старшей той же масти или козырем</li>
            <li>Козырь бьёт любую некозырную карту</li>
            <li>Можно подкидывать карты тех же рангов, что уже на столе</li>
            <li>Защитник может <strong>Взять</strong> все карты — тогда ход остаётся у атакующего</li>
            <li>Когда все отбиты, атакующий говорит <strong>"Бито"</strong></li>
            <li>Проигрывает тот, у кого остались карты, когда колода пуста</li>
          </ul>
        </details>
      </div>
    </div>
  );
}
