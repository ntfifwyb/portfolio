// The tesseract's tree: 8 top areas, each opening into a tesseract of its groups,
// and groups into their projects. Hand-edited; the one data file for the tesseract and
// the project list. `cell` is a cell id from tesseract.js (-w the inner cube, +w the
// outer cube); children without one take the free cells in CELL_ORDER (tree.js).
// A node holds at most 8 children: nest deeper for more.
// A project (a leaf below a group) may have `repo` (its path on GitHub) and `site`
// (its live page), and `preview` (a screenshot in site/previews/, made by
// tools/capture-previews.sh). Public projects only for now: no private names or details here.

export const AREAS = [
  { cell: '-w', name: 'AI', blurb: 'The core: AI runs through every other area.' },
  {
    cell: '+w', name: 'Workflow', blurb: 'How I build: backlog, handoff, autopilot, local CI.',
    children: [
      { name: 'Backlog', blurb: 'Ideas become briefs before they become projects.' },
      { name: 'Handoff', blurb: 'Each session ends with the prompt for the next.' },
      { name: 'Autopilot', blurb: 'Sessions that run unattended, one task at a time.' },
      { name: 'Local CI', blurb: 'Checks run on my machine, not paid CI.' },
    ],
  },
  {
    cell: '-x', name: 'Learning', blurb: 'Anki and pedagogy.',
    children: [
      {
        name: 'Anki', blurb: 'Spaced-repetition decks and tools.',
        children: [
          { name: 'anki-setup', blurb: 'The hub: my decks, add-ons and a guide to good flashcards.', repo: 'prsnlanki/anki-setup', preview: 'previews/anki-setup.webp' },
          { name: 'ink', blurb: 'Add-on: one minimal monochrome-and-amber look for all of Anki.', repo: 'prsnlanki/ink', preview: 'previews/ink.webp' },
          { name: 'psittacus', blurb: 'Add-on: modern neural voices instead of Anki\'s text-to-speech.', repo: 'prsnlanki/psittacus', preview: 'previews/psittacus.webp' },
          { name: 'mathematics', blurb: 'Deck: multiplication tables 2–20, typed and timed.', repo: 'prsnlanki/mathematics', preview: 'previews/mathematics.webp' },
          { name: 'english', blurb: 'Deck: English, with audio.', repo: 'prsnlanki/english', preview: 'previews/english.webp' },
          { name: 'español', blurb: 'Deck: Spanish, with audio.', repo: 'prsnlanki/espanol', preview: 'previews/espanol.webp' },
          { name: 'deutsch', blurb: 'Deck: German, with audio.', repo: 'prsnlanki/deutsch', preview: 'previews/deutsch.webp' },
          { name: 'esperanto', blurb: 'Deck: Esperanto, with audio.', repo: 'prsnlanki/esperanto', preview: 'previews/esperanto.webp' },
        ],
      },
      {
        name: 'Pedagogy', blurb: 'How to teach and learn.',
        children: [
          { name: 'higher-dimensions', blurb: 'Browser course: 4D first, with projections, slices and nets beside the math.', repo: 'instructional-pages/higher-dimensions', site: 'https://instructional-pages.github.io/higher-dimensions/', preview: 'previews/higher-dimensions.webp' },
          { name: 'quantum-zeno-effect', blurb: 'Browser course: a Bloch-sphere simulation of measurement freezing a state.', repo: 'instructional-pages/quantum-zeno-effect', site: 'https://instructional-pages.github.io/quantum-zeno-effect/', preview: 'previews/quantum-zeno-effect.webp' },
          { name: 'panthera-tigris', blurb: 'Browser course: an in-depth, interactive look at the tiger.', repo: 'instructional-pages/panthera-tigris', site: 'https://instructional-pages.github.io/panthera-tigris/', preview: 'previews/panthera-tigris.webp' },
          { name: 'freeCodeCamp', blurb: 'The 139 projects of my freeCodeCamp full-stack path.', repo: 'ntfifwyb/freeCodeCamp', preview: 'previews/freecodecamp.webp' },
        ],
      },
    ],
  },
  {
    cell: '+x', name: 'Building', blurb: 'Tools and optimization.',
    children: [
      {
        name: 'Tools', blurb: 'Small programs that do one job.',
        children: [
          { name: 'screen-lighting-control', blurb: 'A tiny Windows dimmer with colour temperature.', repo: 'verticillum/screen-lighting-control', preview: 'previews/screen-lighting-control.webp' },
          { name: 'project-backlog', blurb: 'Projects not started yet, one brief each.', repo: 'ntfifwyb/project-backlog', preview: 'previews/project-backlog.webp' },
          { name: 'portfolio-website', blurb: 'This site: a hand-written 4D tesseract.', repo: 'ntfifwyb/portfolio-website', preview: 'previews/portfolio-website.webp' },
        ],
      },
      {
        name: 'Optimization', blurb: 'Making things faster and smaller.',
        children: [
          { name: 'nfsh', blurb: 'A new, much faster engine for Need for Speed: Heat, in Rust.', repo: 'cmprssd/nfsh', preview: 'previews/nfsh.webp' },
          { name: 'swjkja', blurb: 'A faster Rust engine for Jedi Academy, from its released source.', repo: 'cmprssd/swjkja', preview: 'previews/swjkja.webp' },
          { name: 'inpdcmprssr', blurb: 'In-place decompressor: needs no room for both archive and files.', repo: 'cmprssd/inpdcmprssr', preview: 'previews/inpdcmprssr.webp' },
        ],
      },
    ],
  },
  {
    cell: '-y', name: 'Play', blurb: 'Games.',
    children: [
      {
        name: 'Games', blurb: 'Games I made.',
        children: [
          { name: 'Ituzaingó Studio', blurb: 'My game studio.', repo: 'ituzaingostudio', preview: 'previews/ituzaingo-studio.webp' },
        ],
      },
    ],
  },
  {
    cell: '+y', name: 'Society', blurb: 'Entrepreneurship and bureaucracy.',
    children: [
      { name: 'Entrepreneurship', blurb: 'Starting things.' },
      { name: 'Bureaucracy', blurb: 'Making paperwork less painful.' },
    ],
  },
  {
    cell: '-z', name: 'Research', blurb: 'Machine learning and mathematics.',
    children: [
      { name: 'ML', blurb: 'Machine learning.' },
      { name: 'Math', blurb: 'Mathematics.' },
    ],
  },
  { cell: '+z', name: 'Security', blurb: 'Coming soon.' },
];

export const ROOT = { name: 'All areas', children: AREAS };
