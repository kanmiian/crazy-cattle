import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { browserGames, embedPermissions } from '../data/browserGames.mjs';

function GameFrame({ game }) {
  return (
    <div className="browser-game-frame">
      <iframe
        src={game.embedUrl}
        title={`${game.name} on PlayKovo`}
        loading="lazy"
        allow={embedPermissions}
        allowFullScreen
      />
    </div>
  );
}

function GameCredit({ game }) {
  return <p>Developed by {game.developer}. Hosted by <a href={game.source}>PlayKovo</a>.</p>;
}

export function BrowserArcade() {
  const [activeGame, setActiveGame] = useState(null);

  return (
    <section id="game" className="browser-games" aria-labelledby="browser-games-heading">
      <h2 id="browser-games-heading">Play free physics games online</h2>
      <p>Pick a game to play here in your browser. These games are provided by PlayKovo.</p>
      <div className="button-group">
        {browserGames.map(game => (
          <button key={game.slug} type="button" className="btn secondary"
            aria-pressed={activeGame === game} onClick={() => setActiveGame(game)}>
            Play {game.name}
          </button>
        ))}
      </div>
      {activeGame && (
        <>
          <GameFrame key={activeGame.slug} game={activeGame} />
          <GameCredit game={activeGame} />
        </>
      )}
      <ul className="browser-game-links" aria-label="Controls and guides">
        {browserGames.map(game => <li key={game.slug}><Link to={game.path}>{game.name} guide</Link></li>)}
      </ul>
    </section>
  );
}

export function BrowserGamePage({ game }) {
  const [playing, setPlaying] = useState(false);

  return (
    <main className="browser-games">
      <p><a href="/#game">More browser games</a></p>
      <h1>{game.name}</h1>
      <p>{game.description}</p>
      {playing ? <GameFrame game={game} /> : (
        <button type="button" className="btn" onClick={() => setPlaying(true)}>Play {game.name}</button>
      )}
      <GameCredit game={game} />
      <article className="browser-game-guide">
        {game.sections.map(([heading, paragraph]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{paragraph}</p>
          </section>
        ))}
        <p><Link to="/crazy-cattle-3d-guide">Read the Crazy Cattle 3D strategy guide</Link></p>
      </article>
    </main>
  );
}
