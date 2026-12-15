import React from 'react';
import { Link } from 'react-router-dom';
import { GameFrame, GameCredit } from './BrowserGames.jsx';
import { officialDownloadUrl, unblockedBrowserGame, unblockedGuide } from '../data/crazyCattleRelease.mjs';

export default function CrazyCattleUnblocked() {
  return (
    <main className="game-page unblocked-page">
      <header className="game-header">
        <h1>{unblockedGuide.heading}</h1>
        <p className="game-description-header">{unblockedGuide.intro}</p>
      </header>
      <section className="browser-games" aria-label="Play the Sumo.io browser alternative">
        <GameFrame game={unblockedBrowserGame} />
        <GameCredit game={unblockedBrowserGame} />
        <p><a href="#official-download">Get the original desktop game</a></p>
      </section>
      <article className="home-strategy-guide">
        <h2>How to play Sumo.io</h2>
        <ol><li>Open the player and start a round.</li><li>Move toward the center of the ring.</li><li>Dash into rivals to push them out.</li><li>Stay on the shrinking platform.</li></ol>
        {unblockedGuide.sections.map(([heading, paragraph]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{paragraph}</p>
          </section>
        ))}
        <section id="official-download">
          <h2>Prefer the downloadable version?</h2>
          <p>The original is a pay-what-you-want desktop download for Windows, macOS and Linux. <a href={officialDownloadUrl}>Download it from the creator on itch.io</a>.</p>
        </section>
        <p><Link to="/#game">Browse the homepage game list</Link> · <Link to="/crazy-cattle-3d-guide">Read the desktop strategy guide</Link></p>
        <h2>Frequently asked questions</h2>
        {unblockedGuide.faq.map(({q, a}) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </article>
    </main>
  );
}
