/** Static copy keyed by engine outputs — the non-AI fallback voice of the app. */

export const PERSONAL_DAY_MEANINGS: Record<number, string> = {
  1: "A day for firsts — initiate, decide, begin.",
  2: "Slow currents. Listen, partner, let things ripen.",
  3: "Expression flows easily. Speak, write, connect.",
  4: "Foundations day. Order, effort, and steady hands pay off.",
  5: "Change is the weather. Move, travel, say yes.",
  6: "Home and heart lead. Tend to the people you love.",
  7: "Turn inward. Study, rest, and let answers surface.",
  8: "Power day. Handle money, negotiate, take the meeting.",
  9: "Completion energy. Release, forgive, clear the deck.",
  11: "Heightened intuition — trust the flashes.",
  22: "Master builder energy. Big plans want concrete steps.",
  33: "Radiant care. Teach, heal, hold space.",
};

export const REASON_COPY: Record<string, string> = {
  "numerology.mirror": "Identical life paths — instant recognition, shared blind spots.",
  "numerology.harmonious": "Life paths that naturally feed each other.",
  "numerology.friction": "Life paths that pull in different directions — growth through effort.",
  "numerology.neutral": "Life paths with no strong pull either way.",
  "western.sameElement.fire": "Two fire signs — heat, momentum, and the occasional flare-up.",
  "western.sameElement.earth": "Two earth signs — steady, sensual, built to last.",
  "western.sameElement.air": "Two air signs — endless conversation and shared ideas.",
  "western.sameElement.water": "Two water signs — deep feeling, wordless understanding.",
  "western.complementaryElements": "Complementary elements — one feeds the other.",
  "western.crossElements": "Contrasting elements — attraction across a real difference.",
  "chinese.secretFriends": "A secret-friend pair — quiet, loyal, protective.",
  "chinese.trine": "Same trine — allies who instinctively get each other.",
  "chinese.sameAnimal": "Same animal — familiar, sometimes too familiar.",
  "chinese.clash": "Opposite branches — magnetic but combustible.",
  "chinese.neutral": "No classical bond — the story is yours to write.",
  "tarot.sameCard": "The same birth card — one archetype, two expressions.",
  "tarot.mirrorPair": "Mirror cards summing to the Fool's journey — completion together.",
  "tarot.sharedRoot": "Cards sharing a numerological root — parallel lessons.",
  "tarot.contrasting": "Contrasting arcana — each holds what the other is learning.",
};

export const ACTIVITY_LABELS: Record<string, string> = {
  love: "Love",
  money: "Money",
  travel: "Travel",
  launch: "Launch",
  rest: "Rest",
};

export const ARCHETYPE_TAGLINES: Record<string, string> = {
  Innocent: "optimism, simplicity, trust",
  Everyman: "belonging, honesty, groundedness",
  Hero: "courage, mastery, proof through action",
  Caregiver: "protection, generosity, service",
  Explorer: "freedom, discovery, the open road",
  Outlaw: "disruption, liberation, breaking rules",
  Lover: "intimacy, beauty, devotion",
  Creator: "imagination, craft, original vision",
  Jester: "play, humor, living in the moment",
  Sage: "truth, analysis, understanding",
  Magician: "transformation, vision made real",
  Ruler: "control, order, responsibility",
};

export function greetingFor(hour: number): string {
  if (hour < 5) return "Still awake";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
