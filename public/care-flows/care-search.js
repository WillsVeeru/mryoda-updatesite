/* Shared by the main site and embedded doctor pages. No clinical inference here. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MryodaCareSearch = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const normalize = value => String(value || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const emergencyPatterns = [
    /\bchest (pain|pressure|tightness|discomfort)\b/, /\bpain (in (my |the )?)?chest\b/,
    /\b(breathless(ness)?|short(ness)? of breath|difficulty (in )?breathing|trouble breathing|struggling to breathe|cannot breathe|can ?t breathe|unable to breathe)\b/,
    /\b(stroke|slurred speech|slurring (my |your |their )?words|face droop(ing)?|facial droop(ing)?|drooping face|sudden (weakness|numbness)|one sided (weakness|numbness))\b/,
    /\b(face|arm) (weakness|numbness)\b/, /\b(weakness|numbness) (on|in|down) (one|1|the left|the right|my left|my right) (side|arm)\b/,
    /\bface (is |has )?droop(ping|ing|ed)?\b/, /\b(difficulty|trouble) speaking\b/,
    /\b(can ?t|cannot|unable to) (lift|raise|move) (my |the |one |left |right )*arm\b/,
  ];
  const hasEmergencySymptoms = query => emergencyPatterns.some(pattern => pattern.test(normalize(query)));
  const emergencyMessage = 'These symptoms may need emergency care. Call 108 now or go to the nearest emergency department. Do not wait for an online appointment.';
  const emergencyStorageKey = 'mryoda:care-emergency';
  const screeningStorageKey = 'mryoda:care-screened';
  const emergencyEvent = 'care-emergency:change';
  let emergencyActive = false;
  function isEmergencyActive() {
    try { return globalThis.sessionStorage.getItem(emergencyStorageKey) === '1'; }
    catch { return emergencyActive; }
  }
  function setEmergencyActive(active) {
    emergencyActive = Boolean(active);
    try { if (active) globalThis.sessionStorage.setItem(emergencyStorageKey, '1'); else { globalThis.sessionStorage.removeItem(emergencyStorageKey); globalThis.sessionStorage.removeItem(screeningStorageKey); } } catch { /* In-memory protection remains available when storage is blocked. */ }
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(emergencyEvent));
  }
  function searchCare(query, index) {
    const q = normalize(query);
    if (hasEmergencySymptoms(q)) return { kind: 'emergency', matches: [], specialties: [], message: emergencyMessage };
    if (!q) return { kind: 'empty', matches: [], specialties: [], message: 'Enter a symptom, condition, doctor, test or medicine.' };
    const tokens = q.replace(/^dr\s+/, '').split(' ').filter(Boolean);
    const score = entry => Math.max(...[entry.label, ...(entry.aliases || [])].map((value, index) => {
      const text = normalize(value);
      if (text === q) return index === 0 ? 200 : 100;
      const words = text.split(' ');
      return tokens.every(token => words.some(word => word === token || (token.length >= 3 && word.startsWith(token)))) ? 50 + tokens.length / words.length : 0;
    }));
    const matches = index.map(entry => ({ entry, score: score(entry) })).filter(hit => hit.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label)).slice(0, 8).map(hit => hit.entry);
    const specialties = [...new Set(matches.map(entry => entry.specialty || 'General Physician'))];
    return { kind: matches.length ? 'matches' : 'fallback', matches, specialties: specialties.length ? specialties : ['General Physician'], message: matches.length ? 'Choose a matching result to continue.' : 'No exact match. A general physician is a good place to start.' };
  }
  return { searchCare, emergencyMessage, hasEmergencySymptoms, isEmergencyActive, setEmergencyActive, emergencyStorageKey, screeningStorageKey, emergencyEvent };
});
