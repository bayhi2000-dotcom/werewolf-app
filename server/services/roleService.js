/**
 * services/roleService.js — Role definitions, balancing, and assignment.
 *
 * BALANCING ALGORITHM
 * ──────────────────
 * The goal is: every game feels fair & interesting regardless of player count.
 *
 *  4–6  players → 1 werewolf,  basic village roles
 *  7–9  players → 2 werewolves, add Seer + Witch
 * 10–12 players → 3 werewolves, add Hunter
 * 13+   players → scale: ~25% werewolves, fill rest with balanced specials
 *
 * The fill pool for villagers is weighted so Villager (plain) pads the deck
 * when there aren't enough special roles to go around.
 */

// ─── Role definitions ────────────────────────────────────────────────────────

const ROLES = {
  WEREWOLF: {
    id: "werewolf",
    name: "Werewolf",
    team: "wolves",
    description:
      "Each night, you and your pack silently choose a villager to eliminate. Stay hidden and survive until you outnumber the village.",
    emoji: "🐺",
    color: "#ef4444",
  },
  VILLAGER: {
    id: "villager",
    name: "Villager",
    team: "village",
    description:
      "You have no special power — only your wits and your vote. Work with the village to root out the werewolves before they destroy you.",
    emoji: "🧑‍🌾",
    color: "#22c55e",
  },
  SEER: {
    id: "seer",
    name: "Seer",
    team: "village",
    description:
      "Each night you may secretly investigate one player and learn their true identity. Use your knowledge wisely — revealing yourself makes you a target.",
    emoji: "🔮",
    color: "#a855f7",
  },
  WITCH: {
    id: "witch",
    name: "Witch",
    team: "village",
    description:
      "You hold two potions: one to save the werewolves' nightly victim, one to poison any player. Each potion may only be used once per game.",
    emoji: "🧙",
    color: "#06b6d4",
  },
  HUNTER: {
    id: "hunter",
    name: "Hunter",
    team: "village",
    description:
      "If you are eliminated — day or night — you may immediately take one other player down with you. Make your shot count.",
    emoji: "🏹",
    color: "#f97316",
  },
};

// ─── Balancing table ─────────────────────────────────────────────────────────

/**
 * Returns a composed role list for `playerCount` players.
 * Strategy:
 *  1. Determine werewolf count (~25%, min 1, max capped by table).
 *  2. Fill special village roles from a priority list.
 *  3. Pad remaining slots with plain Villager.
 *
 * @param {number} playerCount
 * @returns {string[]} Array of role IDs, length === playerCount
 */
function buildRolePool(playerCount) {
  if (playerCount < 3) throw new Error("Need at least 3 players.");

  // Step 1 — werewolf count
  let wolfCount;
  if (playerCount <= 6) wolfCount = 1;
  else if (playerCount <= 9) wolfCount = 2;
  else if (playerCount <= 12) wolfCount = 3;
  else wolfCount = Math.floor(playerCount * 0.25); // ~25% for large games

  // Step 2 — special village roles (ordered by priority; unlocked per threshold)
  const specialPool = [];
  if (playerCount >= 5) specialPool.push(ROLES.SEER.id);       // always include Seer at 5+
  if (playerCount >= 7) specialPool.push(ROLES.WITCH.id);
  if (playerCount >= 10) specialPool.push(ROLES.HUNTER.id);
  // Future roles slot in here, gated by playerCount

  // Step 3 — assemble pool
  const pool = [];

  // Add wolves
  for (let i = 0; i < wolfCount; i++) pool.push(ROLES.WEREWOLF.id);

  // Add specials (don't exceed remaining slots)
  const slotsAfterWolves = playerCount - wolfCount;
  const specials = specialPool.slice(0, slotsAfterWolves);
  pool.push(...specials);

  // Pad with plain villagers
  const villagerCount = playerCount - pool.length;
  for (let i = 0; i < villagerCount; i++) pool.push(ROLES.VILLAGER.id);

  return pool; // length === playerCount, guaranteed
}

// ─── Fisher-Yates shuffle ────────────────────────────────────────────────────

/**
 * In-place, unbiased Fisher-Yates shuffle.
 * @template T
 * @param {T[]} array
 * @returns {T[]}
 */
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    // Cryptographically-random index would use crypto.getRandomValues(),
    // but Math.random() is sufficient for a party game.
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// ─── Assignment ──────────────────────────────────────────────────────────────

/**
 * Assigns one role to each player using a shuffled role pool.
 * Returns a Map<socketId, roleObject> for O(1) lookup.
 *
 * @param {Array<{ id: string, nickname: string }>} players
 * @returns {Map<string, Object>} socketId → full role object
 */
function assignRoles(players) {
  const pool = buildRolePool(players.length);
  shuffleArray(pool);

  const assignments = new Map();
  players.forEach((player, index) => {
    const roleId = pool[index];
    assignments.set(player.id, ROLES[roleId.toUpperCase()]);
  });

  return assignments;
}

/**
 * Returns a summary breakdown for logging / debugging.
 * @param {Map<string, Object>} assignments
 * @returns {Object}
 */
function summarizeAssignments(assignments) {
  const counts = {};
  for (const role of assignments.values()) {
    counts[role.id] = (counts[role.id] || 0) + 1;
  }
  return counts;
}

module.exports = {
  ROLES,
  buildRolePool,
  shuffleArray,
  assignRoles,
  summarizeAssignments,
};
