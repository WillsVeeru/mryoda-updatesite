/* Runs before app.js on every doctor-flow page, including direct booking URLs. */
(() => {
  const api = window.MryodaCareSearch;
  const page = Number(document.body.dataset.page);
  const root = document.querySelector('main');
  if (!root || page > 8) return;
  const searchPage = page === 0 || page === 1;
  const bookingPage = page >= 2 && page <= 6;
  // Existing appointment and confirmation screens are read-only records.
  // The emergency notice and booking block belong only to search and new booking.
  if (!searchPage && !bookingPage) return;
  const notesEmergencyKey = 'mryoda:care-notes-emergency';
  if (page === 5 || page === 6) {
    try { if (sessionStorage.getItem(notesEmergencyKey) === '1') { location.replace('appointment-booking.html'); return; } } catch { /* The appointment page still checks notes before continuing. */ }
  }
  const params = new URLSearchParams(location.search);
  if (bookingPage && params.get('screen') === '1') {
    try { sessionStorage.removeItem(api.screeningStorageKey); } catch { /* Current page still requires screening below. */ }
  }
  if (['q', 'symptoms', 'concern', 'reason'].some(key => api.hasEmergencySymptoms(params.get(key)))) api.setEmergencyActive(true);
  const notice = document.createElement('aside');
  notice.id = 'careEmergencyNotice';
  notice.className = 'care-emergency-notice';
  notice.dataset.careEmergencyNotice = '';
  root.before(notice);
  const screen = document.createElement('dialog');
  if (bookingPage) {
    screen.className = 'care-emergency-screen';
    screen.setAttribute('aria-labelledby', 'careEmergencyScreenTitle');
    screen.setAttribute('aria-describedby', 'careEmergencyScreenQuestion');
    screen.setAttribute('aria-modal', 'true');
    screen.innerHTML = '<span class="care-emergency-screen-label">BEFORE YOU CONTINUE</span><h1 id="careEmergencyScreenTitle">A quick safety check</h1><p id="careEmergencyScreenQuestion">Are you currently experiencing chest pain, breathlessness, or stroke signs such as face drooping, arm weakness, or slurred speech?</p><div class="care-emergency-screen-actions"><button type="button" data-care-screen="yes">Yes</button><button type="button" data-care-screen="unsure">Not sure</button><button type="button" data-care-screen="no">No, none of these</button></div>';
    root.before(screen);
    screen.addEventListener('cancel', event => event.preventDefault());
    screen.addEventListener('click', event => {
      const choice = event.target.closest('[data-care-screen]')?.dataset.careScreen;
      if (!choice) return;
      if (choice === 'no') {
        try { sessionStorage.setItem(api.screeningStorageKey, '1'); } catch { /* Keep current-page answer. */ }
        screened = true;
        sync();
      } else api.setEmergencyActive(true);
    });
  }
  let screened = false;
  let previouslyActive = false;
  const updateAppointmentNotes = () => {
    if (page !== 4) return false;
    const field = root.querySelector('textarea');
    const next = root.querySelector('#next');
    if (!field || !next) return false;
    field.required = true;
    const value = field.value.trim();
    let hint = root.querySelector('#careNotesRequired');
    if (!hint) {
      hint = document.createElement('p');
      hint.id = 'careNotesRequired';
      hint.className = 'care-notes-required';
      hint.textContent = 'Enter your symptoms, concern, or what you want reviewed in your report to continue.';
      field.closest('label').after(hint);
      field.setAttribute('aria-describedby', hint.id);
    }
    hint.hidden = !!value;
    const redFlag = api.hasEmergencySymptoms(value);
    let flagged = false;
    try {
      flagged = sessionStorage.getItem(notesEmergencyKey) === '1';
      if (redFlag) { sessionStorage.setItem(notesEmergencyKey, '1'); flagged = true; }
      else if (value && flagged) { sessionStorage.removeItem(notesEmergencyKey); flagged = false; }
    } catch { flagged = redFlag; }
    let inline = root.querySelector('#careNotesEmergency');
    if (!inline) {
      inline = document.createElement('aside');
      inline.id = 'careNotesEmergency';
      inline.className = 'care-notes-emergency';
      inline.setAttribute('role', 'alert');
      inline.innerHTML = `<strong>Seek emergency care now</strong><p>${api.emergencyMessage}</p><a class="btn" href="tel:108">Call 108</a>`;
      field.closest('label').after(inline);
    }
    inline.hidden = !flagged;
    const slotReady = root.querySelector('#bookingMode')?.value === 'Priority' || !!root.querySelector('[name="bookingSlot"]:checked:not(:disabled)');
    next.disabled = flagged || !value || !slotReady;
    return flagged;
  };
  const sync = () => {
    const active = api.isEmergencyActive();
    const cleared = screened || (() => { try { return sessionStorage.getItem(api.screeningStorageKey) === '1'; } catch { return false; } })();
    // The native site owns the notice when it hosts this flow. Standalone
    // search pages place their own notice immediately after the hero.
    let hostedNotice = false;
    try { hostedNotice = window.parent !== window && window.parent.location.pathname.startsWith('/find-doctors'); } catch { /* Keep the standalone notice for unrelated hosts. */ }
    notice.hidden = hostedNotice || (bookingPage && !active);
    if (searchPage) {
      const hero = root.querySelector('.hero');
      if (hero && hero.nextElementSibling !== notice) hero.after(notice);
    }
    notice.setAttribute('role', active ? 'alert' : 'note');
    notice.innerHTML = `<strong>${active ? 'Seek emergency care now' : 'Chest pain, breathlessness or stroke signs?'}</strong><p>${active ? api.emergencyMessage : 'Face drooping, arm weakness or slurred speech may be stroke signs. Call 108 or go to the nearest emergency department. Do not wait for an online appointment.'}</p><a class="btn" href="tel:108">Call 108</a>${active ? '<a href="/find-doctors/#specialties-heading" data-care-different-concern>Browse specialties for a different concern</a>' + (searchPage ? '<p>Or edit your search and select Find doctors.</p>' : '') : ''}`;
    if (bookingPage) {
      if (active || cleared) {
        if (screen.open) screen.close();
      } else if (!screen.open) screen.showModal();
    }
    root.hidden = bookingPage && (active || !cleared);
    root.inert = bookingPage && (active || !cleared);
    const results = document.getElementById('careSearchResults');
    if (results) results.hidden = active;
    if (searchPage) for (const section of root.children) {
      if (section === notice) continue;
      const block = active && !section.querySelector('#q');
      if (block) { section.hidden = true; section.inert = true; section.dataset.emergencyHidden = 'true'; }
      else if (section.dataset.emergencyHidden) { section.hidden = false; section.inert = false; delete section.dataset.emergencyHidden; }
    }
    if (active && !previouslyActive) notice.scrollIntoView({ block: 'center' });
    previouslyActive = active;
    updateAppointmentNotes();
  };
  // Capture before inline handlers can select a provider, continue, or pay.
  document.addEventListener('click', event => {
    if (event.target.closest('[data-care-different-concern]')) api.setEmergencyActive(false);
    const control = event.target.closest('a,button,input,select,textarea');
    if (page === 4 && control?.id === 'next' && root.contains(control)) {
      const flagged = updateAppointmentNotes();
      if (flagged || !root.querySelector('textarea')?.value.trim()) { event.preventDefault(); event.stopImmediatePropagation(); if (!flagged) root.querySelector('textarea')?.focus(); return; }
    }
    if (!api.isEmergencyActive() || (!searchPage && !bookingPage) || !control || !root.contains(control)) return;
    if (notice.contains(control)) return;
    if (searchPage && (control.id === 'q' || control.id === 'find' || control.closest('.search-panel'))) return;
    event.preventDefault(); event.stopImmediatePropagation(); sync();
  }, true);
  document.addEventListener('submit', event => {
    if (bookingPage && root.contains(event.target) && ((page === 4 && (updateAppointmentNotes() || !root.querySelector('textarea')?.value.trim())) || api.isEmergencyActive())) { event.preventDefault(); event.stopImmediatePropagation(); sync(); }
  }, true);
  document.addEventListener('input', event => {
    if (page === 4 && event.target.matches('main textarea')) updateAppointmentNotes();
  }, true);
  document.addEventListener('change', () => { if (page === 4) queueMicrotask(updateAppointmentNotes); });
  window.addEventListener(api.emergencyEvent, sync);
  window.addEventListener('storage', event => { if (event.key === api.emergencyStorageKey || event.key === null) sync(); });
  window.addEventListener('pageshow', sync);
  new MutationObserver(sync).observe(root, { childList: true });
  sync();
})();
