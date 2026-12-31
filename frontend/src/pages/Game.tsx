import "./Game.css"

export type Card = {
  suit: "HEARTS" | "DIAMONDS" | "CLUBS" | "SPADES";
  rank: "SIX" | "SEVEN" | "EIGHT" | "NINE" | "TEN"
    | "JACK" | "QUEEN" | "KING" | "ACE";
};

export type PlayerHand = {
  playerId: string;
  cards: Card[];
};

export type AttackStack = {
  attackCard: Card;
  defenseCard?: Card | null;
};

export type GameState = {
  gameId: string;
  status: "IN_PROGRESS" | "FINISHED";
  phase?: "ATTACKING" | "DEFENDING";
  trumpSuit: Card["suit"];
  currentAttackerId: string;
  currentDefenderId: string;
  playerHands: PlayerHand[];
  table: AttackStack[];
  deck: Card[];
  supplyPasses: string[];
};

type GameProps = {
  game: GameState;
  onCardClick: (card: Card) => void;
  onPass: () => void;
};

const rankFileNames: Record<Card["rank"], string> = {
  SIX: "6",
  SEVEN: "7",
  EIGHT: "8",
  NINE: "9",
  TEN: "10",
  JACK: "jack",
  QUEEN: "queen",
  KING: "king",
  ACE: "1",
};

const suitFileNames: Record<Card["suit"], string> = {
  HEARTS: "heart",
  DIAMONDS: "diamond",
  CLUBS: "club",
  SPADES: "spade",
};

const cardImages = import.meta.glob<string>(
  "../assets/cards/*.png",
  { eager: true, query: "?url", import: "default" },
);

function getCardImage(card: Card) {
  const suit = suitFileNames[card.suit];
  const rank = rankFileNames[card.rank];
  return cardImages[`../assets/cards/${suit}_${rank}.png`];
}

export default function Game({ game, onCardClick, onPass }: GameProps) {
  const hasUncoveredAttack = game.table.some(
    (stack) => stack.defenseCard == null,
  );
  const inferredPhase = hasUncoveredAttack ? "DEFENDING" : "ATTACKING";
  const effectivePhase =
    game.status === "FINISHED"
      ? null
      : game.phase ?? inferredPhase;
  const currentPlayerId =
    effectivePhase === "ATTACKING"
      ? game.currentAttackerId
      : effectivePhase === "DEFENDING"
        ? game.currentDefenderId
        : null;

  const currentPlayer = game.playerHands.find(
    (player) => player.playerId === currentPlayerId,
  );

  return (
    <main>
        <h1>Game {game.gameId}</h1>
        <ul className="list">
          <li>Status: {game.status}</li>
          <li>Trump: {game.trumpSuit}</li>
          <li>Attacker: {game.currentAttackerId}</li>
          <li>Defender: {game.currentDefenderId}</li>
        </ul>

          {game.table.length > 0 && (
            <section className="bout">
              <h2>Bout</h2>
              <ul className="bout-cards">
                {game.table.map((stack, index) => (
                  <li className="bout-card-pair" key={index}>
                    <img
                      className="card attack-card"
                      src={getCardImage(stack.attackCard)}
                      alt={`${stack.attackCard.rank} of ${stack.attackCard.suit}`}
                    />
                    {stack.defenseCard && (
                      <img
                        className="card defense-card"
                        src={getCardImage(stack.defenseCard)}
                        alt={`${stack.defenseCard.rank} of ${stack.defenseCard.suit}`}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

        {currentPlayer ? (
        <section className="current-player-section">
            <h2>{currentPlayer.playerId}'s cards</h2>
            <ul className="current-player-cards">
            {currentPlayer.cards.map((card, index) => (
                <li key={index}>
                <button
                    type="button"
                    className="card-button"
                    onClick={() => onCardClick(card)}
                    aria-label={`Play ${card.rank} of ${card.suit}`}
                >
                    <img
                        className="card"
                        src={getCardImage(card)}
                        alt={`${card.rank} of ${card.suit}`}
                    />
                </button>
                </li>
            ))}
            </ul>
            <button
              className="btn"
              onClick={() => onPass()}
            >
              Pass
            </button>
        </section>
        ) : (
            <p>Current player's hand is not available.</p>
        )}
    </main>
  );
}