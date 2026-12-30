export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Insane';

export type ChallengeStatus = 'live' | 'coming-soon';

export interface PhaseInfo {
  id: number;
  roman: string;
  codename: string;
  rangeStart: number;
  rangeEnd: number;
  rangeLabel: string;
  tagline: string;
  description: string;
  focusTags: readonly string[];
}

export interface Challenge {
  id: string;
  number: number;
  phase: number;
  slug: string;
  path: string;
  title: string;
  difficulty: Difficulty;
  tierNumber: number;
  tierName: string;
  status: ChallengeStatus;
  summary: string;
  scenario: string;
  objective: string;
  rules: string[];
  runCommand: string;
  contracts: string[];
  tests: string[];
}

export interface ChallengesManifest {
  generatedAt: string;
  totalCount: number;
  liveCount: number;
  challenges: Challenge[];
}

export type FilterKey = 'all' | 'live' | Difficulty;
