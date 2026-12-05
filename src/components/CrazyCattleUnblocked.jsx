import React from 'react';
import { Link } from 'react-router-dom';
import { officialDownloadUrl, unblockedGuide } from '../data/crazyCattleRelease.mjs';

export default function CrazyCattleUnblocked() {
  return (
    <main className="game-page unblocked-page">
      <header className="game-header">
        <h1>{unblockedGuide.heading}</h1>
        <p className="game-description-header">{unblockedGuide.intro}</p>
        <div className="game-actions">
          <a href={officialDownloadUrl} className="btn primary">Download on itch.io</a>
          <Link to="/crazy-cattle-3d-guide" className="btn secondary">Read the strategy guide</Link>
        </div>
      </header>
      <article className="home-strategy-guide">
        {unblockedGuide.sections.map(([heading, paragraph]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{paragraph}</p>
          </section>
        ))}
        <p>For a game you can play directly in your browser, see the <a href="/#game">separate browser games on the homepage</a>.</p>
      </article>
    </main>
  );
}
