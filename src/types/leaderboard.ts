export interface VerifiedSolve {
  challengeId: string;
  gas: number;
  solvedAt: string;
  proofUrl?: string;
}

export interface LeaderboardEntry {
  github: string;
  displayName?: string;
  xHandle?: string;
  solves: VerifiedSolve[];
}

export interface LeaderboardData {
  updatedAt: string;
  entries: LeaderboardEntry[];
}

export interface CrownHolder {
  github: string;
  displayName?: string;
  gas: number;
  solvedAt: string;
  proofUrl?: string;
}

export interface ChallengeRecord {
  challengeId: string;
  firstBlood: CrownHolder | null;
  gasKing: CrownHolder | null;
  solverCount: number;
}

export interface PlayerStanding {
  rank: number;
  github: string;
  displayName?: string;
  xHandle?: string;
  points: number;
  rankTitle: string;
  solvedCount: number;
  firstBloods: number;
  gasKings: number;
  totalGas: number;
  solvedIds: string[];
}

export interface ComputedLeaderboard {
  standings: PlayerStanding[];
  recordsByChallenge: Record<string, ChallengeRecord>;
  totalSolvers: number;
  totalVerifiedSolves: number;
}
