// The skills page's data: what the public projects are built with, drafted from their
// GitHub languages and manifests (Cargo.toml, package.json) and READMEs. Hand-edited.
// `used` names projects from areas.js (by `name`); a test checks each exists, so every
// skill points at the work that shows it. Public projects only.

export const SKILLS = [
  {
    name: 'Languages',
    items: [
      { name: 'Rust', line: 'Game engines, a Windows dimmer, a decompressor crate and CLI.', used: ['nfsh', 'swjkja', 'screen-lighting-control', 'inpdcmprssr'] },
      { name: 'TypeScript', line: 'Interactive browser courses with simulations.', used: ['higher-dimensions', 'quantum-zeno-effect', 'panthera-tigris'] },
      { name: 'Python', line: 'Anki add-ons, deck builders and engine tooling.', used: ['ink', 'psittacus', 'anki-setup', 'mathematics', 'nfsh'] },
      { name: 'JavaScript', line: 'Plain ES modules, no framework: this site and the freeCodeCamp projects.', used: ['portfolio-website', 'freeCodeCamp', 'ink'] },
      { name: 'HTML and CSS', line: 'Hand-written pages and themes.', used: ['portfolio-website', 'freeCodeCamp', 'ink', 'panthera-tigris'] },
      { name: 'WGSL', line: 'GPU shaders for the engines.', used: ['nfsh', 'swjkja'] },
      { name: 'Shell and PowerShell', line: 'Build, check and release scripts.', used: ['screen-lighting-control', 'inpdcmprssr', 'anki-setup', 'portfolio-website'] },
    ],
  },
  {
    name: 'Graphics and systems',
    items: [
      { name: 'Vulkan', line: 'A renderer written from scratch (ash, gpu-allocator, naga).', used: ['nfsh'] },
      { name: 'Game file formats', line: 'Reading a game\'s archives and assets from the player\'s own copy.', used: ['nfsh'] },
      { name: 'Windows API', line: 'Gamma ramps, DDC/CI monitor control and overlays.', used: ['screen-lighting-control'] },
      { name: 'Compression', line: 'Extracting an archive in place, freeing what was read.', used: ['inpdcmprssr'] },
      { name: '4D geometry', line: 'Rotations and projections of a tesseract, by hand.', used: ['portfolio-website', 'higher-dimensions'] },
    ],
  },
  {
    name: 'Tools',
    items: [
      { name: 'Cargo and Clippy', line: 'Workspaces, lints as errors, size-tuned release builds.', used: ['nfsh', 'inpdcmprssr', 'screen-lighting-control'] },
      { name: 'Vite and Node', line: 'Builds and the built-in test runner.', used: ['higher-dimensions', 'panthera-tigris', 'portfolio-website'] },
      { name: 'Anki', line: 'Add-ons, note types and decks with audio.', used: ['ink', 'psittacus', 'english', 'deutsch'] },
      { name: 'Neural text-to-speech', line: 'Kokoro, Piper and Edge voices, chosen per language.', used: ['psittacus'] },
      { name: 'Cloudflare Pages', line: 'Static hosting for this site.', used: ['portfolio-website'] },
      { name: 'Git and GitHub', line: 'One focused PR per change, a changelog and a tagged release for each.', used: ['portfolio-website', 'project-backlog'] },
    ],
  },
];
