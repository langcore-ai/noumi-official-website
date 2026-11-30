import { bindMap } from '/compare-pages/v3-map.js';
import { bindProject } from '/compare-pages/v3-project.js';
import { bindProof } from '/compare-pages/v3-proof.js';

const mounted = new WeakSet();

export function mountCompare(root) {
  if (mounted.has(root)) return;
  mounted.add(root);

  const menu = root.querySelector('.ed-menu-btn');
  const links = root.querySelector('#ed-nav-links');
  if (menu && links) {
    function toggleMenu(open) {
      links.toggleAttribute('data-open', open);
      menu.setAttribute('aria-expanded', String(open));
    }
    menu.addEventListener('click', () => toggleMenu(!links.hasAttribute('data-open')));
    root.addEventListener('keydown', event => {
      if (event.key === 'Escape' && links.hasAttribute('data-open')) {
        toggleMenu(false);
        menu.focus();
      }
    });
  }

  root.querySelectorAll('.ed-table-scroll, .pf-register').forEach(region => {
    region.addEventListener('keydown', event => {
      if (event.target !== region || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      region.scrollBy({
        left: event.key === 'ArrowRight' ? 200 : -200,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    });
  });

  bindMap(root);
  bindProject(root);
  bindProof(root);
}
