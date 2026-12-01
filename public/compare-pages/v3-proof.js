function selectPane(group, id) {
  group.classList.add('pf-ready');
  for (const button of group.querySelectorAll('[data-pf-pick]')) {
    button.setAttribute('aria-pressed', String(button.dataset.pfPick === id));
  }
  for (const pane of group.querySelectorAll('[data-pf-pane], [data-pf-copy]')) {
    pane.hidden = (pane.dataset.pfPane ?? pane.dataset.pfCopy) !== id;
  }
}

function openPreview(root, source) {
  const original = source.querySelector('img');
  let dialog = root.querySelector('.pf-zoom-dialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.className = 'pf-zoom-dialog';
    dialog.setAttribute('aria-label', 'Document preview');
    dialog.innerHTML = '<div class="pf-zoom-toolbar"><button type="button" data-pf-scale aria-pressed="false">Actual size</button><form method="dialog"><button type="submit" autofocus>Close</button></form></div><div class="pf-zoom-canvas"><img alt=""></div>';
    root.append(dialog);
    dialog.querySelector('[data-pf-scale]').addEventListener('click', event => {
      const actual = dialog.dataset.scale !== 'actual';
      dialog.dataset.scale = actual ? 'actual' : 'fit';
      event.currentTarget.setAttribute('aria-pressed', String(actual));
      event.currentTarget.textContent = actual ? 'Fit to screen' : 'Actual size';
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }
  dialog.dataset.scale = 'fit';
  const toggle = dialog.querySelector('[data-pf-scale]');
  toggle.textContent = 'Actual size';
  toggle.setAttribute('aria-pressed','false');
  const image = dialog.querySelector('img');
  image.src = original.currentSrc || original.src;
  image.alt = original.alt;
  dialog.showModal();
}

function alignReadingPane(pair) {
  const reader = pair.querySelector('.pg-reader');
  const active = reader.querySelector('[data-current]');
  if (reader.clientHeight && active) {
    const viewport = reader.getBoundingClientRect();
    const block = active.getBoundingClientRect();
    const marker = pair.querySelector('[data-pg-anchor][aria-pressed=true]').getBoundingClientRect();
    const sideBySide = !matchMedia('(max-width:720px)').matches;
    const offset = sideBySide ? marker.top + marker.height / 2 - viewport.top - block.height / 2 : 10;
    const inset = Math.max(10, Math.min(offset, reader.clientHeight - block.height - 10));
    reader.scrollTop += block.top - viewport.top - inset;
  }
}

function selectRegion(pair, index, align = true) {
  const buttons = Array.from(pair.querySelectorAll('[data-pg-anchor]'));
  const button = buttons[index];
  for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
  const result = pair.querySelector('[data-pg-result="' + index + '"]');
  for (const block of pair.querySelectorAll('[data-pg-result]')) block.toggleAttribute('data-current', block === result);
  for (const lens of pair.querySelectorAll('[data-pg-lens]')) lens.hidden = Number(lens.dataset.pgLens) !== index;
  pair.querySelector('[data-pg-count]').textContent = (index + 1) + ' / ' + buttons.length;
  pair.querySelector('[data-pg-name]').textContent = button.getAttribute('aria-label');
  pair.querySelector('[data-pg-path]').textContent = button.getAttribute('aria-label');
  delete pair.dataset.pinnedPart;
  highlightPart(pair, null);
  if (align) alignReadingPane(pair);
}

function highlightPart(pair, part) {
  for (const element of pair.querySelectorAll('[data-detail-active]')) element.removeAttribute('data-detail-active');
  for (const button of pair.querySelectorAll('[data-pg-part][aria-pressed=true], .pg-row-pick[aria-pressed=true]')) button.setAttribute('aria-pressed', 'false');
  if (part == null) return;
  const hit = pair.querySelector('.pg-crop:not([hidden]) [data-pg-part="' + part + '"]');
  const row = pair.querySelector('[data-current] [data-pg-row="' + part + '"]');
  if (hit && row) {
    hit.setAttribute('data-detail-active', '');
    row.setAttribute('data-detail-active', '');
    const pressed = String(pair.dataset.pinnedPart === part);
    hit.setAttribute('aria-pressed', pressed);
    row.querySelector('.pg-row-pick').setAttribute('aria-pressed', pressed);
  }
}

export function bindProof(root) {
  const visible = () => root.querySelector('.pg-pair:not([hidden])');
  const initial = visible();
  if (initial) {
    alignReadingPane(initial);
    document.fonts.ready.then(() => {
      if (visible() === initial && !initial.dataset.interacted) alignReadingPane(initial);
    });
  }
  for (const name of ['pointerover', 'pointerout', 'focusin', 'focusout']) {
    root.addEventListener(name, event => {
      const target = event.target.closest('.pg-crop:not([hidden]) [data-pg-part], [data-current] [data-pg-row]');
      if (!target || target.contains(event.relatedTarget)) return;
      const pair = target.closest('.pg-pair');
      const part = target.dataset.pgPart ?? target.dataset.pgRow;
      highlightPart(pair, name.endsWith('out') ? pair.dataset.pinnedPart : part);
    });
  }
  root.addEventListener('click', event => {
    const pick = event.target.closest('[data-pf-pick]');
    if (pick) {
      const group = pick.closest('[data-pf-switch]');
      selectPane(group, pick.dataset.pfPick);
      const pane = group.querySelector('.pg-pair:not([hidden])');
      if (pane) alignReadingPane(pane);
    }
    const part = event.target.closest('[data-pg-part], [data-pg-row]');
    if (part) {
      const pair = part.closest('.pg-pair');
      const owner = part.closest('[data-pg-result]');
      if (owner && !owner.hasAttribute('data-current')) selectRegion(pair, Number(owner.dataset.pgResult), false);
      const index = part.dataset.pgPart ?? part.dataset.pgRow;
      if (pair.dataset.pinnedPart === index) delete pair.dataset.pinnedPart;
      else pair.dataset.pinnedPart = index;
      highlightPart(pair, pair.dataset.pinnedPart);
    }
    const anchor = event.target.closest('[data-pg-anchor], [data-pg-step], [data-pg-read]');
    if (anchor) {
      const pair = anchor.closest('.pg-pair');
      pair.dataset.interacted = 'true';
      const buttons = Array.from(pair.querySelectorAll('[data-pg-anchor]'));
      const current = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
      const next = anchor.hasAttribute('data-pg-step')
        ? (current + Number(anchor.dataset.pgStep) + buttons.length) % buttons.length
        : Number(anchor.dataset.pgAnchor ?? anchor.dataset.pgRead);
      selectRegion(pair, next, !anchor.hasAttribute('data-pg-read'));
    }

    const page = event.target.closest('[data-pf-frame-step]');
    if (page) {
      const group = page.closest('[data-pf-frame-group]');
      group.classList.add('pf-ready');
      const frames = Array.from(group.querySelectorAll('[data-pf-frame]'));
      const current = frames.findIndex(frame => !frame.hidden);
      const next = (current + Number(page.dataset.pfFrameStep) + frames.length) % frames.length;
      for (const frame of frames) frame.hidden = frame !== frames[next];
      group.querySelector('[data-pf-caption]').textContent = frames[next].dataset.pfLabel;
    }

    const zoom = event.target.closest('[data-pf-zoom]');
    if (zoom) openPreview(root instanceof Document ? root.body : root, zoom);
  });
}
