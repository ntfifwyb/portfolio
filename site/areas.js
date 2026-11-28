// The tesseract's tree: 8 top areas, each opening into a tesseract of its groups
// (projects come later). Hand-edited. `cell` is a cell id from tesseract.js
// (-w the inner cube, +w the outer cube); children without one take the free cells
// in CELL_ORDER (tree.js). A node holds at most 8 children: nest deeper for more.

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
      { name: 'Anki', blurb: 'Spaced-repetition decks and tools.' },
      { name: 'Pedagogy', blurb: 'How to teach and learn.' },
    ],
  },
  {
    cell: '+x', name: 'Building', blurb: 'Tools and optimization.',
    children: [
      { name: 'Tools', blurb: 'Small programs that do one job.' },
      { name: 'Optimization', blurb: 'Making things faster and smaller.' },
    ],
  },
  {
    cell: '-y', name: 'Play', blurb: 'Games.',
    children: [{ name: 'Games', blurb: 'Games I made.' }],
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
