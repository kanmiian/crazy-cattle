import React from 'react';
import { Link } from 'react-router-dom';
import { cluesBySam } from '../data/cluesBySam.mjs';

export default function CluesBySam() {
  return (
    <article className="home-strategy-guide">
      <h1>{cluesBySam.heading}</h1>
      <p>{cluesBySam.intro}</p>
      <p><a href={cluesBySam.url}>Play the original Clues by Sam</a></p>
      {cluesBySam.sections.map(([heading, paragraphs]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>
      ))}
      <p><Link to="/#game">Explore the browser games</Link></p>
    </article>
  );
}
