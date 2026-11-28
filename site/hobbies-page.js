// Renders the hobbies page from hobbies.js, in the skills page's shape. With no hobbies
// the page keeps the empty-state text that is already in the HTML.
import { HOBBIES } from './hobbies.js';
import { initLang, t } from './i18n.js';

const el = (tag, text) => Object.assign(document.createElement(tag), text ? { textContent: text } : {});

function render() {
  if (!HOBBIES.length) return;
  const dl = el('dl');
  for (const hobby of HOBBIES) {
    const dd = el('dd', t(hobby.line));
    if (hobby.links?.length) {
      const small = el('small');
      hobby.links.forEach(({ label, href }, i) => small.append(i ? ', ' : '', Object.assign(el('a', t(label)), { href })));
      dd.append(small);
    }
    dl.append(el('dt', t(hobby.name)), dd);
  }
  const section = el('section');
  section.append(dl);
  document.getElementById('hobbies').replaceChildren(section);
}

initLang(render);
render();
