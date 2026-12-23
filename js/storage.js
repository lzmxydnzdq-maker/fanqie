const TASKS_KEY = "focus-flow.tasks.v1";
const PROFILE_KEY = "focus-flow.profile.v1";
const FOCUS_KEY = "focus-flow.focus.v1";

export function loadTasks(fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(TASKS_KEY));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
export function saveTasks(tasks) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}
export function loadProfile() {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY)) || {}; }
  catch { return {}; }
}
export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}
export function loadFocusMinutes() {
  return Number(localStorage.getItem(FOCUS_KEY) || 0);
}
export function saveFocusMinutes(minutes) {
  localStorage.setItem(FOCUS_KEY, String(minutes));
}
