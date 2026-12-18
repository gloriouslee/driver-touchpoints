const key = "dcx.studio.device.v1";
const makeEvent = name => ({name, notes: [], progress: {}, roles: "Presenter", leads: {}});
export function getStudio() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.events?.[saved.active]) return saved;
  } catch { /* Browser storage may be disabled. */ }
  return { active: 0, events: [makeEvent("CES · Las Vegas")] };
}
export function saveStudio(state) {
  try { localStorage.setItem(key,JSON.stringify(state)); return true; }
  catch { return false; }
}
export function addEvent(name) {
  const state = getStudio();
  state.active = state.events.length;
  state.events.push(makeEvent(name));
  return state;
}
export function countVisit(path) {
  const state = getStudio();
  const {progress} = state.events[state.active];
  progress[path] = (progress[path] || 0) + 1;
  saveStudio(state);
}
