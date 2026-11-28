// Renders the hobbies page from hobbies.js, in the skills page's shape. With no hobbies
// the page keeps the empty-state text that is already in the HTML.
import { HOBBIES } from './hobbies.js';

const el = (tag, text) => Object.assign(document.createElement(tag), text ? { textContent: text } : {});

if (HOBBIES.length) {
  const dl = el('dl');
  for (const hobby of HOBBIES) {
    const dd = el('dd', hobby.line);
    if (hobby.links?.length) {
      const small = el('small');
      hobby.links.forEach(({ label, href }, i) => small.append(i ? ', ' : '', Object.assign(el('a', label), { href })));
      dd.append(small);
    }
    dl.append(el('dt', hobby.name), dd);
  }
  const section = el('section');
  section.append(dl);
  document.getElementById('hobbies').replaceChildren(section);
}
