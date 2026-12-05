/**
 * Pure team-balance domain (spec v1).
 * No I/O, no ambient randomness — optional seed drives a PRNG for tie-breaks only.
 * Safe to import from the Vite app or from server routes after a Next migration.
 */

export type Player = {
  id: string;
  name: string;
  rating: number;
};

export type BalanceResult = {
  teamA: Player[];
  teamB: Player[];
  waiting: Player[];
  ratingDiff: number;
};

export type BalanceError =
  | { code: 'TOO_FEW_PLAYERS'; count: number }
  | { code: 'TOO_MANY_PLAYERS'; count: number }
  | { code: 'DUPLICATE_IDS'; ids: string[] }
  | { code: 'RATING_OUT_OF_RANGE'; playerId: string; rating: number };

export type BalanceOutcome = { ok: true; value: BalanceResult } | { ok: false; error: BalanceError };

const MIN_PLAYERS = 6;
const MAX_PLAYERS = 15;
const MAX_ON_COURT = 10;
const MIN_RATING = 1;
const MAX_RATING = 10;

/** Mulberry32 — deterministic [0, 1) stream from an integer seed. */
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function sumRatings(players: readonly Player[]): number {
  let sum = 0;
  for (const p of players) {
    sum += p.rating;
  }
  return sum;
}

/** Stable order within a team: original check-in order among selected indices. */
function playersByIndices(playing: readonly Player[], indices: readonly number[]): Player[] {
  return [...indices]
    .sort((a, b) => a - b)
    .map((i) => {
      const p = playing[i];
      if (p === undefined) {
        throw new Error(`missing player at index ${String(i)}`);
      }
      return p;
    });
}

/**
 * Lexicographic compare of two sorted index tuples (same length).
 * Used to keep only one orientation of an even split (avoid counting A/B twice).
 */
function compareIndexTuples(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i += 1) {
    const av = a[i];
    const bv = b[i];
    if (av === undefined || bv === undefined) {
      break;
    }
    if (av !== bv) {
      return av - bv;
    }
  }
  return 0;
}

type Candidate = {
  teamAIndices: number[];
  teamBIndices: number[];
  ratingDiff: number;
};

function enumerateSplits(playing: readonly Player[]): Candidate[] {
  const n = playing.length;
  const sizeA = Math.floor(n / 2);
  const even = n % 2 === 0;
  const candidates: Candidate[] = [];

  const choose = (start: number, chosen: number[]): void => {
    if (chosen.length === sizeA) {
      const inA = new Set(chosen);
      const teamAIndices = [...chosen].sort((a, b) => a - b);
      const teamBIndices: number[] = [];
      for (let i = 0; i < n; i += 1) {
        if (!inA.has(i)) {
          teamBIndices.push(i);
        }
      }

      // Even counts: each partition appears twice (swap A/B). Keep the lex-smaller side as A.
      if (even && compareIndexTuples(teamAIndices, teamBIndices) > 0) {
        return;
      }

      const teamA = playersByIndices(playing, teamAIndices);
      const teamB = playersByIndices(playing, teamBIndices);
      const ratingDiff = Math.abs(sumRatings(teamA) - sumRatings(teamB));
      candidates.push({ teamAIndices, teamBIndices, ratingDiff });
      return;
    }

    for (let i = start; i < n; i += 1) {
      chosen.push(i);
      choose(i + 1, chosen);
      chosen.pop();
    }
  };

  choose(0, []);
  return candidates;
}

function pickCandidate(candidates: readonly Candidate[], seed: number): Candidate {
  if (candidates.length === 0) {
    throw new Error('no split candidates');
  }
  const bestDiff = Math.min(...candidates.map((c) => c.ratingDiff));
  const best = candidates.filter((c) => c.ratingDiff === bestDiff);

  // Deterministic order before the PRNG picks among ties.
  const ordered = [...best].sort((a, b) => {
    const byA = compareIndexTuples(a.teamAIndices, b.teamAIndices);
    if (byA !== 0) {
      return byA;
    }
    return compareIndexTuples(a.teamBIndices, b.teamBIndices);
  });

  const first = ordered[0];
  if (ordered.length === 1) {
    if (first === undefined) {
      throw new Error('empty best list');
    }
    return first;
  }

  const rng = mulberry32(seed);
  const index = Math.floor(rng() * ordered.length);
  const picked = ordered[index];
  if (picked === undefined) {
    if (first === undefined) {
      throw new Error('empty best list');
    }
    return first;
  }
  return picked;
}

function validate(players: readonly Player[]): BalanceError | null {
  const count = players.length;
  if (count < MIN_PLAYERS) {
    return { code: 'TOO_FEW_PLAYERS', count };
  }
  if (count > MAX_PLAYERS) {
    return { code: 'TOO_MANY_PLAYERS', count };
  }

  const seen = new Map<string, number>();
  const duplicates = new Set<string>();
  for (const p of players) {
    const prev = seen.get(p.id);
    if (prev !== undefined) {
      duplicates.add(p.id);
    } else {
      seen.set(p.id, 1);
    }
  }
  if (duplicates.size > 0) {
    return { code: 'DUPLICATE_IDS', ids: [...duplicates].sort() };
  }

  for (const p of players) {
    if (typeof p.rating !== 'number' || Number.isNaN(p.rating) || p.rating < MIN_RATING || p.rating > MAX_RATING) {
      return { code: 'RATING_OUT_OF_RANGE', playerId: p.id, rating: p.rating };
    }
  }

  return null;
}

/**
 * Split checked-in players into two balanced teams plus a waiting list.
 * @param players Check-in order. Length must be 6–15.
 * @param seed Optional integer; omitted defaults to 0. Breaks ties among equal-diff splits.
 */
export function balanceTeams(players: readonly Player[], seed = 0): BalanceOutcome {
  const error = validate(players);
  if (error !== null) {
    return { ok: false, error };
  }

  const playing = players.slice(0, Math.min(MAX_ON_COURT, players.length));
  const waiting = players.slice(MAX_ON_COURT);

  const candidates = enumerateSplits(playing);
  const chosen = pickCandidate(candidates, seed);

  const teamA = playersByIndices(playing, chosen.teamAIndices);
  const teamB = playersByIndices(playing, chosen.teamBIndices);

  return {
    ok: true,
    value: {
      teamA,
      teamB,
      waiting: [...waiting],
      ratingDiff: chosen.ratingDiff,
    },
  };
}
