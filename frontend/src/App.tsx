import { useEffect, useState } from "react";

type Card = {
  suit: "HEARTS" | "DIAMONDS" | "CLUBS" | "SPADES";
  rank: "SIX" | "SEVEN" | "EIGHT" | "NINE" | "TEN"
    | "JACK" | "QUEEN" | "KING" | "ACE";
};

type PlayerHand = {
  playerId: string;
  cards: Card[];
};

type GameState = {
  gameId: string;
  status: "IN_PROGRESS" | "FINISHED";
  trumpSuit: Card["suit"];
  currentAttackerId: string;
  currentDefenderId: string;
  playerHands: PlayerHand[];
  table: unknown[];
  deck: Card[];
  supplyPasses: string[];
};

export default function GameView() {
  const gameId = "005b9972-9688-4816-b035-718040425f2a";

  const [game, setGame] = useState<GameState | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadGame() {
      try {
        const response = await fetch(`/api/games/${gameId}`);

        if (!response.ok) {
          throw new Error(`Backend returned ${response.status}`);
        }

        const data: GameState = await response.json();
        setGame(data);
      } catch (exception) {
        setError(
          exception instanceof Error
            ? exception.message
            : "Could not load the game",
        );
      }
    }

    loadGame();
  }, [gameId]);

  if (error) return <p>Error: {error}</p>;
  if (!game) return <p>Loading game...</p>;

  return (
    <main>
      <h1>Game {game.gameId}</h1>
      <p>Status: {game.status}</p>
      <p>Trump: {game.trumpSuit}</p>
      <p>Attacker: {game.currentAttackerId}</p>
      <p>Defender: {game.currentDefenderId}</p>

      {game.playerHands.map((player) => (
        <section key={player.playerId}>
          <h2>{player.playerId}</h2>
          <ul>
            {player.cards.map((card, index) => (
              <li key={index}>
                {card.rank} of {card.suit}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}