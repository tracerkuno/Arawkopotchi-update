import { foods, STARTER_FOOD } from "./food.js";

const OFFLINE_CAP_SECONDS = 20 * 60;   // away-time that counts, at most
const OFFLINE_RATE = 0.15;             // stats fall at 15% of the normal speed while the game is closed
const OFFLINE_FLOOR = 25;              // ...and never below 25, so a pet can never die while you are away
const MAX_DAY = 100000;                // effectively endless
const MAX_STACK = 99;                  // most of one food you can keep
const KNOWN_FOOD = new Set(foods.map(f => f.name));

export const cleanName = raw => String(raw ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim();

function cleanInventory(raw) {
  // Saves made before food had a price have no pantry: give them the starter pack instead of an empty cupboard.
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...STARTER_FOOD };
  const out = {};
  for (const [name, n] of Object.entries(raw)) {
    const count = Math.max(0, Math.min(MAX_STACK, Math.floor(Number(n) || 0)));
    if (count > 0 && KNOWN_FOOD.has(name)) out[name] = count;
  }
  return out;
}

export class Pet {
  #hunger = 78; #happiness = 92; #energy = 85; #hygiene = 90; #health = 100;

  constructor(save = {}) {
    this.name = cleanName(save.petName).slice(0, 20) || "Mochi";
    this.#hunger = this.clamp(save.hunger, 78); this.#happiness = this.clamp(save.happiness, 92);
    this.#energy = this.clamp(save.energy, 85); this.#hygiene = this.clamp(save.hygiene, 90); this.#health = this.clamp(save.health, 100);
    this.coins = Math.max(0, Number(save.coins ?? 125)) || 0;
    this.day = Math.max(1, Math.min(MAX_DAY, Math.floor(Number(save.day ?? 1)))) || 1;   // no upper limit that matters: the streak goes on while the pet lives
    this.dayElapsedSeconds = Math.max(0, Number(save.dayElapsedSeconds ?? 0)) || 0;
    this.xp = Math.max(0, Number(save.xp ?? 0)) || 0;
    this.level = Math.floor(this.xp / 100) + 1;
    this.alive = save.alive !== false;
    this.foodInventory = cleanInventory(save.foodInventory);
    this.ownedItems = Array.isArray(save.ownedItems) && save.ownedItems.length ? [...save.ownedItems] : ["default"];
    this.equippedItems = Array.isArray(save.equippedItems) ? [...save.equippedItems] : [];
    this.highScores = save.highScores && typeof save.highScores === "object" ? { ...save.highScores } : {};
    this.sleeping = false; this.dirty = this.#hygiene < 18; this.mood = "idle"; this.anim = 0;
    this.foodNear = false; this.refusing = false;
    this.animationMode = "idle"; this.animationTimer = 0;
    this.eatingTimer = 0; this.eatingFoodEmoji = "🍎"; this.eatingFoodStart = null;
  }

  clamp(v, fallback) { return Number.isFinite(Number(v)) ? Math.max(0, Math.min(100, Number(v))) : fallback; }
  get hunger() { return this.#hunger } set hunger(v) { this.#hunger = this.clamp(v, this.#hunger) }
  get happiness() { return this.#happiness } set happiness(v) { this.#happiness = this.clamp(v, this.#happiness) }
  get energy() { return this.#energy } set energy(v) { this.#energy = this.clamp(v, this.#energy) }
  get hygiene() { return this.#hygiene } set hygiene(v) { this.#hygiene = this.clamp(v, this.#hygiene) }
  get health() { return this.#health } set health(v) { this.#health = this.clamp(v, this.#health) }

  // ---- pantry ----
  get totalFood() { return Object.values(this.foodInventory).reduce((a, b) => a + b, 0); }
  foodCount(name) { return this.foodInventory[name] || 0; }
  addFood(name, n = 1) { this.foodInventory[name] = Math.min(MAX_STACK, this.foodCount(name) + n); }
  useFood(name) {
    if (this.foodCount(name) <= 0) return false;
    if (--this.foodInventory[name] <= 0) delete this.foodInventory[name];
    return true;
  }

  /** Adds XP (never negative, so a bad game can no longer drop the pet's level). Returns true on level-up. */
  addXP(n) {
    const before = this.level;
    this.xp += Math.max(0, Math.round(Number(n) || 0));
    this.level = Math.floor(this.xp / 100) + 1;
    return this.level > before;
  }
  feed(food) { this.hunger += food.hunger; this.happiness += food.happy; this.hygiene += food.hygiene; this.health += food.health || 0; return this.addXP(5); }
  pet() { this.happiness += 4; this.mood = "happy" }
  scrub() { this.hygiene += 22; this.happiness += 2; this.dirty = this.hygiene < 18 }
  rinse() { this.hygiene += 25; this.dirty = this.hygiene < 18 }

  tick(dt) {
    this.anim += dt;
    if (this.animationTimer > 0) this.animationTimer = Math.max(0, this.animationTimer - dt);
    if (this.animationTimer === 0 && this.animationMode !== "idle" && this.eatingTimer <= 0) this.animationMode = "idle";
    if (this.sleeping) {                       // resting: energy refills, everything else barely moves
      this.energy += dt * 2.5; this.hunger -= dt * 0.04; this.hygiene -= dt * 0.01;
      return;
    }
    this.hunger -= dt * 0.12; this.happiness -= dt * 0.045; this.energy -= dt * 0.065; this.hygiene -= dt * 0.03;
    if (this.hunger < 15 || this.hygiene < 12) this.health -= dt * 0.04;
    else if (this.hunger > 50 && this.happiness > 50) this.health += dt * 0.015;
    if (this.hunger <= 0) this.health -= dt * 0.05;      // starving hurts much faster
    this.dirty = this.hygiene < 18;
  }

  /** Gentle catch-up for time spent away from the game. Returns { minutes } or null. */
  catchUp(secondsAway) {
    const s = Math.min(Math.max(0, Number(secondsAway) || 0), OFFLINE_CAP_SECONDS);
    if (s < 60) return null;
    const fall = (value, rate) => Math.max(Math.min(value, OFFLINE_FLOOR), value - s * rate * OFFLINE_RATE);
    this.hunger = fall(this.hunger, 0.12); this.happiness = fall(this.happiness, 0.045);
    this.energy = fall(this.energy, 0.065); this.hygiene = fall(this.hygiene, 0.03);
    this.dirty = this.hygiene < 18;
    return { minutes: Math.round(s / 60) };
  }

  toJSON() {
    const now = new Date().toISOString();
    return {
      petName: this.name, hunger: Math.round(this.hunger), happiness: Math.round(this.happiness),
      energy: Math.round(this.energy), hygiene: Math.round(this.hygiene), health: Math.round(this.health),
      coins: Math.round(this.coins), day: this.day, dayElapsedSeconds: Math.floor(this.dayElapsedSeconds),
      xp: this.xp, level: this.level, alive: this.alive, foodInventory: { ...this.foodInventory },
      ownedItems: this.ownedItems, equippedItems: this.equippedItems, highScores: this.highScores,
      lastLogin: now, savedAt: now
    };
  }

  get moodName() {
    if (this.sleeping) return "sleepy";
    if (this.hunger < 25) return "hungry";
    if (this.energy < 20) return "sleepy";
    if (this.happiness < 25) return "sad";
    if (this.happiness > 75) return "happy";
    return "idle";
  }
}
