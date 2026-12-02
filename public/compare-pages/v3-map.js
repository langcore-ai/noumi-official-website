export function bindMap(root) {
  for (const atlas of root.querySelectorAll('[data-fit-atlas]')) {
    const filters = Array.from(atlas.querySelectorAll('[data-fit-filter]'));
    const search = atlas.querySelector('[data-fit-search]');
    const empty = atlas.querySelector('[data-fit-empty]');
    const cards = Array.from(root.querySelectorAll('[data-fit-card]'));
    const directory = root.querySelector('.fit-directory');
    let family = 'all';
    const points = Array.from(atlas.querySelectorAll('[data-fit-product]'));
    const status = atlas.querySelector('[data-fit-status]');

    function filterMap() {
      const query = search.value.trim().toLowerCase();
      let matches = 0;
      for (const point of points) {
        const match = (family === 'all' || point.dataset.fitFamily === family) && point.dataset.fitName.includes(query);
        point.hidden = !match && point.dataset.fitProduct !== 'noumi';
        if (match && point.dataset.fitProduct !== 'noumi') matches++;
      }
      for (const card of cards) {
        card.hidden = !(family === 'all' || card.dataset.fitFamily === family) || !card.dataset.fitName.includes(query);
      }
      if (directory) directory.hidden = matches === 0;
      empty.hidden = matches > 0 || query === 'noumi';
      status.textContent = `${matches} matching ${matches === 1 ? 'product' : 'products'}. Noumi remains visible for comparison.`;
    }

    for (const filter of filters) {
      filter.addEventListener('click', () => {
        family = filter.dataset.fitFilter;
        for (const button of filters) button.setAttribute('aria-pressed', String(button === filter));
        filterMap();
      });
    }
    search.addEventListener('input', filterMap);
    atlas.querySelector('[data-fit-reset]').addEventListener('click', () => {
      search.value = '';
      family = 'all';
      for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.fitFilter === 'all'));
      filterMap();
      search.focus();
    });
    filterMap();
  }
}
