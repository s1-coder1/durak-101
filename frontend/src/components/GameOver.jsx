import React from 'react';

export default function GameOver({ result, playerIndex, onPlayAgain }) {
  const isWinner = result.winner === playerIndex;
  const isDraw = result.winner === null;

  return (
    <div className="gameover">
      <div className={`gameover-card ${isWinner ? 'winner' : isDraw ? 'draw' : 'loser'}`}>
        <div className="gameover-emoji">
          {isDraw ? '🤝' : isWinner ? '🏆' : '😔'}
        </div>
        <h1>
          {isDraw ? 'Ничья!' : isWinner ? 'Вы победили!' : 'Вы проиграли'}
        </h1>
        {!isDraw && (
          <p className="gameover-winner">
            Победитель: <strong>{result.winnerName}</strong>
          </p>
        )}
        <p className="gameover-reason">{result.reason}</p>

        <button className="btn btn-primary btn-large" onClick={onPlayAgain}>
          🔄 Играть снова
        </button>
      </div>
    </div>
  );
}
