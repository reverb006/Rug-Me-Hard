import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import rawManifest from './data/challenges.generated.json';
import { AmbientBackground } from './components/AmbientBackground';
import { ChallengeModal } from './components/ChallengeModal';
import { ChallengesSection } from './components/ChallengesSection';
import { CreatorFooter } from './components/CreatorFooter';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { SeasonalDecor } from './components/SeasonalDecor';
import { SeasonalSnow } from './components/SeasonalSnow';
import { useSeasonal } from './hooks/useSeasonal';
import { useSolvedChallenges } from './hooks/useSolvedChallenges';
import { useTheme } from './hooks/useTheme';
import type { Challenge, ChallengesManifest, FilterKey } from './types/challenge';

const manifest = rawManifest as ChallengesManifest;

export function App() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const { isSolved, toggleSolved, solvedCount } = useSolvedChallenges();
  const { theme, toggleTheme } = useTheme();
  const { isWinterSeason } = useSeasonal();

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col bg-[#fafafa] text-[#09090b] transition-colors duration-300 dark:bg-[#09090b] dark:text-[#fafafa]">
        <AmbientBackground theme={theme} />
        <SeasonalSnow active={isWinterSeason} theme={theme} />
        <SeasonalDecor active={isWinterSeason} theme={theme} />

        <Navbar
          liveCount={manifest.liveCount}
          totalCount={manifest.totalCount}
          solvedCount={solvedCount}
          theme={theme}
          onToggleTheme={toggleTheme}
          isWinterSeason={isWinterSeason}
        />

        <main className="relative z-10 flex-1">
          <Hero isWinterSeason={isWinterSeason} />

          <ChallengesSection
            challenges={manifest.challenges}
            liveCount={manifest.liveCount}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            isSolved={isSolved}
            solvedCount={solvedCount}
            onSelectChallenge={setSelectedChallenge}
          />
        </main>

        <CreatorFooter />

        <ChallengeModal
          challenge={selectedChallenge}
          solved={selectedChallenge ? isSolved(selectedChallenge.id) : false}
          onToggleSolved={toggleSolved}
          onClose={() => setSelectedChallenge(null)}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
