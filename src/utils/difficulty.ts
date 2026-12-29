import type { Difficulty } from '../types/challenge';

export const DIFFICULTY_BADGE_STYLES: Record<Difficulty, string> = {
  Easy: 'text-emerald-700 border-emerald-600/25 bg-emerald-500/[0.09] dark:text-emerald-300 dark:border-emerald-400/25 dark:bg-emerald-400/[0.09]',
  Medium:
    'text-yellow-700 border-yellow-600/30 bg-yellow-500/[0.12] dark:text-yellow-300 dark:border-yellow-400/25 dark:bg-yellow-400/[0.09]',
  Hard: 'text-red-700 border-red-600/30 bg-red-500/[0.10] dark:text-red-400 dark:border-red-400/30 dark:bg-red-500/[0.10]',
  Insane:
    'text-purple-700 border-purple-600/30 bg-purple-500/[0.10] dark:text-purple-300 dark:border-purple-400/30 dark:bg-purple-500/[0.11]',
};
