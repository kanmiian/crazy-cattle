import { officialDownloadUrl, releaseFaq, unblockedBrowserGame, unblockedGuide } from '../src/data/crazyCattleRelease.mjs';
import { browserGames, embedPermissions } from '../src/data/browserGames.mjs';
import { homeGuide } from '../src/data/crazyCattleGuide.mjs';
import { cluesBySam } from '../src/data/cluesBySam.mjs';
import { legacyGamesData } from './legacy-game-content.mjs';

function getRelatedGames(targetGame, allGames) {
  const genreDetail = (targetGame.details || []).find(d => d[0]?.toLowerCase().includes('genre'));
  const genreText = (genreDetail ? genreDetail[1] : targetGame.description || '').toLowerCase();
  
  const candidates = allGames.filter(g => g.path !== targetGame.path);
  
  const scored = candidates.map(candidate => {
    const cGenreDetail = (candidate.details || []).find(d => d[0]?.toLowerCase().includes('genre'));
    const cText = (cGenreDetail ? cGenreDetail[1] : candidate.description || '').toLowerCase();
    
    let score = 0;
    const keywords = ['puzzle', 'brainrot', 'physics', 'shooter', 'survival', 'idle', 'clicker', 'car', 'race', 'merge', 'roguelite', 'arcade', 'word'];
    for (const kw of keywords) {
      if (genreText.includes(kw) && cText.includes(kw)) {
        score += 3;
      }
    }
    if (['/clues-by-sam', '/krillion', '/hop-earth', '/emoji-guess-master', '/cars-arena'].includes(candidate.path)) {
      score += 1;
    }
    return { game: candidate, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map(s => s.game);
}

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDir, '..');
const distDir = path.join(projectRoot, 'dist');
const gamesDir = path.join(projectRoot, 'src', 'content', 'games');
const siteDir = path.join(projectRoot, 'src', 'content', 'site');

const BASE_URL = 'https://cattlecrazy3d.com';

// 逃逸 HTML
const escapeHtml = (str = '') => String(str)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

async function runPrerender() {
  console.log('Starting static pre-rendering for all routes...');

  const templateHtml = await readFile(path.join(distDir, 'index.html'), 'utf8');

  // 读取所有热游 json
  const { readdir } = await import('node:fs/promises');
  const gameFiles = (await readdir(gamesDir)).filter(f => f.endsWith('.json'));
  const games = await Promise.all(
    gameFiles.map(async f => JSON.parse(await readFile(path.join(gamesDir, f), 'utf8')))
  );

  const staticSitemap = JSON.parse(await readFile(path.join(siteDir, 'static-sitemap.json'), 'utf8'));

  // 维护全站元数据与预渲染正文的字典

  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Play Crazy Cattle 3D: Beginner to Winner Walkthrough',
    description: 'Step-by-step walkthrough on how to play Crazy Cattle 3D, covering early spawn cover, speed momentum scaling, ramming collision timing, and endgame circle survival.',
    totalTime: 'PT3M',
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Early Game: Find Cover & Evacuate Spawn Pack (开局找掩体)',
        text: 'Upon spawning, immediately turn 90 degrees outward to clear the central meat-grinder. Locate natural terrain ridges or boulder covers to avoid being shoved off the edge in the opening 10 seconds.',
        url: `${BASE_URL}/crazy-cattle-3d-how-to-play#step-1`
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Mid Game: Farm Momentum & Gather Speed on Slopes (吃道具成长与坡道聚势)',
        text: 'Traverse elevated ridges to build momentum. Harness downhill gravitational velocity across Ireland, Iceland, and New Zealand to power up collision knockback force while rival AI sheep thin out.',
        url: `${BASE_URL}/crazy-cattle-3d-how-to-play#step-2`
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Attack Timing: Execute 45-Degree Flank Ramming Strikes (把握冲撞时机)',
        text: 'Avoid head-on impacts. Line up your camera crosshair and time your explosive Spacebar ram to strike enemies at a 45-degree angle or from the rear while they are disoriented near boundary cliffs.',
        url: `${BASE_URL}/crazy-cattle-3d-how-to-play#step-3`
      },
      {
        '@type': 'HowToStep',
        position: 4,
        name: 'Endgame: Final Circle Center Positioning & Sidestep Counter (决赛圈核心走位)',
        text: 'As the boundary compresses into sudden-death, secure the dead center high ground. When the final surviving rival charges you, tap A or D to sidestep at the last second, allowing their own forward momentum to propel them into the void.',
        url: `${BASE_URL}/crazy-cattle-3d-how-to-play#step-4`
      }
    ]
  };

  const faqSchema = (items) => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  });

  const routesData = new Map();

  const browserGameSchema = (game) => ({
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: game.name,
    description: game.description,
    url: `${BASE_URL}${game.path}`,
    gamePlatform: 'Web Browser',
    creator: { '@type': 'Organization', name: game.developer }
  });

  // 1. 首页
  routesData.set('/', {
    title: 'Crazy Cattle 3D: Desktop Download & Browser Physics Games',
    description: 'Crazy Cattle 3D is a desktop sheep battle royale from the creator on itch.io. Play five credited browser physics games free, plus maps, controls and FAQ.',
    canonical: `${BASE_URL}/`,
    h1: 'Crazy Cattle 3D',
    extraSchema: [faqSchema(releaseFaq), ...browserGames.map(browserGameSchema)],
    contentHtml: `
      <header class="hero">
        <h1>Crazy Cattle 3D</h1>
        <h2 style="font-size:1.25rem;font-weight:600;color:#475569;margin:0.5rem 0 1rem;">Sheep Battle Royale Across Ireland, Iceland &amp; New Zealand</h2>
        <p class="tagline">Explore the maps and controls of the desktop sheep battle royale, or play related physics games in your browser.</p>
        <div class="button-group">
          <a href="#game" class="btn">Play browser games</a>
          <a href="/crazy-cattle-3d-guide" class="btn secondary">Strategy guide</a>
          <a href="https://ko-fi.com/ashing" class="btn kofi">Support on Ko-fi</a>
        </div>
      </header>
      <section id="game" class="browser-games" aria-labelledby="browser-games-heading">
        <h2 id="browser-games-heading">Play free physics games online</h2>
        <p>Play any of these five credited HTML5 physics games right here in your browser, provided by PlayKovo.</p>
        <div class="button-group">
          ${browserGames.map((game, idx) => `<button type="button" class="${idx === 0 ? 'btn' : 'btn secondary'}" aria-pressed="${idx === 0 ? 'true' : 'false'}">Play ${escapeHtml(game.name)}</button>`).join('')}
        </div>
        <div class="browser-game-frame">
          <iframe src="${browserGames[0].embedUrl}" title="${escapeHtml(browserGames[0].name)} on PlayKovo" loading="lazy" allow="${embedPermissions}" allowfullscreen></iframe>
        </div>
        <p>Developed by ${escapeHtml(browserGames[0].developer)}. Embedded in-page via <a href="${browserGames[0].source}" target="_blank" rel="noopener noreferrer">PlayKovo</a>.</p>
        <ul class="browser-game-links" aria-label="Controls and guides">
          ${browserGames.map(game => `<li><a href="${game.path}">${escapeHtml(game.name)} guide &amp; full page</a></li>`).join('')}
        </ul>
      </section>
      <div class="browser-games"><p>For a daily logic puzzle, read the <a href="/clues-by-sam">Clues by Sam guide</a>.</p></div>
      <section class="download-section" aria-labelledby="official-release">
        <h2 id="official-release">Official desktop release</h2>
        <img src="/images/crazycattle-preview.webp" alt="Crazy Cattle 3D gameplay" width="640" height="480" style="max-width:100%;height:auto;margin:0 auto;" />
        <p><a href="${officialDownloadUrl}">Download Crazy Cattle 3D on itch.io</a></p>
      </section>
      <article class="home-strategy-guide">
        ${homeGuide.map(([heading, paragraphs]) => `<section><h2>${escapeHtml(heading)}</h2>${paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('')}
        <section>
          <h2>Frequently asked questions</h2>
          ${releaseFaq.map(({ q, a }) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('')}
        </section>
      </article>
      <section class="hub-quick-features" style="max-width:1200px;margin:2rem auto;padding:0 1rem;">
        <h2>Game guides and downloads</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:1rem;">
          <a href="/crazy-cattle-3d-guide" class="feature-card" style="text-decoration:none;color:inherit;padding:16px;">
            <h3 style="color:#2563eb;margin:0 0 6px 0;">📖 Strategy &amp; Maps</h3>
            <p style="margin:0;font-size:0.88rem;color:#475569;">Master Ireland hills, Iceland drop-offs, and New Zealand mountain peaks.</p>
          </a>
          <a href="/crazy-cattle-3d-download" class="feature-card" style="text-decoration:none;color:inherit;padding:16px;">
            <h3 style="color:#2563eb;margin:0 0 6px 0;">⬇️ Official PC Build</h3>
            <p style="margin:0;font-size:0.88rem;color:#475569;">Support creator Anna Mayberry on itch.io for offline PC play.</p>
          </a>
          <a href="/cattle-crazy-3d" class="feature-card" style="text-decoration:none;color:inherit;padding:16px;">
            <h3 style="color:#2563eb;margin:0 0 6px 0;">🐄 Cattle Crazy Hub</h3>
            <p style="margin:0;font-size:0.88rem;color:#475569;">Search term disambiguation, mirror safety, and community guidance.</p>
          </a>
        </div>
      </section>
      <section class="about-section" style="max-width:1200px;margin:0 auto;padding:1rem;">
        <h2>📘 About Crazy Cattle 3D Physics Simulation</h2>
        <p>Crazy Cattle 3D is a physics-driven arena game where players control energetic sheep competing for survival across three distinct maps: the rolling grassy hills of Ireland, the hazardous volcanic cliffs of Iceland, and the vertical ridges of New Zealand. Unlike typical battle royales relying on random loot, victory in Crazy Cattle 3D depends entirely on timing, angular momentum, and utilizing terrain slopes to knock rivals out of bounds.</p>
      </section>
    `
  });

  for (const game of browserGames) {
    const otherGames = browserGames.filter(item => item.slug !== game.slug);
    routesData.set(game.path, {
      title: game.title,
      description: game.description,
      canonical: `${BASE_URL}${game.path}`,
      schema: browserGameSchema(game),
      extraSchema: game.faq && game.faq.length ? [faqSchema(game.faq)] : undefined,
      contentHtml: `
        <main class="browser-games">
          <p><a href="/#game">&larr; Back to all browser physics games</a></p>
          <h1>${escapeHtml(game.name)}</h1>
          <p>${escapeHtml(game.description)}</p>
          <div class="browser-game-frame">
            <iframe src="${game.embedUrl}" title="${escapeHtml(game.name)} on PlayKovo" loading="lazy" allow="${embedPermissions}" allowfullscreen></iframe>
          </div>
          <p>Developed by ${escapeHtml(game.developer)}. Embedded in-page via <a href="${game.source}" target="_blank" rel="noopener noreferrer">PlayKovo</a>.</p>
          <article class="browser-game-guide">
            ${game.sections.map(([heading, paragraphs]) => `<section><h2>${escapeHtml(heading)}</h2>${(Array.isArray(paragraphs) ? paragraphs : [paragraphs]).map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('')}
            ${game.faq && game.faq.length ? `<section><h2>${escapeHtml(game.name)} Frequently Asked Questions</h2>${game.faq.map(({ q, a }) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('')}</section>` : ''}
            <section>
              <h2>More Free Browser Physics Games &amp; Crazy Cattle 3D Guides</h2>
              <ul class="browser-game-links">
                ${otherGames.map(other => `<li><a href="${other.path}">Play ${escapeHtml(other.name)} online</a></li>`).join('')}
                <li><a href="/crazy-cattle-3d-guide">Crazy Cattle 3D Strategy &amp; Maps Guide</a></li>
                <li><a href="/crazy-cattle-3d-how-to-play">How to Play Crazy Cattle 3D</a></li>
                <li><a href="/crazy-cattle-3d-download">Download Official Crazy Cattle 3D on itch.io</a></li>
              </ul>
            </section>
          </article>
        </main>`
    });
  }

  // 2. 5 个新增核心专题页
  routesData.set('/crazy-cattle-3d-unblocked', {
    title: unblockedGuide.title,
    description: unblockedGuide.description,
    canonical: `${BASE_URL}/crazy-cattle-3d-unblocked`,
    schema: faqSchema(unblockedGuide.faq),
    contentHtml: `
      <main class="game-page unblocked-page">
        <header class="game-header">
          <h1>${escapeHtml(unblockedGuide.heading)}</h1>
          <p class="game-description-header">${escapeHtml(unblockedGuide.intro)}</p>
        </header>
        <section class="browser-games" aria-label="Play the Sumo.io browser alternative">
          <div class="browser-game-frame"><iframe src="${unblockedBrowserGame.embedUrl}" title="${escapeHtml(unblockedBrowserGame.name)} on PlayKovo" loading="lazy" allow="${embedPermissions}" allowfullscreen></iframe></div>
          <p>Developed by ${escapeHtml(unblockedBrowserGame.developer)}. Embedded in-page via <a href="${unblockedBrowserGame.source}" rel="noopener noreferrer">PlayKovo</a>.</p>
          <p><a href="#official-download">Get the original desktop game</a></p>
        </section>
        <article class="home-strategy-guide">
          <h2>How to play Sumo.io</h2>
          <ol><li>Open the player and start a round.</li><li>Move toward the center of the ring.</li><li>Dash into rivals to push them out.</li><li>Stay on the shrinking platform.</li></ol>
          ${unblockedGuide.sections.map(([heading, paragraph]) => `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(paragraph)}</p></section>`).join('')}
          <section id="official-download"><h2>Prefer the downloadable version?</h2><p>The original is a pay-what-you-want desktop download for Windows, macOS and Linux. <a href="${officialDownloadUrl}">Download it from the creator on itch.io</a>.</p></section>
          <p><a href="/#game">Browse the homepage game list</a> · <a href="/crazy-cattle-3d-guide">Read the desktop strategy guide</a></p>
          <h2>Frequently asked questions</h2>
          ${unblockedGuide.faq.map(({q,a}) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('')}
        </article>
      </main>`
  });

  routesData.set('/crazy-cattle-3d-online', {
    title: 'Crazy Cattle 3D Online Guide – Official Desktop Release & Browser Games',
    description: 'Crazy Cattle 3D is a desktop release on itch.io. See how to download the official build or play five credited browser physics games free.',
    canonical: `${BASE_URL}/crazy-cattle-3d-online`,
    contentHtml: `
      <div class="game-page online-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>🌐 Crazy Cattle 3D Online Guide – Desktop Release &amp; Browser Games</h1>
        <p>The original Crazy Cattle 3D is a standalone desktop download published on itch.io for Windows, macOS, and Linux. If you want to play directly in your browser, you can try the five credited browser physics games on our homepage.</p>
        <p><a href="${officialDownloadUrl}" class="btn primary" target="_blank" rel="noopener noreferrer">Download Official Desktop Build</a> <a href="/#game" class="btn secondary">Play Browser Physics Games</a></p>
      </div>
    `
  });

  routesData.set('/crazy-cattle-3d-online-free', {
    title: 'Crazy Cattle 3D Online Free – Desktop Release & Browser Physics Games',
    description: 'Crazy Cattle 3D is a free desktop download on itch.io. Explore the official release guide or play five credited browser physics games free.',
    canonical: `${BASE_URL}/crazy-cattle-3d-online`,
    contentHtml: `
      <div class="game-page online-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>🌐 Crazy Cattle 3D Online Free – Desktop Release &amp; Browser Games</h1>
        <p>Crazy Cattle 3D is available as a free desktop download on itch.io. For instant browser play, explore our five credited browser physics games on the homepage.</p>
        <p><a href="/#game" class="btn primary">Play Browser Physics Games</a> <a href="/crazy-cattle-3d-guide" class="btn secondary">Strategy Guide</a></p>
      </div>
    `
  });

  routesData.set('/crazy-cattle-3d-download', {
    title: 'Crazy Cattle 3D Download – Official itch.io Desktop Release Guide',
    description: 'Looking to download Crazy Cattle 3D for PC? Find the official itch.io desktop release, system requirements, and five credited browser physics games.',
    canonical: `${BASE_URL}/crazy-cattle-3d-download`,
    contentHtml: `
      <div class="game-page download-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>⬇️ Crazy Cattle 3D Download – Official Desktop Release Guide</h1>
        <p>Looking for the official desktop release of Crazy Cattle 3D? We provide transparent directions to the standalone release on itch.io, plus five credited browser physics games you can play free.</p>
        <div style="background:#f0fdf4;border-left:4px solid #16a34a;padding:16px;margin:1.5rem 0;">
          <strong>Official Source:</strong> The genuine Crazy Cattle 3D desktop files are published on <a href="${officialDownloadUrl}" target="_blank" rel="noopener noreferrer">the creator's itch.io page</a>. We do not distribute pirated or modified installers.
        </div>
        <p><a href="/#game" class="btn primary">Explore Browser Physics Games</a></p>
      </div>
    `
  });

  routesData.set('/crazy-cattle-3d-guide', {
    title: 'Crazy Cattle 3D Guide – Maps, Controls & Winning Strategy',
    description: 'Complete strategy guide for Crazy Cattle 3D. Master keyboard controls, collision physics, and map-specific survival tactics across Ireland, Iceland, and New Zealand.',
    canonical: `${BASE_URL}/crazy-cattle-3d-guide`,
    contentHtml: `
      <div class="game-page guide-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>📖 Crazy Cattle 3D Guide – Maps, Controls &amp; Strategy</h1>
        <p>Master the momentum-based physics of Crazy Cattle 3D. Learn how velocity, incline angles, and map hazards can give you the winning edge.</p>
        <h2>Controls &amp; Movement Basics</h2>
        <p>Use WASD or Arrow Keys for steering and building linear speed. Press Spacebar for an explosive forward ram or aerial leap. Use mouse tracking to anticipate AI rush angles.</p>
        <h2>Map Breakdown</h2>
        <ul>
          <li><strong>Ireland:</strong> Gentle rolling hills. Build downhill momentum to launch devastating high-speed impacts.</li>
          <li><strong>Iceland:</strong> Hazardous volcanic rock and deadly perimeter abysses. Sidestep rushing AI sheep to send them tumbling over the edge.</li>
          <li><strong>New Zealand:</strong> Steep mountainous cliffs requiring aerial recovery and careful edge balance.</li>
        </ul>
        <p><a href="/" class="btn primary">Practice in Live Arena</a></p>
      </div>
    `
  });

  routesData.set('/cattle-crazy-3d', {
    title: 'Cattle Crazy 3D – Same Game as Crazy Cattle 3D',
    description: 'Wondering if Cattle Crazy 3D is different from Crazy Cattle 3D? Both refer to the same desktop sheep battle royale on itch.io, plus maps and browser physics games.',
    canonical: `${BASE_URL}/cattle-crazy-3d`,
    contentHtml: `
      <div class="game-page cattle-crazy-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>🐄 Cattle Crazy 3D – Same Game as Crazy Cattle 3D</h1>
        <p>Searching for "Cattle Crazy 3D" instead of "Crazy Cattle 3D"? Both terms refer to the same desktop physics sheep battle royale published on itch.io. There is no separate or altered game under this name—it is simply a natural spelling variant of the original title.</p>
        <h2>Same Physics, Same Maps, Same Chaotic Action</h2>
        <p>Whether you typed Cattle Crazy or Crazy Cattle, the game features momentum mechanics across all 3 maps: Ireland's rolling slopes, Iceland's volcanic cliffs, and New Zealand's alpine ridges. Visit the homepage for the official itch.io desktop link, guides, and five credited browser physics games.</p>
        <div style="margin:1.5rem 0;"><a href="/" class="btn primary">Visit Crazy Cattle 3D Homepage &rarr;</a></div>
        <h2>Domain Transparency Notice</h2>
        <p><strong>cattlecrazy3d.com</strong> is an independent fan guide providing maps, controls, official download links, and credited browser physics games.</p>
      </div>
    `
  });

  routesData.set('/crazy-cattle-3d-how-to-play', {
    title: 'How to Play Crazy Cattle 3D – Controls & First Match Walkthrough',
    description: 'Learn how to play Crazy Cattle 3D! Step-by-step beginner walkthrough covering PC & mobile controls, the 4-phase match loop, and crucial first 60 seconds survival.',
    canonical: `${BASE_URL}/crazy-cattle-3d-how-to-play`,
    contentHtml: `
      <div class="game-page how-to-play-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <span style="color:#2563eb;font-weight:700;font-size:0.85rem;text-transform:uppercase;">Beginner Mastery Guide &bull; Updated 2026</span>
        <h1>🎮 How to Play Crazy Cattle 3D – Controls &amp; First Match Walkthrough</h1>
        <p><strong>The Objective in One Sentence:</strong> Be the last sheep standing by knocking rival animals off the edge before the shrinking arena boundary claims you.</p>

        <h2>1. Core Controls: PC &amp; Mobile</h2>
        <ul>
          <li><strong>Steer &amp; Move:</strong> WASD or Arrow Keys on desktop; Virtual joystick on mobile.</li>
          <li><strong>Explosive Ram:</strong> Spacebar on desktop; Right action charge button on mobile.</li>
          <li><strong>Camera Orientation:</strong> Mouse movement on desktop; Right-screen swipe on mobile.</li>
          <li><strong>Braking &amp; Edge Stop:</strong> S key on desktop; Pull thumbstick back on mobile.</li>
        </ul>

        <h2>2. A Full Match in 4 Stages</h2>
        <ol>
          <li><strong>Stage 1: Spawn &amp; Dispersal (0-15s):</strong> The full herd spawns together. Turn 90 degrees outward and escape the initial pile-up.</li>
          <li><strong>Stage 2: Momentum Farming (15-60s):</strong> Use downhill slopes to build speed while aggressive bots eliminate each other.</li>
          <li><strong>Stage 3: Ring Compression (60-120s):</strong> The boundary shrinks. Move toward the central high ground early.</li>
          <li><strong>Stage 4: Sudden-Death Showdown (120s+):</strong> Only a handful of sheep remain. Wait for the rival to charge, dodge sideways, and counter-strike!</li>
        </ol>

        <h2>3. Beginner Checklist: First 60 Seconds</h2>
        <ul>
          <li>Avoid the center brawl immediately.</li>
          <li>Locate downhill angles to maximize momentum collision force.</li>
          <li>Keep your camera locked on rivals to avoid blindside attacks.</li>
          <li>Pick off isolated or recovering bots on perimeter edges.</li>
        </ul>

        <div style="margin-top:2rem;padding:1.5rem;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;">
          <h3>Ready for Championship Tactics?</h3>
          <p>Read our advanced companion guide on <a href="/crazy-cattle-3d-how-to-win" style="color:#2563eb;font-weight:700;">how to win Crazy Cattle 3D</a> with pro 45-degree flank collisions.</p>
          <a href="/" class="btn primary">Play Crazy Cattle 3D Now</a>
          <a href="/crazy-cattle-3d-unblocked" class="btn secondary" style="margin-left:8px;">Play Unblocked</a>
        </div>
      </div>
    `
  });

  routesData.set('/crazy-cattle-3d-how-to-win', {
    title: 'How to Win Crazy Cattle 3D – 7 Tactics That Actually Work',
    description: 'Discover 7 proven tactics to win in Crazy Cattle 3D. Master 45-degree flank collisions, downhill momentum scaling, final circle positioning, and survival meta.',
    canonical: `${BASE_URL}/crazy-cattle-3d-how-to-win`,
    contentHtml: `
      <div class="game-page how-to-win-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <span style="color:#16a34a;font-weight:700;font-size:0.85rem;text-transform:uppercase;">Pro Strategy &bull; Tactics &bull; Updated 2026</span>
        <h1>🏆 How to Win Crazy Cattle 3D: 7 Proven Tactics</h1>
        <p>Winning Crazy Cattle 3D is about angular momentum, timing, and terrain awareness. Learn how to consistently place 1st across Ireland, Iceland, and New Zealand.</p>

        <h2>1. The Physics Meta: Collision Angles &amp; Timing</h2>
        <ul>
          <li><strong>The 45-Degree Flank Strike:</strong> Avoid direct head-on impacts. Striking a target at a 45-degree angle spins their model and guarantees high knockback.</li>
          <li><strong>Slope Momentum Multiplier:</strong> Gravity converts downhill potential energy into massive kinetic force. Never fight uphill.</li>
          <li><strong>The Sudden Brake Tap:</strong> Tap S key just before impact when a rival is near an edge so your momentum stops while they fly off.</li>
        </ul>

        <h2>2. Phased Game Plan</h2>
        <p><strong>Early Game:</strong> Play the observer from an elevated ridge. Let bot packs eliminate each other.</p>
        <p><strong>Mid Game:</strong> Flank isolated targets from behind using downhill momentum.</p>
        <p><strong>Late Game / Final Circle:</strong> Anchor the dead center. Sidestep incoming charges with A or D so enemies plunge off the cliff.</p>

        <h2>3. Top 3 Fatal Mistakes to Avoid</h2>
        <ul>
          <li><strong>Getting Sandwiched:</strong> Never fight in between two active competitors.</li>
          <li><strong>Overcharging Off the Edge:</strong> The #1 cause of death. Maintain braking distance near cliffs.</li>
          <li><strong>Greedy Chasing:</strong> Never plunge down steep ravines to chase a single runaway sheep.</li>
        </ul>

        <div style="margin-top:2rem;padding:1.5rem;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;">
          <h3>Need a Refresher on Controls?</h3>
          <p>Review basic keybinds and the 4-phase match loop in our <a href="/crazy-cattle-3d-how-to-play" style="color:#16a34a;font-weight:700;">how to play Crazy Cattle 3D</a> walkthrough.</p>
          <a href="/" class="btn primary" style="background:#16a34a;">Play Crazy Cattle 3D</a>
          <a href="/crazy-cattle-3d-guide" class="btn secondary" style="margin-left:8px;">All 3 Maps Guide</a>
        </div>
      </div>
    `
  });

  // 3. 静态信息页
  routesData.set('/about', {
    title: 'About Crazy Cattle 3D | Independent Guide & Gameplay Portal',
    description: 'Discover Crazy Cattle 3D, the physics sheep battle royale by indie developer Anna Mayberry. Learn about our independent fan guide and online play portal.',
    canonical: `${BASE_URL}/about`,
    contentHtml: `
      <div class="about-section" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>About Crazy Cattle 3D</h1>
        <p>Welcome to Crazy Cattle 3D, the ultimate physics-based battle royale where chaotic momentum and sheep collide!</p>
        <div style="background:#f8fafc;border-left:4px solid #3b82f6;padding:16px;margin:1.5rem 0;">
          <h3>Transparency &amp; Attribution Notice</h3>
          <p>cattlecrazy3d.com is an independent fan community and gameplay guide site. The original Crazy Cattle 3D was created by indie developer <strong>Anna Mayberry</strong>. The official standalone desktop build is hosted on <a href="https://annamayberry.itch.io/crazy-cattle-3d" target="_blank" rel="noopener noreferrer">Anna Mayberry on itch.io</a>.</p>
        </div>
      </div>
    `
  });

  routesData.set(cluesBySam.path, {
    title: cluesBySam.title,
    description: cluesBySam.description,
    canonical: `${BASE_URL}${cluesBySam.path}`,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: cluesBySam.title,
      url: `${BASE_URL}${cluesBySam.path}`,
      description: cluesBySam.description
    },
    contentHtml: `
      <article class="home-strategy-guide">
        <h1>${escapeHtml(cluesBySam.heading)}</h1>
        <p>${escapeHtml(cluesBySam.intro)}</p>
        <p><a href="${cluesBySam.url}">Play the original Clues by Sam</a></p>
        ${cluesBySam.sections.map(([heading, paragraphs]) => `<section><h2>${escapeHtml(heading)}</h2>${paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</section>`).join('')}
        <p><a href="/#game">Explore the browser games</a></p>
      </article>
    `
  });

  routesData.set('/faq', {
    title: 'FAQ | Crazy Cattle 3D Game Help & Information',
    description: 'Get verified answers about Crazy Cattle 3D gameplay, controls, unblocked access, mobile play, and developer attribution.',
    canonical: `${BASE_URL}/faq`,
    contentHtml: `
      <div class="faq-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>Crazy Cattle 3D FAQ &amp; Player Guide</h1>
        <h2>Essential Player Questions</h2>
        ${releaseFaq.map(({ q, a }) => `<div class="faq-item"><h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p></div>`).join('\n        ')}
      </div>
    `
  });

  routesData.set('/contact', {
    title: 'Contact Us | Crazy Cattle 3D Support Team',
    description: 'Need help with Crazy Cattle 3D? Our support team is here to assist you with technical issues, bug reports, or general inquiries.',
    canonical: `${BASE_URL}/contact`,
    contentHtml: `
      <div style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>Contact Crazy Cattle 3D Community Support</h1>
        <p>Have feedback, bug reports, or partnership inquiries? Reach out to our community team.</p>
      </div>
    `
  });

  routesData.set('/privacy-policy', {
    title: 'Privacy Policy | Crazy Cattle 3D Game',
    description: 'Read how Crazy Cattle 3D protects your privacy and handles game data. Learn about our data collection practices and user rights.',
    canonical: `${BASE_URL}/privacy-policy`,
    contentHtml: `
      <div style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>Privacy Policy</h1>
        <p>This privacy policy explains how cattlecrazy3d.com collects, uses, and safeguards user information when you play browser games on our platform.</p>
        <h2>Third-party browser games</h2>
        <p>When you choose to play a game provided by PlayKovo, your browser connects to PlayKovo. It may use cookies or similar technology inside its player and handle gameplay or advertising data under its <a href="https://playkovo.com/privacy">privacy policy</a>.</p>
      </div>
    `
  });

  routesData.set('/terms-of-service', {
    title: 'Terms of Service | Crazy Cattle 3D Game',
    description: 'Review Crazy Cattle 3D\'s terms of service. Understand the rules and conditions for playing our physics-based battle royale game.',
    canonical: `${BASE_URL}/terms-of-service`,
    contentHtml: `
      <div style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>Terms of Service</h1>
        <p>By accessing cattlecrazy3d.com, you agree to comply with our fair-play rules, community standards, and browser gaming conditions.</p>
      </div>
    `
  });

  routesData.set('/crazy-cattle-3d-mobile', {
    title: 'Crazy Cattle 3D Mobile – Play on iPhone & Android Browser',
    description: 'Play Crazy Cattle 3D Mobile directly on your iPhone, iPad, or Android browser. Touch-screen optimized controls, virtual joystick steering, and fast physics action.',
    canonical: `${BASE_URL}/crazy-cattle-3d-mobile`,
    contentHtml: `
      <div class="game-page mobile-edition-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <h1>🐄 Crazy Cattle 3D Mobile – Play on iPhone &amp; Android Browser</h1>
        <p>Crazy Cattle 3D Mobile brings physics-based sheep battle royale to smartphones and tablets. Adapted with touch-screen joystick controls and responsive viewport rendering.</p>
        <p><a href="/" class="btn primary">Switch to Full Desktop PC Edition</a></p>
      </div>
    `
  });

  // 4. 非 Crazy Cattle 3D / 非 /games/* 的历史其他游戏一级路径已在 vercel.json 统一 301 重定向至首页，不再预渲染。

  // 5. 遍历 static-sitemap，补齐未在 routesData 里的静态页面
  for (const item of staticSitemap) {
    if (!routesData.has(item.path)) {
      const cleanName = item.path.replace(/^\//, '').replace(/-/g, ' ');
      const capName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
      routesData.set(item.path, {
        title: `${capName} - Play Online Free Game`,
        description: `Play ${capName} online for free in your browser. Enjoy full controls, levels, and instant browser gaming with no downloads.`,
        canonical: `${BASE_URL}${item.path}`,
        contentHtml: `
          <div class="game-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
            <h1>${escapeHtml(capName)} - Free Online Browser Game</h1>
            <p>Welcome to ${escapeHtml(capName)}! Play directly in your web browser with responsive controls, full levels, and no downloads required.</p>
            <div style="margin:1.5rem 0;"><a href="/" class="btn primary">Play Crazy Cattle 3D</a></div>
            <div class="hub-backlink-card" style="margin-top:2rem;padding:1.5rem;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;">
              <h3 style="margin:0 0 8px 0;color:#1e40af;">🐄 Crazy Cattle 3D Official Community Hub</h3>
              <p style="margin:0 0 12px 0;color:#1e3a8a;">Looking for browser battle royale physics? Play our flagship game <strong><a href="/" style="color:#2563eb;font-weight:700;">Crazy Cattle 3D</a></strong> with zero download needed.</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <a href="/crazy-cattle-3d-unblocked" class="btn primary" style="padding:6px 14px;font-size:0.85rem;">🔓 Play Unblocked</a>
                <a href="/crazy-cattle-3d-how-to-play" class="btn secondary" style="padding:6px 14px;font-size:0.85rem;">🎮 How to Play</a>
                <a href="/crazy-cattle-3d-how-to-win" class="btn secondary" style="padding:6px 14px;font-size:0.85rem;">🏆 How to Win</a>
                <a href="/crazy-cattle-3d-guide" class="btn secondary" style="padding:6px 14px;font-size:0.85rem;">📖 3 Maps Guide</a>
              </div>
            </div>
          </div>
        `
      });
    }
  }

  // 注入 HowTo 结构化数据与更新 4 步走位正文
  if (routesData.has('/crazy-cattle-3d-how-to-play')) {
    const entry = routesData.get('/crazy-cattle-3d-how-to-play');
    entry.schema = howToSchema;
    entry.contentHtml = `
      <div class="game-page how-to-play-page" style="max-width:1200px;margin:0 auto;padding:2rem 1rem;">
        <span style="color:#2563eb;font-weight:700;font-size:0.85rem;text-transform:uppercase;">Beginner Mastery Guide &bull; Updated 2026</span>
        <h1>🎮 How to Play Crazy Cattle 3D – Controls &amp; First Match Walkthrough</h1>
        <p><strong>The Objective in One Sentence:</strong> Be the last sheep standing by knocking rival animals off the edge before the shrinking arena boundary claims you.</p>

        <h2>1. Core Controls: PC &amp; Mobile</h2>
        <ul>
          <li><strong>Steer &amp; Move:</strong> WASD or Arrow Keys on desktop; Virtual joystick on mobile.</li>
          <li><strong>Explosive Ram:</strong> Spacebar on desktop; Right action charge button on mobile.</li>
          <li><strong>Camera Orientation:</strong> Mouse movement on desktop; Right-screen swipe on mobile.</li>
          <li><strong>Braking &amp; Edge Stop:</strong> S key on desktop; Pull thumbstick back on mobile.</li>
        </ul>

        <h2>2. A Full Match in 4 Stages</h2>
        <ol>
          <li><strong>Stage 1: Spawn &amp; Dispersal (0-15s):</strong> The full herd spawns together. Turn 90 degrees outward and escape the initial pile-up.</li>
          <li><strong>Stage 2: Momentum Farming (15-60s):</strong> Use downhill slopes to build speed while aggressive bots eliminate each other.</li>
          <li><strong>Stage 3: Ring Compression (60-120s):</strong> The boundary shrinks. Move toward the central high ground early.</li>
          <li><strong>Stage 4: Sudden-Death Showdown (120s+):</strong> Only a handful of sheep remain. Wait for the rival to charge, dodge sideways, and counter-strike!</li>
        </ol>

        <h2>3. Match Walkthrough: 4 Core Survival Steps</h2>
        <ol style="line-height:1.9;padding-left:1.5rem;">
          <li id="step-1"><strong>Step 1: Early Game: Find Cover &amp; Evacuate Spawn Pack (开局找掩体):</strong> Over 40% of first-time players die within 10 seconds in the central pile-up. Immediately turn 90 degrees outward upon spawning, locate boundary rocks or terrain ridges, and seek temporary cover before bots converge.</li>
          <li id="step-2"><strong>Step 2: Mid Game: Farm Momentum &amp; Gather Speed on Slopes (吃道具成长与坡道聚势):</strong> Traverse elevated ridges across Ireland, Iceland, and New Zealand to accumulate speed. Use downward momentum to amplify your sheep's collision kinetic energy while remaining cautious of edge drops.</li>
          <li id="step-3"><strong>Step 3: Attack Timing: Execute 45-Degree Flank Ramming Strikes (把握冲撞时机):</strong> Never engage in head-on collisions. Time your Spacebar charge to strike opponents at an oblique 45-degree angle or from behind while they recover from previous clashes.</li>
          <li id="step-4"><strong>Step 4: Endgame: Final Circle Center Positioning &amp; Sidestep Counter (决赛圈核心走位):</strong> When the shrinking safe boundary forces surviving sheep into close quarters, hold the dead center high ground. When the last enemy charges, tap A or D to dodge aside at the final moment, letting their momentum plunge them off the edge.</li>
        </ol>

        <div style="margin-top:2rem;padding:1.5rem;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;">
          <h3>Ready for Championship Tactics?</h3>
          <p>Read our advanced companion guide on <a href="/crazy-cattle-3d-how-to-win" style="color:#2563eb;font-weight:700;">how to win Crazy Cattle 3D</a> with pro 45-degree flank collisions.</p>
          <a href="/" class="btn primary">Play Crazy Cattle 3D Now</a>
          <a href="/crazy-cattle-3d-unblocked" class="btn secondary" style="margin-left:8px;">Play Unblocked</a>
        </div>
      </div>
    `;
  }

  // 注入 FAQPage 结构化数据
  if (routesData.has('/faq')) {
    routesData.get('/faq').schema = faqSchema(releaseFaq);
  }

  console.log(`Prepared pre-rendered data for ${routesData.size} routes.`);

  // 6. 为每个路由写入独立的 index.html 文件！
  for (const [routePath, data] of routesData.entries()) {
    let html = templateHtml;

    // 替换 <title>
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(data.title)}</title>`);

    // 替换 <meta name="description">
    html = html.replace(/<meta\s+name="description"\s+content="[\s\S]*?"\s*\/?>/i, `<meta name="description" content="${escapeHtml(data.description)}" />`);

    // 替换 <link rel="canonical">
    html = html.replace(/<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/?>/i, `<link rel="canonical" href="${data.canonical}" />`);

    // 替换 Open Graph
    html = html.replace(/<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/?>/i, `<meta property="og:title" content="${escapeHtml(data.title)}" />`);
    html = html.replace(/<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/?>/i, `<meta property="og:description" content="${escapeHtml(data.description)}" />`);
    html = html.replace(/<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/?>/i, `<meta property="og:url" content="${data.canonical}" />`);

    // 替换 Twitter Card
    html = html.replace(/<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/?>/i, `<meta name="twitter:title" content="${escapeHtml(data.title)}" />`);
    html = html.replace(/<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/?>/i, `<meta name="twitter:description" content="${escapeHtml(data.description)}" />`);

    // 替换或注入定制结构化数据 (JSON-LD)
    if (data.schema) {
      const schemaScript = `    <script type="application/ld+json">\n${JSON.stringify(data.schema, null, 2)}\n    </script>`;
      if (html.includes('<script type="application/ld+json">')) {
        html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, schemaScript);
      } else {
        html = html.replace('</head>', `${schemaScript}\n  </head>`);
      }
    }

    if (data.extraSchema) {
      html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(data.extraSchema)}</script>\n</head>`);
    }

    // 注入预渲染原生内容到 <div id="root">
    const preContent = `<div id="root">${data.contentHtml}</div>`;
    html = html.replace(/<div id="root"><\/div>/i, preContent);

    // 确定目标目录与文件路径
    let targetFilePath;
    if (routePath === '/') {
      html = html.replace('</head>', '  <meta name="msvalidate.01" content="C757BC1431209F2AC36734A9A9BE66A6" />\n  </head>');
      targetFilePath = path.join(distDir, 'index.html');
    } else {
      const targetSubDir = path.join(distDir, routePath.replace(/^\//, ''));
      await mkdir(targetSubDir, { recursive: true });
      targetFilePath = path.join(targetSubDir, 'index.html');
    }

    await writeFile(targetFilePath, html, 'utf8');
  }

  // 7. 确保生成 404.html，彻底根治软 404 漏洞
  try {
    const public404Path = path.join(projectRoot, 'public', '404.html');
    const notFoundHtml = await readFile(public404Path, 'utf8');
    await writeFile(path.join(distDir, '404.html'), notFoundHtml, 'utf8');
    console.log('Successfully generated dist/404.html for hard 404 responses!');
  } catch (err) {
    console.warn('Could not copy 404.html:', err.message);
  }

  console.log(`Successfully pre-rendered ${routesData.size} static HTML pages in dist/!`);
}

runPrerender().catch(err => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
