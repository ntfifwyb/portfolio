// The tesseract's 8 top cells. Hand-edited; projects and groups come later.
// `cell` is a cell id from tesseract.js: -w is the inner cube, +w the outer cube.

export const AREAS = [
  { cell: '-w', name: 'AI', blurb: 'The core: AI runs through every other area.' },
  { cell: '+w', name: 'Workflow', blurb: 'How I build: backlog, handoff, autopilot, local CI.' },
  { cell: '-x', name: 'Learning', blurb: 'Anki and pedagogy.' },
  { cell: '+x', name: 'Building', blurb: 'Tools and optimization.' },
  { cell: '-y', name: 'Play', blurb: 'Games.' },
  { cell: '+y', name: 'Society', blurb: 'Entrepreneurship and bureaucracy.' },
  { cell: '-z', name: 'Research', blurb: 'Machine learning and mathematics.' },
  { cell: '+z', name: 'Security', blurb: 'Coming soon.' },
];
