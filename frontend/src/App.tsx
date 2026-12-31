import { useEffect, useState } from "react";
import Game, { type Card, type GameState } from "./pages/Game";
import "./App.css"

export default function GameView() {
  const [gameId, setGameId] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [players, setPlayers] = useState<string[]>([]);
  const [game, setGame] = useState<GameState | null>(null);
  const [error, setError] = useState("");
  const loadedGameId = game?.gameId;

  useEffect(() => {
    if (!loadedGameId) return;

    const refreshGame = async () => {
      try {
        const response = await fetch(
          `/api/games/${encodeURIComponent(loadedGameId)}`,
        );

        if (!response.ok) {
          throw new Error(`Backend returned ${response.status}`);
        }

        setGame(await response.json());
      } catch (exception) {
        setError(
          exception instanceof Error
            ? exception.message
            : "Could not refresh the game",
        );
      }
    };

    const intervalId = window.setInterval(() => {
      void refreshGame();
    }, 2000);

    return () => window.clearInterval(intervalId);
  }, [loadedGameId]);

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

  async function playCard(card: Card) {
    if (!game) return;

    const effectivePhase =
      game.status === "FINISHED"
        ? null
        : game.phase ??
          (game.table.some((stack) => stack.defenseCard == null)
            ? "DEFENDING"
            : "ATTACKING");

    if (!effectivePhase) return;

    try {
      setError("");
      const endpoint =
        effectivePhase === "ATTACKING"
          ? `/api/games/${encodeURIComponent(game.gameId)}/attacks`
          : `/api/games/${encodeURIComponent(game.gameId)}/defenses`;
      const playerId =
        effectivePhase === "ATTACKING"
          ? game.currentAttackerId
          : game.currentDefenderId;
      const uncoveredStack = game.table.find(
        (stack) => stack.defenseCard == null,
      );

      const body =
        effectivePhase === "ATTACKING"
          ? { playerId, card }
          : {
              playerId,
              attackCard: uncoveredStack?.attackCard,
              defenseCard: card,
            };

      if (effectivePhase === "DEFENDING" && !uncoveredStack) {
        setError("There is no attack card to defend");
        return;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(`Action failed with status ${response.status}`);
      }

      setGame(await response.json());
    } catch (exception) {
      setError(
        exception instanceof Error
          ? exception.message
          : "Could not play the card",
      );
    }
  }
  async function passTurn() {
    if (!game) return;

    const effectivePhase =
      game.status === "FINISHED"
        ? null
        : game.phase ??
          (game.table.some((stack) => stack.defenseCard == null)
            ? "DEFENDING"
            : "ATTACKING");

    if (!effectivePhase) return;

    const playerId =
      effectivePhase === "DEFENDING"
        ? game.currentDefenderId
        : game.currentAttackerId;

    try {
      setError("");
      const response = await fetch(
        `/api/games/${encodeURIComponent(game.gameId)}/passes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ playerId }),
        },
      );

      if (!response.ok) {
        throw new Error(`Pass failed with status ${response.status}`);
      }

      setGame(await response.json());
    } catch (exception) {
      setError(
        exception instanceof Error
          ? exception.message
          : "Could not pass",
      );
    }
  }

  if (!game) return (
    <main>
      <div className="landing-page-title">
        <img src="suit-club.png" alt="club" />
        <img src="suit-diamond.png" alt="diamond" />
        <h1>Durak</h1>
        <img src="suit-heart.png" alt="club" />
        <img src="suit-spade.png" alt="diamond" />
      </div>
      <div className="landing-page">
        <div className="landing-container">
          <h3>Create new game</h3>
          <form
            className="landing-form"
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
            <button type="submit" className="btn">Add player</button>
          </form>

          <ul className="list">
            {players.map((player) => (
              <li key={player}>{player}</li>
            ))}
          </ul>
          <button
            type="button"
            className="btn"
            onClick={() => void createGame()}
            disabled={players.length < 2}
          >
            Create game
          </button>
        </div>
        <div className="landing-container">
          <h3>Load existing game</h3>
          <form
            className="landing-form"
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
            <button type="submit" className="btn">Load game</button>
          </form>
        </div>
      </div>
      {error && <p className="game-error">Error: {error}</p>}
    </main>
  );

  return (
    <>
      <Game
        game={game}
        onCardClick={(card) => void playCard(card)}
        onPass={() => void passTurn()}
      />
      {error && <p className="game-error">Error: {error}</p>}
    </>
  );
}