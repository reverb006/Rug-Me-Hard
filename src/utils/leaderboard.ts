import { siteConfig } from '../config/site';
import type { Challenge, Difficulty } from '../types/challenge';
import type {
  ChallengeRecord,
  ComputedLeaderboard,
  LeaderboardData,
  PlayerStanding,
  VerifiedSolve,
} from '../types/leaderboard';

export const POINTS_BY_DIFFICULTY: Record<Difficulty, number> = {
  Easy: 100,
  Medium: 250,
  Hard: 500,
  Insane: 1000,
};

export const FIRST_BLOOD_BONUS = 50;
export const GAS_KING_BONUS = 75;

export function getRankTitle(points: number): string {
  if (points >= 2500) return 'Grand Rugger';
  if (points >= 1200) return 'Protocol Menace';
  if (points >= 600) return 'Vault Breaker';
  if (points >= 250) return 'MEV Searcher';
  return 'Script Kiddie';
}

function parseTimestamp(iso: string): number {
  const ts = Date.parse(iso);
  return Number.isNaN(ts) ? Number.MAX_SAFE_INTEGER : ts;
}

interface NormalizedEntry {
  key: string;
  github: string;
  displayName?: string;
  xHandle?: string;
  solves: VerifiedSolve[];
}

export function computeLeaderboard(
  data: LeaderboardData,
  challenges: Challenge[],
): ComputedLeaderboard {
  const challengeById = new Map<string, Challenge>();
  const recordsByChallenge: Record<string, ChallengeRecord> = {};

  for (const challenge of challenges) {
    challengeById.set(challenge.id, challenge);
    recordsByChallenge[challenge.id] = {
      challengeId: challenge.id,
      firstBlood: null,
      gasKing: null,
      solverCount: 0,
    };
  }

  // Deduplicate entries by lowercase GitHub handle and deduplicate solves per challenge
  const normalizedMap = new Map<string, NormalizedEntry>();
  const normalizedOrder: NormalizedEntry[] = [];

  for (const entry of data.entries ?? []) {
    const github = entry.github.trim().replace(/^@/, '');
    if (!github) continue;
    const key = github.toLowerCase();

    let norm = normalizedMap.get(key);
    if (!norm) {
      norm = {
        key,
        github,
        displayName: entry.displayName?.trim() || undefined,
        xHandle: entry.xHandle?.trim().replace(/^@/, '') || undefined,
        solves: [],
      };
      normalizedMap.set(key, norm);
      normalizedOrder.push(norm);
    }

    const byChallenge = new Map<string, VerifiedSolve>(
      norm.solves.map((s) => [s.challengeId, s]),
    );

    for (const solve of entry.solves ?? []) {
      if (!challengeById.has(solve.challengeId)) continue;
      const existing = byChallenge.get(solve.challengeId);
      if (!existing) {
        byChallenge.set(solve.challengeId, { ...solve });
      } else {
        const earliestDate =
          parseTimestamp(solve.solvedAt) < parseTimestamp(existing.solvedAt)
            ? solve.solvedAt
            : existing.solvedAt;
        const lowerGas = solve.gas > 0 && (existing.gas <= 0 || solve.gas < existing.gas);
        byChallenge.set(solve.challengeId, {
          challengeId: solve.challengeId,
          gas: lowerGas ? solve.gas : existing.gas,
          solvedAt: earliestDate,
          proofUrl: lowerGas ? (solve.proofUrl ?? existing.proofUrl) : (existing.proofUrl ?? solve.proofUrl),
        });
      }
    }

    norm.solves = Array.from(byChallenge.values());
  }

  let totalVerifiedSolves = 0;

  // Pass 1: Compute per-challenge First Blood, Gas King, and solver count
  for (const player of normalizedOrder) {
    for (const solve of player.solves) {
      const record = recordsByChallenge[solve.challengeId];
      if (!record) continue;

      record.solverCount += 1;
      totalVerifiedSolves += 1;

      const solveTs = parseTimestamp(solve.solvedAt);

      if (!record.firstBlood || solveTs < parseTimestamp(record.firstBlood.solvedAt)) {
        record.firstBlood = {
          github: player.github,
          displayName: player.displayName,
          gas: solve.gas,
          solvedAt: solve.solvedAt,
          proofUrl: solve.proofUrl,
        };
      }

      if (solve.gas > 0) {
        const currentKing = record.gasKing;
        if (
          !currentKing ||
          solve.gas < currentKing.gas ||
          (solve.gas === currentKing.gas && solveTs < parseTimestamp(currentKing.solvedAt))
        ) {
          record.gasKing = {
            github: player.github,
            displayName: player.displayName,
            gas: solve.gas,
            solvedAt: solve.solvedAt,
            proofUrl: solve.proofUrl,
          };
        }
      }
    }
  }

  // Pass 2: Compute global player standings
  const standings: PlayerStanding[] = [];

  for (const player of normalizedOrder) {
    if (player.solves.length === 0) continue;

    let basePoints = 0;
    let firstBloods = 0;
    let gasKings = 0;
    let totalGas = 0;
    const solvedIds: string[] = [];

    for (const solve of player.solves) {
      const challenge = challengeById.get(solve.challengeId);
      const record = recordsByChallenge[solve.challengeId];
      if (!challenge || !record) continue;

      basePoints += POINTS_BY_DIFFICULTY[challenge.difficulty];
      totalGas += Math.max(0, solve.gas);
      solvedIds.push(solve.challengeId);

      if (record.firstBlood?.github.toLowerCase() === player.key) {
        firstBloods += 1;
      }
      if (record.gasKing?.github.toLowerCase() === player.key) {
        gasKings += 1;
      }
    }

    const points =
      basePoints + firstBloods * FIRST_BLOOD_BONUS + gasKings * GAS_KING_BONUS;

    standings.push({
      rank: 0,
      github: player.github,
      displayName: player.displayName,
      xHandle: player.xHandle,
      points,
      rankTitle: getRankTitle(points),
      solvedCount: solvedIds.length,
      firstBloods,
      gasKings,
      totalGas,
      solvedIds: solvedIds.sort(),
    });
  }

  standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
    if (a.totalGas !== b.totalGas) return a.totalGas - b.totalGas;
    return a.github.localeCompare(b.github);
  });

  standings.forEach((standing, index) => {
    standing.rank = index + 1;
  });

  return {
    standings,
    recordsByChallenge,
    totalSolvers: standings.length,
    totalVerifiedSolves,
  };
}

export function getSubmitSolveUrl(
  challenge?: Challenge,
  claim?: 'first-blood' | 'gas-king' | 'solve',
): string {
  const params = new URLSearchParams();
  params.set('template', 'submit-solve.yml');

  if (challenge) {
    params.set('title', `[SOLVE] #${challenge.id} ${challenge.title}`);
    params.set('challenge', `${challenge.id} - ${challenge.title} (${challenge.difficulty})`);
  } else {
    params.set('title', '[SOLVE] ');
  }

  if (claim === 'first-blood') {
    params.set('claim', 'First Blood');
  } else if (claim === 'gas-king') {
    params.set('claim', 'Gas King (Lowest Gas)');
  } else if (claim === 'solve') {
    params.set('claim', 'Standard Solve (Leaderboard Points)');
  }

  return `${siteConfig.repoUrl}/issues/new?${params.toString()}`;
}
