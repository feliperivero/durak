import { useState } from "react";

type Card = {
  suit: "HEARTS" | "DIAMONDS" | "CLUBS" | "SPADES";
  rank: "SIX" | "SEVEN" | "EIGHT" | "NINE" | "TEN"
    | "JACK" | "QUEEN" | "KING" | "ACE";
};

type PlayerHand = {
  playerId: string;
  cards: Card[];
};

type AttackStack = {
  attackCard: Card;
  defenseCard?: Card;
}

type GameState = {
  gameId: string;
  status: "IN_PROGRESS" | "FINISHED";
  trumpSuit: Card["suit"];
  currentAttackerId: string;
  currentDefenderId: string;
  playerHands: PlayerHand[];
  table: AttackStack[];
  deck: Card[];
  supplyPasses: string[];
};

export default function GameView() {
  const [gameId, setGameId] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [players, setPlayers] = useState<string[]>([]);
  const [game, setGame] = useState<GameState | null>(null);
  const [error, setError] = useState("");

  function addPlayer() {
    const name = playerName.trim();

    if (!name) {
      setError("Enter a player name");
      return;
    }

    if (players.includes(name)) {
      setError("Player names must be unique");
      return;
    }

    if (players.length >= 6) {
      setError("A game can have at most 6 players");
      return;
    }

    setPlayers((currentPlayers) => [...currentPlayers, name]);
    setPlayerName("");
    setError("");
  }

  async function loadGame() {
    const id = gameId.trim();

    if (!id) {
      setError("Enter a game ID");
      return;
    }

    try {
      setError("");
      const response = await fetch(`/api/games/${encodeURIComponent(id)}`);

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

  async function createGame() {
    try {
        setError("");
        setGame(null);

        const response = await fetch("/api/games", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            playerIds: players,
          }),
        });

        if (!response.ok) {
          throw new Error(`Backend returned ${response.status}`);
        }

        const data: { gameId: string } = await response.json();

        const gameResponse = await fetch(`/api/games/${data.gameId}`);

        if (!gameResponse.ok) {
          throw new Error(`Could not load game ${data.gameId}`);
        }

        setGame(await gameResponse.json());
      } catch (exception) {
        setError(
          exception instanceof Error
            ? exception.message
            : "Could not create the game",
        );
      }
    }

  if (!game) return (
    <main>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          addPlayer();
        }}
      >
        <input
          type="text"
          value={playerName}
          placeholder="Player Name"
          onChange={(event) => {
            setPlayerName(event.target.value);
            setError("");
          }}
        />
        <button type="submit">Add player</button>
      </form>

      <ul>
        {players.map((player) => (
          <li key={player}>{player}</li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => void createGame()}
        disabled={players.length < 2}
      >
        Create game
      </button>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void loadGame();
        }}
      >
        <input
          type="text"
          value={gameId}
          placeholder="Game ID"
          onChange={(event) => {
            setGameId(event.target.value);
            setError("");
          }}
        />
        <button type="submit">Load game</button>
      </form>
      {error && <p>Error: {error}</p>}
    </main>
  );

  return (
    <main>
      <h1>Game {game.gameId}</h1>
      <p>Status: {game.status}</p>
      <p>Trump: {game.trumpSuit}</p>
      <p>Attacker: {game.currentAttackerId}</p>
      <p>Defender: {game.currentDefenderId}</p>
      <h3>Deck: </h3>
      <ul>
        {game.deck.map((deck, index) => (
          <li key={index}>
            {deck.rank} of {deck.suit}
          </li>
        ))}
      </ul>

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