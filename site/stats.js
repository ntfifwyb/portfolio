// The stats at the bottom of the home page: first this site (its size and load, measured
// in the visitor's browser), then how it was made (a devstats snapshot, site/devstats.js).
// They are compressed like the rest of the page and unfurl when the reading line slides
// down to them. Pure and tested under `node --test`; main.js does the DOM.
import DEV from './devstats.js';

// What the browser fetched for this visit: `entries` are the navigation and resource
// timing entries, `origin` this site's. Sizes are as sent (compressed), cached or not.
export function siteNumbers(entries, origin) {
  const nav = entries.find((e) => e.entryType === 'navigation');
  const files = entries.filter((e) => e.entryType === 'navigation' || e.entryType === 'resource');
  return {
    bytes: files.reduce((n, e) => n + (e.encodedBodySize || e.transferSize || 0), 0),
    files: files.length,
    outside: files.filter((e) => { try { return new URL(e.name).origin !== origin; } catch { return false; } }).length,
    ms: nav ? Math.round(nav.loadEventEnd || nav.domContentLoadedEventEnd || nav.duration) : null,
  };
}

// The stats as page blocks (as unfurl.js's pageBlocks): a heading, then one line per
// number. `site` is siteNumbers' result plus `letters` (on the page), `literals` and
// `copies` (what LZ77 made of them); `n` formats a number in the page's language.
export function statBlocks(site, t, n, dev = DEV) {
  const line = (label, value) => ({ kind: 'stat', runs: [{ text: `${label}: ${value}` }] });
  const pct = (x) => `${n(Math.round(x * 1000) / 10)} %`;
  const blocks = [
    { kind: 'area', runs: [{ text: t('This site') }] },
    line(t('Size'), `${n(Math.round(site.bytes / 100) / 10)} KB, ${n(site.files)} ${t('files')}`),
  ];
  if (site.ms !== null) blocks.push(line(t('Loaded in'), `${n(site.ms)} ms`));
  blocks.push(
    line(t('Requests to other sites'), n(site.outside)),
    line(t('Letters on this page'), `${n(site.letters)}, ${t('sent as')} ${n(site.literals)} ${t('letters and')} ${n(site.copies)} ${t('copies')}`),
  );
  if (!dev) return blocks;
  blocks.push(
    { kind: 'area', runs: [{ text: t('How it was made') }] },
    { kind: 'stat note', runs: [{ text: `${t('All-time numbers from devstats, my stats tool for Claude Code, GitHub and git, as of')} ${dev.date}.` }] },
    line(t('Claude Code sessions'), `${n(dev.sessions)}, ${n(dev.hours)} h ${t('active')}, ${n(dev.turns)} ${t('turns')}`),
    line(t('Output tokens'), n(dev.output)),
    line(t('Cache hit rate'), pct(dev.cacheHit)),
    line(t('Pull requests'), `${n(dev.prsOpened)} ${t('opened')}, ${n(dev.prsMerged)} ${t('merged')}`),
    line(t('Commits on GitHub'), n(dev.ghCommits)),
    line(t('Lines of code'), `+${n(dev.added)} −${n(dev.removed)}, ${t('in')} ${n(dev.repos)} ${t('repos')}`),
    line(t('Local CI runs'), `${n(dev.ciRuns)}, ${pct(dev.ciPass)} ${t('passed')}`),
    line(t('Autopilot sessions'), n(dev.autopilot)),
    line(t('Projects started'), n(dev.started)),
  );
  return blocks;
}
