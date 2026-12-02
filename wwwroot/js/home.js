// The home screen: NEW GAME / LOAD GAME, the "are you sure?" step and the "name your pet" step.
// It knows nothing about saves or the game itself - main.js tells it what exists and hears back through callbacks.
import { cleanName } from "./pet.js";

const $ = s => document.querySelector(s);
const SUGGESTIONS = ["Mochi", "Pixel", "Bean", "Nori", "Pudding", "Biscuit", "Luna", "Tofu", "Maple", "Boba", "Miso", "Sprout", "Pepper", "Waffles"];

export function createHome({ onNewGame, onLoadGame }) {
  const root = $("#homeScreen"), app = $("#app");
  const panels = [...root.querySelectorAll("[data-panel]")];
  const loadBtn = $("#loadGameBtn"), newBtn = $("#newGameBtn"), input = $("#petNameInput");
  let info = { save: null, dead: null, best: null, checking: true };
  let busy = false;

  function panel(name) {
    panels.forEach(p => { p.hidden = p.dataset.panel !== name; });
    root.querySelector(`[data-panel="${name}"] [data-autofocus]`)?.focus();
  }

  function render() {
    const { save, dead, best, checking } = info;
    loadBtn.disabled = checking || !save || busy;
    newBtn.disabled = checking || busy;
    $("#loadInfo").textContent = checking ? "Looking for your pet..." : save ? `${save.name} · Day ${save.day} · LV ${save.level}` : "No saved game yet";
    const memorial = $("#homeMemorial");
    memorial.hidden = !dead;
    if (dead) memorial.textContent = `💔 ${dead.name} passed away on day ${dead.day}. Start a new game to adopt another pet.`;
    const bestEl = $("#homeBest");
    bestEl.hidden = !best;
    if (best) bestEl.textContent = `🏆 Longest streak: ${best.name} lived to day ${best.day}`;
    $("#confirmText").textContent = save ? `Starting a new game erases ${save.name} (day ${save.day}, level ${save.level}). This cannot be undone.` : "";
  }

  function showError(msg) { const e = $("#nameError"); e.textContent = msg; e.hidden = !msg; }

  newBtn.addEventListener("click", () => {
    if (busy) return;
    if (info.save) { panel("confirm"); return; }       // an unfinished pet exists: ask before erasing it
    showError(""); panel("name");
  });
  $("#confirmYes").addEventListener("click", () => { showError(""); input.value = ""; panel("name"); });
  $("#confirmNo").addEventListener("click", () => panel("menu"));
  $("#nameBack").addEventListener("click", () => panel("menu"));
  $("#nameRandom").addEventListener("click", () => {
    input.value = SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)];
    showError(""); input.focus();
  });
  input.addEventListener("input", () => { if (input.value.trim()) showError(""); });
  $("#nameForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (busy) return;
    const name = cleanName(input.value).slice(0, 14);
    if (!name) { showError("Please give your pet a name."); input.focus(); return; }
    busy = true; render();
    try { await onNewGame(name); } finally { busy = false; render(); }
  });
  loadBtn.addEventListener("click", async () => {
    if (loadBtn.disabled) return;
    busy = true; render();
    try { await onLoadGame(); } finally { busy = false; render(); }
  });

  return {
    /** Shows the home screen. `next` = { save, dead, best } where save/dead are { name, day, level } or null. */
    show(next) {
      info = { checking: false, save: null, dead: null, best: null, ...next };
      busy = false; input.value = "";
      render();
      root.hidden = false;
      app.toggleAttribute("inert", true); app.setAttribute("aria-hidden", "true");
      panel("menu");
      (loadBtn.disabled ? newBtn : loadBtn).focus();
    },
    /** Shown while the save is being looked up. */
    checking() { info = { ...info, checking: true }; render(); },
    hide() {
      root.hidden = true;
      app.toggleAttribute("inert", false); app.removeAttribute("aria-hidden");
    }
  };
}
