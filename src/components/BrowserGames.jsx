import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { browserGames, embedPermissions } from '../data/browserGames.mjs';

export function GameFrame({ game }) {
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

export function GameCredit({ game }) {
  return (
    <p>
      Developed by {game.developer}. Embedded in-page via{' '}
      <a href={game.source} target="_blank" rel="noopener noreferrer">PlayKovo</a>.
    </p>
  );
}

export function BrowserArcade() {
  const [activeGame, setActiveGame] = useState(browserGames[0]);

  return (
    <section id="game" className="browser-games" aria-labelledby="browser-games-heading">
      <h2 id="browser-games-heading">Play free physics games online</h2>
      <p>Play any of these five credited HTML5 physics games right here in your browser, provided by PlayKovo.</p>
      <div className="button-group">
        {browserGames.map(game => (
          <button
            key={game.slug}
            type="button"
            className={activeGame.slug === game.slug ? 'btn' : 'btn secondary'}
            aria-pressed={activeGame.slug === game.slug}
            onClick={() => setActiveGame(game)}
          >
            Play {game.name}
          </button>
        ))}
      </div>
      <GameFrame key={activeGame.slug} game={activeGame} />
      <GameCredit game={activeGame} />
      <ul className="browser-game-links" aria-label="Controls and guides">
        {browserGames.map(game => (
          <li key={game.slug}>
            <Link to={game.path}>{game.name} guide &amp; full page</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BrowserGamePage({ game }) {
  const otherGames = browserGames.filter(item => item.slug !== game.slug);

  return (
    <main className="browser-games">
      <p><a href="/#game">← Back to all browser physics games</a></p>
      <h1>{game.name}</h1>
      <p>{game.description}</p>
      <GameFrame game={game} />
      <GameCredit game={game} />
      <article className="browser-game-guide">
        {game.sections.map(([heading, paragraphs]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {(Array.isArray(paragraphs) ? paragraphs : [paragraphs]).map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </section>
        ))}
        {game.faq && game.faq.length > 0 && (
          <section>
            <h2>{game.name} Frequently Asked Questions</h2>
            {game.faq.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </section>
        )}
        <section>
          <h2>More Free Browser Physics Games &amp; Crazy Cattle 3D Guides</h2>
          <ul className="browser-game-links">
            {otherGames.map(other => (
              <li key={other.slug}>
                <Link to={other.path}>Play {other.name} online</Link>
              </li>
            ))}
            <li><Link to="/crazy-cattle-3d-guide">Crazy Cattle 3D Strategy &amp; Maps Guide</Link></li>
            <li><Link to="/crazy-cattle-3d-how-to-play">How to Play Crazy Cattle 3D</Link></li>
            <li><Link to="/crazy-cattle-3d-download">Download Official Crazy Cattle 3D on itch.io</Link></li>
          </ul>
        </section>
      </article>
    </main>
  );
}
