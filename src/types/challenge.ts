export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Insane';

export type ChallengeStatus = 'live' | 'coming-soon';

export interface Challenge {
  id: string;
  number: number;
  slug: string;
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
