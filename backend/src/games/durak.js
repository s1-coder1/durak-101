// Игра "Дурак" - классическая русская карточная игра
// 2 игрока, 36 карт, подкидной дурак

class Durak {
  constructor() {
    this.deck = [];
    this.players = [];
    this.hands = [[], []];
    this.trump = null;
    this.trumpCard = null;
    this.attacker = 0;
    this.defender = 1;
    this.table = [];       // [{attack: card, defense: card|null}, ...]
    this.discardPile = [];
    this.gameOver = false;
    this.winner = null;
    this.loser = null;
    this.message = '';
    this.phase = 'attack'; // 'attack' | 'defend'
  }

  init(players) {
    this.players = players;
    this.createDeck();
    this.shuffle();
    this.setTrump();
    this.deal();
    // Первым ходит игрок с наименьшим козырем
    this.determineFirstAttacker();
    this.message = `Козырь: ${this.trump}. Атакует ${this.players[this.attacker].name}`;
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
          value: this.cardRank(rank),
          id: `${rank}${suit}`
        });
      }
    }
  }

  cardRank(rank) {
    const values = { '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 };
    return values[rank];
  }

  shuffle() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  }

  setTrump() {
    // Последняя карта колоды - козырь
    this.trumpCard = this.deck[0];
    this.trump = this.trumpCard.suit;
  }

  deal() {
    for (let i = 0; i < 6; i++) {
      for (let p = 0; p < 2; p++) {
        if (this.deck.length > 0) {
          this.hands[p].push(this.deck.pop());
        }
      }
    }
  }

  determineFirstAttacker() {
    let minTrump0 = null, minTrump1 = null;
    for (const card of this.hands[0]) {
      if (card.suit === this.trump) {
        if (!minTrump0 || card.value < minTrump0.value) minTrump0 = card;
      }
    }
    for (const card of this.hands[1]) {
      if (card.suit === this.trump) {
        if (!minTrump1 || card.value < minTrump1.value) minTrump1 = card;
      }
    }

    if (minTrump0 && (!minTrump1 || minTrump0.value < minTrump1.value)) {
      this.attacker = 0;
      this.defender = 1;
    } else if (minTrump1) {
      this.attacker = 1;
      this.defender = 0;
    } else {
      this.attacker = 0;
      this.defender = 1;
    }
  }

  handleAction(playerIndex, action, data) {
    if (this.gameOver) return { error: 'Игра окончена' };

    if (action === 'attack') {
      return this.attack(playerIndex, data.cardId);
    }
    if (action === 'defend') {
      return this.defend(playerIndex, data.cardId, data.attackIndex);
    }
    if (action === 'take') {
      return this.take(playerIndex);
    }
    if (action === 'pass') {
      return this.pass(playerIndex);
    }
    return { error: 'Неизвестное действие' };
  }

  attack(playerIndex, cardId) {
    if (playerIndex !== this.attacker) return { error: 'Сейчас не ваш ход атаки' };

    const hand = this.hands[playerIndex];
    const cardIdx = hand.findIndex(c => c.id === cardId);
    if (cardIdx === -1) return { error: 'Карты нет в руке' };

    const card = hand[cardIdx];

    // Проверка - можно ли подкинуть (только ранги, которые уже на столе)
    if (this.table.length > 0) {
      const ranksOnTable = new Set();
      for (const pair of this.table) {
        ranksOnTable.add(pair.attack.rank);
        if (pair.defense) ranksOnTable.add(pair.defense.rank);
      }
      if (!ranksOnTable.has(card.rank)) {
        return { error: 'Можно подкидывать только карты тех же рангов, что уже на столе' };
      }
      // Нельзя подкинуть больше карт, чем у защитника в руке
      if (this.table.length >= this.hands[this.defender].length + this.table.filter(p => !p.defense).length) {
        return { error: 'У защитника недостаточно карт' };
      }
      // Максимум 6 карт в бою
      if (this.table.length >= 6) {
        return { error: 'На столе максимум 6 карт' };
      }
    }

    hand.splice(cardIdx, 1);
    this.table.push({ attack: card, defense: null });
    this.phase = 'defend';
    this.message = `${this.players[playerIndex].name} атакует ${card.rank}${card.suit}`;

    this.checkGameEnd();
    return { success: true };
  }

  defend(playerIndex, cardId, attackIndex) {
    if (playerIndex !== this.defender) return { error: 'Сейчас не ваш ход защиты' };
    if (attackIndex < 0 || attackIndex >= this.table.length) return { error: 'Неверный индекс атаки' };

    const pair = this.table[attackIndex];
    if (pair.defense) return { error: 'Эта карта уже отбита' };

    const hand = this.hands[playerIndex];
    const cardIdx = hand.findIndex(c => c.id === cardId);
    if (cardIdx === -1) return { error: 'Карты нет в руке' };

    const card = hand[cardIdx];
    const attackCard = pair.attack;

    // Проверка возможности побить
    const canBeat = (
      (card.suit === attackCard.suit && card.value > attackCard.value) ||
      (card.suit === this.trump && attackCard.suit !== this.trump)
    );

    if (!canBeat) {
      return { error: 'Эта карта не может побить атакующую' };
    }

    hand.splice(cardIdx, 1);
    pair.defense = card;
    this.message = `${this.players[playerIndex].name} отбился картой ${card.rank}${card.suit}`;

    // Проверка - все ли карты отбиты
    const allDefended = this.table.every(p => p.defense);
    if (allDefended) {
      this.phase = 'attack'; // Атакующий может подкинуть еще
    }

    return { success: true };
  }

  take(playerIndex) {
    if (playerIndex !== this.defender) return { error: 'Только защитник может взять карты' };
    if (this.table.length === 0) return { error: 'На столе нет карт' };

    // Защитник берет все карты со стола
    for (const pair of this.table) {
      this.hands[this.defender].push(pair.attack);
      if (pair.defense) this.hands[this.defender].push(pair.defense);
    }
    this.table = [];
    this.message = `${this.players[this.defender].name} взял карты`;

    // Добор карт до 6
    this.refillHands();

    // Ход остается у атакующего (т.к. защитник взял)
    this.phase = 'attack';
    this.checkGameEnd();
    return { success: true };
  }

  pass(playerIndex) {
    if (playerIndex !== this.attacker) return { error: 'Только атакующий может сказать "бито"' };
    if (this.table.length === 0) return { error: 'На столе нет карт' };
    const allDefended = this.table.every(p => p.defense);
    if (!allDefended) return { error: 'Не все карты отбиты' };

    // Все карты в отбой
    for (const pair of this.table) {
      this.discardPile.push(pair.attack, pair.defense);
    }
    this.table = [];
    this.message = `Бито! Ходит ${this.players[this.defender].name}`;

    // Добор карт
    this.refillHands();

    // Смена ролей - защитник становится атакующим
    [this.attacker, this.defender] = [this.defender, this.attacker];
    this.phase = 'attack';
    this.checkGameEnd();
    return { success: true };
  }

  refillHands() {
    // Сначала добирает атакующий, потом защитник
    const order = [this.attacker, this.defender];
    for (const p of order) {
      while (this.hands[p].length < 6 && this.deck.length > 0) {
        this.hands[p].push(this.deck.pop());
      }
    }
  }

  checkGameEnd() {
    if (this.deck.length === 0) {
      if (this.hands[0].length === 0 && this.hands[1].length === 0) {
        // Ничья
        this.gameOver = true;
        this.winner = null;
        this.message = 'Ничья!';
        return { gameOver: true, winner: null, reason: 'Ничья' };
      }
      if (this.hands[0].length === 0) {
        this.gameOver = true;
        this.winner = 0;
        this.loser = 1;
        this.message = `${this.players[1].name} - Дурак! 🤪`;
        return { gameOver: true, winner: 0, reason: `${this.players[1].name} Дурак` };
      }
      if (this.hands[1].length === 0) {
        this.gameOver = true;
        this.winner = 1;
        this.loser = 0;
        this.message = `${this.players[0].name} - Дурак! 🤪`;
        return { gameOver: true, winner: 1, reason: `${this.players[0].name} Дурак` };
      }
    }
  }

  getState() {
    return {
      game: 'durak',
      attacker: this.attacker,
      defender: this.defender,
      phase: this.phase,
      trump: this.trump,
      trumpCard: this.trumpCard,
      deckSize: this.deck.length,
      table: this.table,
      discardSize: this.discardPile.length,
      message: this.message,
      gameOver: this.gameOver,
      winner: this.winner,
      loser: this.loser,
      players: this.players.map(p => ({ name: p.name }))
    };
  }

  getStateForPlayer(playerIndex) {
    return {
      ...this.getState(),
      myHand: this.hands[playerIndex],
      opponentHandSize: this.hands[1 - playerIndex].length,
      myIndex: playerIndex,
      myRole: playerIndex === this.attacker ? 'attacker' : 'defender'
    };
  }
}

module.exports = Durak;
