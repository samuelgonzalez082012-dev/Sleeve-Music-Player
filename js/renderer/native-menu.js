(() => {
  const bar = document.getElementById('sleeveMenuBar');
  if (!bar) return;
  const groups = Array.from(bar.querySelectorAll('.sleeve-menu-group'));
  const triggers = groups.map(group => group.querySelector('.sleeve-menu-trigger'));
  const closeMenus = (restoreFocus = false) => {
    groups.forEach(group => {
      const trigger = group.querySelector('.sleeve-menu-trigger');
      const popup = group.querySelector('.sleeve-menu-popover');
      popup.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    });
    if (restoreFocus) bar.querySelector('.sleeve-menu-trigger[aria-expanded="true"]')?.focus();
  };
  const openMenu = (group) => {
    closeMenus();
    const trigger = group.querySelector('.sleeve-menu-trigger');
    group.querySelector('.sleeve-menu-popover').hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
  };
  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => {
      const group = groups[index];
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      closeMenus();
      if (!isOpen) openMenu(group);
    });
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openMenu(groups[index]);
        groups[index].querySelector('[role="menu"] button:not([hidden])')?.focus();
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        triggers[(index + (event.key === 'ArrowRight' ? 1 : -1) + triggers.length) % triggers.length].focus();
      }
    });
  });
  bar.querySelectorAll('[role="menu"]').forEach(menu => {
    menu.addEventListener('keydown', event => {
      const items = Array.from(menu.querySelectorAll('button:not([hidden])'));
      const index = items.indexOf(document.activeElement);
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenus();
        menu.closest('.sleeve-menu-group')?.querySelector('.sleeve-menu-trigger')?.focus();
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
      } else if (event.key === 'Tab') closeMenus();
    });
  });
  document.addEventListener('pointerdown', event => {
    if (!bar.contains(event.target)) closeMenus();
  });
  bar.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    const localAction = button.dataset.localAction;
    const menuAction = button.dataset.menuAction;
    if (!localAction && !menuAction) return;
    closeMenus();
    if (localAction === 'add-media') document.getElementById('addBtn')?.click();
    else if (localAction === 'add-folder') document.getElementById('addFolderBtn')?.click();
    else if (menuAction) {
      try { await window.electronAPI?.runWindowMenuAction(menuAction); }
      catch (error) { console.error('[Sleeve menu] Action failed:', error); }
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') { closeMenus(); return; }
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    const map = {o:'add-media', z:event.shiftKey ? 'redo' : 'undo', y:'redo', x:'cut', c:'copy', v:'paste', a:'select-all', r:'reload', '0':'zoom-reset', '+':'zoom-in', '=':'zoom-in', '-':'zoom-out'};
    const action = map[key];
    if (!action) return;
    event.preventDefault();
    if (action === 'add-media') document.getElementById('addBtn')?.click();
    else window.electronAPI?.runWindowMenuAction(action).catch(error => console.error('[Sleeve menu] Shortcut failed:', error));
  });

  const maximizeButton = document.getElementById('sleeveMaximizeButton');
  const syncWindowState = (state) => {
    if (!maximizeButton || !state) return;
    const maximized = Boolean(state.isMaximized);
    maximizeButton.dataset.maximized = String(maximized);
    maximizeButton.setAttribute('aria-pressed', String(maximized));
    maximizeButton.setAttribute('aria-label', maximized ? 'Restore' : 'Maximize');
    maximizeButton.title = maximized ? 'Restore' : 'Maximize';
  };
  window.electronAPI?.getWindowState()
    .then(syncWindowState)
    .catch(error => console.warn('[Sleeve window] Could not read window state:', error));
  window.electronAPI?.onWindowStateChanged(syncWindowState);

  // The frameless window uses this draggable region in place of the OS title bar.
  // Double-clicking empty title-bar space keeps the familiar maximize/restore gesture.
  bar.addEventListener('dblclick', event => {
    if (event.target.closest('.sleeve-menu-groups, .sleeve-window-controls, button, a, input')) return;
    window.electronAPI?.runWindowMenuAction('toggle-maximize')
      .catch(error => console.error('[Sleeve window] Could not toggle maximize:', error));
  });
})();
