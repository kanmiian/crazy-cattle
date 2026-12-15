import { browserGames } from './browserGames.mjs';

export const unblockedBrowserGame = browserGames.find(game => game.slug === 'sumo-io-push-them-off');

export const officialDownloadUrl = 'https://4nn4t4t.itch.io/crazycattle3d';
export const officialDownloadAnswer = 'No. The browser games on this site run online without a download or account. The original Crazy Cattle 3D is a separate desktop download for Windows, macOS, and Linux, available from the creator on itch.io.';

export const officialDownloadQuestion = 'Do I need to download anything to play the browser games on this site?';

export const unblockedGuide = {
  title: 'Crazy Cattle 3D Unblocked: Free Browser Alternative',
  heading: 'Crazy Cattle 3D Unblocked: Play a Browser Alternative',
  description: 'Play Sumo.io, a free browser physics game, or get the official Crazy Cattle 3D desktop download. Check controls and what to do if the player will not load.',
  intro: 'Play Sumo.io - Push Them Off below. It is a separate browser physics game from PlayKovo. The original Crazy Cattle 3D is a desktop download from its creator.',
  sections: [
    ['Controls', 'In Sumo.io, move with WASD, the arrow keys or mouse steering and dash with Space, Shift or left click. On touch screens, use the on-screen controls. The desktop Crazy Cattle 3D uses WASD to move, the mouse to aim and Space to charge.'],
    ['When the player will not load', 'If your school or workplace blocks the site, ask the administrator. If only the embedded player fails, reload or try another game from the homepage. If play stutters, close unused tabs. On a managed Chromebook, use only the browser features and apps your administrator allows.']
  ],
  faq: [
    { q: 'Is the browser game free?', a: 'You can play the embedded Sumo.io game for free.' },
    { q: 'Do I need to download anything?', a: 'Sumo.io runs in your browser. To play the original Crazy Cattle 3D, download the desktop game from its creator.' },
    { q: 'Can I play on a Chromebook?', a: 'The browser alternative can run on a Chromebook if the browser and network allow its player. The creator does not list a separate ChromeOS version of Crazy Cattle 3D.' },
    { q: 'Is this the full Crazy Cattle 3D game?', a: 'The player contains Sumo.io, a separate physics game. The full original is available from the creator on itch.io.' }
  ]
};

export const releaseFaq = [
  { q: officialDownloadQuestion, a: officialDownloadAnswer },
  {
    q: 'How much does Crazy Cattle 3D cost?',
    a: 'The creator lists the game as name your own price on itch.io.'
  },
  {
    q: 'Can I play Crazy Cattle 3D on a school Chromebook?',
    a: 'The creator lists Windows, macOS, and Linux desktop downloads. Ask your school before installing software on a managed device.'
  },
  {
    q: 'Can I play Crazy Cattle 3D on Android or iPhone?',
    a: 'The official download page lists Windows, macOS, and Linux. It does not list an Android or iPhone release.'
  },
  {
    q: 'Is Crazy Cattle 3D multiplayer or single-player against AI?',
    a: 'The official release is a single-player game with computer-controlled opponents.'
  }
];
