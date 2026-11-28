// Languages: English is the source; site/lang/<code>.js maps each English text to its
// draft translation. The page's static text is marked `data-i18n` (its text) or
// `data-i18n-attr="aria-label,content"` (those attributes); scripts translate the rest
// with t(). The pure parts (pickLang, translate) are tested under `node --test`.
import es from './lang/es.js';
import de from './lang/de.js';
import eo from './lang/eo.js';

export const LANGS = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'eo', name: 'Esperanto' },
];
export const TEXTS = { es, de, eo };
const CODES = LANGS.map((l) => l.code);
const STORE_KEY = 'lang';

// Which language to show: a ?lang= in the URL, else the visitor's saved choice, else
// the first of the browser's languages we have ("es-AR" counts as "es"), else English.
export function pickLang({ param, stored, preferred = [] } = {}) {
  for (const c of [param, stored]) if (CODES.includes(c)) return c;
  for (const p of preferred) {
    const c = String(p).toLowerCase().split('-')[0];
    if (CODES.includes(c)) return c;
  }
  return 'en';
}

// A text in `lang`, or the English when there is no translation (project names).
export const translate = (lang, text) => TEXTS[lang]?.[text] ?? text;

let current = 'en';
export const t = (text) => translate(current, text);

const originals = new WeakMap(); // element -> its English text and attributes

function applyStatic() {
  document.documentElement.lang = current;
  for (const el of document.querySelectorAll('[data-i18n], [data-i18n-attr]')) {
    if (!originals.has(el)) {
      const attrs = (el.dataset.i18nAttr ?? '').split(',').filter(Boolean);
      originals.set(el, {
        text: el.hasAttribute('data-i18n') ? el.textContent : null,
        attrs: attrs.map((a) => [a, el.getAttribute(a)]),
      });
    }
    const o = originals.get(el);
    if (o.text !== null) el.textContent = t(o.text);
    for (const [a, v] of o.attrs) el.setAttribute(a, t(v));
  }
}

// Sets the language, translates the static text and draws the switch into #langs.
// `rerender` redraws the page's scripted text after a switch.
export function initLang(rerender = () => {}) {
  const url = new URL(location.href);
  let stored = null;
  try { stored = localStorage.getItem(STORE_KEY); } catch { /* storage blocked */ }
  current = pickLang({ param: url.searchParams.get('lang'), stored, preferred: navigator.languages ?? [] });

  const box = document.getElementById('langs');
  const buttons = LANGS.map(({ code, name }) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: name, lang: code });
    b.addEventListener('click', () => {
      if (code === current) return;
      current = code;
      try { localStorage.setItem(STORE_KEY, code); } catch { /* storage blocked */ }
      if (url.searchParams.has('lang')) { // the saved choice rules from now on
        url.searchParams.delete('lang');
        history.replaceState(history.state, '', url);
      }
      update();
      rerender();
    });
    return b;
  });
  const update = () => {
    applyStatic();
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.lang === current)));
  };
  box?.replaceChildren(...buttons);
  update();
}
