// Игра 101 - узбекская карточная игра (упрощенная версия)
// 2 игрока, 36 карт, цель - набрать ровно 101 очко или довести соперника до перебора

class Game101 {
  constructor() {
    this.deck = [];
    this.players = [];
    this.hands = [[], []];
    this.scores = [0, 0];
    this.currentPlayer = 0;
    this.table = [];        // Карты на столе в текущем ходе
    this.discardPile = [];
    this.gameOver = false;
    this.winner = null;
    this.message = '';
    this.history = [];
  }

  init(players) {
    this.players = players;
    this.createDeck();
    this.shuffle();
    this.deal();
    this.message = `Игра началась! Ход игрока ${players[0].name}`;
  }

  createDeck() {
    const suits = ['♠', '♥', '♦', '♣'];
    const ranks = ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    this.deck = [];
    for (const suit of suits) {
      for (const rank of ranks) {
        this.deck.push({
          suit,
          rank,
          value: this.cardValue(rank),
          id: `${rank}${suit}`
        });
      }
    }
  }

  cardValue(rank) {
    const values = {
      '6': 6,   // Особая карта: -100 очков противнику
      '7': 0,   // Пропуск хода
      '8': 25,  // +25 очков
      '9': 9,
      '10': 10,
      'J': 2,
      'Q': 3,
      'K': 4,
      'A': 11
    };
    return values[rank] ?? 0;
  }

  shuffle() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  }

  deal() {
    // Каждому игроку по 4 карты
    for (let i = 0; i < 4; i++) {
      for (let p = 0; p < 2; p++) {
        this.hands[p].push(this.deck.pop());
      }
    }
  }

  handleAction(playerIndex, action, data) {
    if (this.gameOver) return { error: 'Игра окончена' };
    if (playerIndex !== this.currentPlayer) return { error: 'Не ваш ход' };

    if (action === 'play_card') {
      return this.playCard(playerIndex, data.cardId);
    }
    if (action === 'draw_card') {
      return this.drawCard(playerIndex);
    }
    return { error: 'Неизвестное действие' };
  }

  playCard(playerIndex, cardId) {
    const hand = this.hands[playerIndex];
    const cardIdx = hand.findIndex(c => c.id === cardId);
    if (cardIdx === -1) return { error: 'Карты нет в руке' };

    const card = hand.splice(cardIdx, 1)[0];
    this.table.push({ ...card, playedBy: playerIndex });

    const opponent = 1 - playerIndex;
    let skipTurn = false;

    // Применение эффектов карты
    if (card.rank === '6') {
      // 6 - снимает 100 очков с противника (минимум 0)
      this.scores[opponent] = Math.max(0, this.scores[opponent] - 100);
      this.message = `${this.players[playerIndex].name} сыграл 6 - минус 100 очков сопернику!`;
    } else if (card.rank === '7') {
      // 7 - пропуск хода соперника
      skipTurn = true;
      this.message = `${this.players[playerIndex].name} сыграл 7 - соперник пропускает ход!`;
    } else if (card.rank === '8') {
      // 8 - плюс 25 очков
      this.scores[playerIndex] += 25;
      this.message = `${this.players[playerIndex].name} сыграл 8 - плюс 25 очков!`;
    } else {
      this.scores[playerIndex] += card.value;
      this.message = `${this.players[playerIndex].name} сыграл ${card.rank}${card.suit} (+${card.value})`;
    }

    this.history.push({
      player: playerIndex,
      card,
      scoreAfter: [...this.scores]
    });

    // Проверка победы
    if (this.scores[playerIndex] === 101) {
      this.gameOver = true;
      this.winner = playerIndex;
      this.message = `🎉 ${this.players[playerIndex].name} набрал ровно 101 и победил!`;
      return { gameOver: true, winner: playerIndex, reason: 'Набрано 101 очко' };
    }

    // Перебор
    if (this.scores[playerIndex] > 101) {
      this.gameOver = true;
      this.winner = opponent;
      this.message = `💥 ${this.players[playerIndex].name} перебрал (${this.scores[playerIndex]})! Побеждает ${this.players[opponent].name}`;
      return { gameOver: true, winner: opponent, reason: 'Перебор соперника' };
    }

    // Взятие карты если есть в колоде и рука меньше 4
    if (this.deck.length > 0 && hand.length < 4) {
      hand.push(this.deck.pop());
    }

    // Проверка - если колода пуста и рука пуста
    if (this.deck.length === 0 && hand.length === 0) {
      // Определяем победителя по очкам ближе к 101
      const diff0 = Math.abs(101 - this.scores[0]);
      const diff1 = Math.abs(101 - this.scores[1]);
      this.gameOver = true;
      if (diff0 < diff1) this.winner = 0;
      else if (diff1 < diff0) this.winner = 1;
      else this.winner = null;
      return {
        gameOver: true,
        winner: this.winner,
        reason: 'Карты закончились - по ближайшему к 101'
      };
    }

    // Смена хода
    if (!skipTurn) {
      this.currentPlayer = opponent;
    }

    return { success: true };
  }

  drawCard(playerIndex) {
    if (this.deck.length === 0) return { error: 'Колода пуста' };
    const hand = this.hands[playerIndex];
    if (hand.length >= 4) return { error: 'Рука полная' };
    hand.push(this.deck.pop());
    return { success: true };
  }

  getState() {
    return {
      game: '101',
      currentPlayer: this.currentPlayer,
      scores: this.scores,
      deckSize: this.deck.length,
      table: this.table.slice(-4),
      message: this.message,
      gameOver: this.gameOver,
      winner: this.winner,
      players: this.players.map(p => ({ name: p.name })),
      history: this.history.slice(-5)
    };
  }

  getStateForPlayer(playerIndex) {
    return {
      ...this.getState(),
      myHand: this.hands[playerIndex],
      opponentHandSize: this.hands[1 - playerIndex].length,
      myIndex: playerIndex
    };
  }
}

module.exports = Game101;
