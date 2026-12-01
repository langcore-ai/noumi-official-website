
function showTab(group, next, focus) {
  const tabs = [...group.querySelectorAll('[data-vp-tab]')];
  const panels = [...group.querySelectorAll('[data-vp-panel]')];
  tabs.forEach((tab, index) => {
    const selected = index === next;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const panel = panels[index];
    panel.hidden = !selected;
    panel.classList.toggle('vp-enter', selected);
  });
  if (focus) tabs[next].focus();
}

function bindTabs(group) {
  const tabs = [...group.querySelectorAll('[data-vp-tab]')];
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showTab(group, index, false));
    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown': next = (index + 1) % tabs.length; break;
        case 'ArrowLeft':
        case 'ArrowUp': next = (index - 1 + tabs.length) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      showTab(group, next, true);
    });
  });
}

function bindPreview(scene) {
  const dialog = scene.querySelector('.vp-dialog');
  const preview = dialog.querySelector('[data-vp-enlarged-image]');
  const label = dialog.querySelector('[data-vp-enlarged-title]');
  let opener;
  scene.querySelectorAll('[data-vp-zoom]').forEach(button => {
    button.addEventListener('click', () => {
      const panel = button.closest('[data-vp-panel]');
      const image = panel.querySelector('.vp-document img, .vp-source-zoom img');
      if (!image) return;
      opener = button;
      preview.src = image.currentSrc || image.src;
      preview.alt = image.alt;
      label.textContent = panel.querySelector('.vp-reader-heading strong, .vp-source header strong').textContent;
      dialog.showModal();
      dialog.querySelector('.vp-dialog-scroll').scrollTo(0, 0);
    });
  });
  dialog.querySelector('[data-vp-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => { opener?.focus(); });
}

export function bindProject(root) {
  root.querySelectorAll('[data-vp-scene]').forEach(scene => {
    scene.querySelectorAll('[data-vp-tabs]').forEach(bindTabs);
    bindPreview(scene);
  });
}
