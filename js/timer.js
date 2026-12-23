import { saveFocusMinutes } from "./storage.js";

export function createFocusTimer({ onTick, onComplete }) {
  let duration = 25 * 60;
  let remaining = duration;
  let interval = null;
  let running = false;

  const format = seconds => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const emit = () => onTick(format(remaining), running);

  function setDuration(minutes) {
    pause();
    duration = minutes * 60;
    remaining = duration;
    emit();
  }
  function pause() {
    if (interval) clearInterval(interval);
    interval = null;
    running = false;
    emit();
  }
  function start() {
    if (running) return;
    if (remaining <= 0) remaining = duration;
    running = true;
    emit();
    interval = setInterval(() => {
      remaining -= 1;
      emit();
      if (remaining <= 0) {
        pause();
        saveFocusMinutes(Number(localStorage.getItem("focus-flow.focus.v1") || 0) + Math.round(duration / 60));
        onComplete(Math.round(duration / 60));
      }
    }, 1000);
  }
  function reset() {
    pause();
    remaining = duration;
    emit();
  }
  emit();
  return { start, pause, reset, setDuration, isRunning: () => running };
}
