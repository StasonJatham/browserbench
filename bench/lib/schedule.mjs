import { createHash } from "node:crypto";

// Shuffle once using the seed, then rotate the starting cohort each round.
export function scheduleVisits(groups, seed) {
  if (seed == null) return groups.map((group) => ({ ...group, first: 1, count: group.iterations, round: 1 }));
  const order = groups.map((group) => ({
    group,
    key: createHash("sha256").update(JSON.stringify([seed, group.run.name, group.browser, group.scenario])).digest("hex"),
  })).sort((a, b) => a.key.localeCompare(b.key)).map(({ group }) => group);
  const rounds = Math.min(5, ...order.map((group) => group.iterations));
  const tasks = [];
  for (let round = 0; round < rounds; round++) {
    for (let slot = 0; slot < order.length; slot++) {
      const group = order[(slot + round) % order.length];
      const start = Math.floor(group.iterations * round / rounds);
      const end = Math.floor(group.iterations * (round + 1) / rounds);
      tasks.push({ ...group, first: start + 1, count: end - start, round: round + 1 });
    }
  }
  return tasks;
}
