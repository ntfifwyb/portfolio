// Renders the skills page from skills.js: each skill with its line and the projects
// that use it, linked like the main page's project list.
import { SKILLS } from './skills.js';
import { ROOT } from './areas.js';
import { projects, linkOf } from './tree.js';
import { initLang, t } from './i18n.js';

const byName = new Map(projects(ROOT).map((p) => [p.name, p]));
const el = (tag, text) => Object.assign(document.createElement(tag), text ? { textContent: text } : {});
const out = document.getElementById('skills');

function render() {
  out.replaceChildren();
  for (const group of SKILLS) {
    const section = el('section');
    section.append(el('h2', t(group.name)));
    const dl = el('dl');
    for (const skill of group.items) {
      const dd = el('dd', t(skill.line));
      const used = el('small', `${t('in')} `);
      skill.used.forEach((name, i) => {
        const p = byName.get(name);
        const href = p && linkOf(p);
        const item = href ? Object.assign(el('a', name), { href }) : el('span', name);
        used.append(i ? ', ' : '', item);
      });
      dd.append(used);
      dl.append(el('dt', t(skill.name)), dd);
    }
    section.append(dl);
    out.append(section);
  }
}

initLang(render);
render();
