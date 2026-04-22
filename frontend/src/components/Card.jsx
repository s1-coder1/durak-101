import React from 'react';

export default function Card({ card, onClick, disabled, selected, faceDown, small }) {
  if (faceDown) {
    return (
      <div className={`card card-back ${small ? 'card-small' : ''}`}>
        <div className="card-back-pattern">🎴</div>
      </div>
    );
  }

  const isRed = card.suit === '♥' || card.suit === '♦';
  const className = `card ${isRed ? 'card-red' : 'card-black'} ${selected ? 'card-selected' : ''} ${disabled ? 'card-disabled' : ''} ${small ? 'card-small' : ''}`;

  return (
    <div
      className={className}
      onClick={disabled ? undefined : onClick}
    >
      <div className="card-corner top-left">
        <div className="card-rank">{card.rank}</div>
        <div className="card-suit">{card.suit}</div>
      </div>
      <div className="card-center">{card.suit}</div>
      <div className="card-corner bottom-right">
        <div className="card-rank">{card.rank}</div>
        <div className="card-suit">{card.suit}</div>
      </div>
    </div>
  );
}
