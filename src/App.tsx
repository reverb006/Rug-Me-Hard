import { useCallback, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import rawManifest from './data/challenges.generated.json';
import rawLeaderboard from './data/leaderboard.json';
import { AmbientBackground } from './components/AmbientBackground';
import { ChallengeModal } from './components/ChallengeModal';
import { ChallengesSection } from './components/ChallengesSection';
import { CreatorFooter } from './components/CreatorFooter';
import { Hero } from './components/Hero';
import { LeaderboardModal } from './components/LeaderboardModal';
import { Navbar } from './components/Navbar';
import { SeasonalDecor } from './components/SeasonalDecor';
import { SeasonalSnow } from './components/SeasonalSnow';
import { SupportModal } from './components/SupportModal';
import { useSeasonal } from './hooks/useSeasonal';
import { useSolvedChallenges } from './hooks/useSolvedChallenges';
import { useTheme } from './hooks/useTheme';
import type { Challenge, ChallengesManifest, FilterKey } from './types/challenge';
import type { LeaderboardData } from './types/leaderboard';
import { computeLeaderboard } from './utils/leaderboard';

const manifest = rawManifest as ChallengesManifest;
const leaderboardData = rawLeaderboard as LeaderboardData;

export function App() {
  const [activePhaseId, setActivePhaseId] = useState<number>(1);
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const { isSolved, toggleSolved, solvedCount } = useSolvedChallenges();
  const { theme, toggleTheme } = useTheme();
  const { isWinterSeason } = useSeasonal();

  const leaderboard = useMemo(
    () => computeLeaderboard(leaderboardData, manifest.challenges),
    [],
  );

  const liveCountByPhase = useMemo(() => {
    const map: Record<number, number> = {};
    for (const c of manifest.challenges) {
      if (c.status !== 'live') continue;
      const phase = c.phase ?? Math.ceil(c.number / 20);
      map[phase] = (map[phase] ?? 0) + 1;
    }
    return map;
  }, []);

  const handleSelectPhase = useCallback((phaseId: number, scrollToArena = false) => {
    setActivePhaseId(phaseId);
    setActiveFilter('all');
    if (scrollToArena) {
      window.requestAnimationFrame(() => {
        document.getElementById('challenges')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    }
  }, []);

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
          playerCount={leaderboard.totalSolvers}
          activePhaseId={activePhaseId}
          liveCountByPhase={liveCountByPhase}
          onSelectPhase={(phaseId) => handleSelectPhase(phaseId, true)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onOpenSupport={() => setSupportOpen(true)}
          isWinterSeason={isWinterSeason}
        />

        <main className="relative z-10 flex-1">
          <Hero isWinterSeason={isWinterSeason} />

          <ChallengesSection
            challenges={manifest.challenges}
            activePhaseId={activePhaseId}
            liveCountByPhase={liveCountByPhase}
            onSelectPhase={(phaseId) => handleSelectPhase(phaseId, false)}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            isSolved={isSolved}
            onSelectChallenge={setSelectedChallenge}
          />
        </main>

        <CreatorFooter onOpenSupport={() => setSupportOpen(true)} />

        <ChallengeModal
          challenge={selectedChallenge}
          solved={selectedChallenge ? isSolved(selectedChallenge.id) : false}
          record={selectedChallenge ? leaderboard.recordsByChallenge[selectedChallenge.id] : undefined}
          onToggleSolved={toggleSolved}
          onClose={() => setSelectedChallenge(null)}
        />

        <LeaderboardModal
          open={leaderboardOpen}
          onClose={() => setLeaderboardOpen(false)}
          standings={leaderboard.standings}
          recordsByChallenge={leaderboard.recordsByChallenge}
          challenges={manifest.challenges}
        />

        <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
      </div>
    </MotionConfig>
  );
}

export default App;
