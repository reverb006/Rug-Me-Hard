import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const WEBSITE_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(WEBSITE_ROOT, '..');
const SRC_DIR = path.join(REPO_ROOT, 'src');
const TEST_DIR = path.join(REPO_ROOT, 'test');
const OUTPUT_FILE = path.join(WEBSITE_ROOT, 'src', 'data', 'challenges.generated.json');

const ACRONYMS = new Map([
  ['amm', 'AMM'],
  ['erc', 'ERC'],
  ['dao', 'DAO'],
  ['mev', 'MEV'],
  ['eth', 'ETH'],
  ['usd', 'USD'],
  ['usdc', 'USDC'],
  ['defi', 'DeFi'],
  ['nft', 'NFT'],
  ['lp', 'LP'],
]);

function slugToTitle(slug) {
  const withoutIndex = slug.replace(/^\d{2}-/, '');
  return withoutIndex
    .split('-')
    .map((word) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return ACRONYMS.get(lower);
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

function getTierMetadata(num) {
  if (num <= 5) {
    return { difficulty: 'Easy', tierNumber: 1, tierName: 'Warmup Rugs' };
  }
  if (num <= 10) {
    return { difficulty: 'Medium', tierNumber: 2, tierName: 'Mid-Curve Meltdowns' };
  }
  if (num <= 15) {
    return { difficulty: 'Hard', tierNumber: 3, tierName: 'DeFi Degeneracy' };
  }
  return { difficulty: 'Insane', tierNumber: 4, tierName: 'Real-World Nightmares' };
}

function extractSection(markdown, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`^##\\s+${escaped}\\s*\\r?\\n([\\s\\S]*?)(?=^##\\s+|(?![\\s\\S]))`, 'm');
  const match = markdown.match(regex);
  return match ? match[1].trim() : '';
}

function parseReadme(markdown, fallbackTitle, fallbackDifficulty) {
  const titleMatch = markdown.match(/^#\s+Challenge\s+\d+\s+[—-]\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : fallbackTitle;

  const diffMatch = markdown.match(/\*\*Difficulty:\*\*\s*(.+)$/m);
  const rawDifficulty = diffMatch ? diffMatch[1].trim() : fallbackDifficulty;
  const difficulty = ['Easy', 'Medium', 'Hard', 'Insane'].includes(rawDifficulty)
    ? rawDifficulty
    : fallbackDifficulty;

  const scenario = extractSection(markdown, 'Scenario');
  const objective = extractSection(markdown, 'Objective');
  const rulesRaw = extractSection(markdown, 'Rules');
  const runRaw = extractSection(markdown, 'Run');

  const rules = rulesRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2).trim());

  const runMatch = runRaw.match(/```(?:bash|sh)?\r?\n([\s\S]*?)```/);
  const runCommand = runMatch ? runMatch[1].trim() : '';

  const firstParagraph = scenario
    .split(/\r?\n\r?\n/)[0]
    ?.replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\r?\n/g, ' ')
    .trim();

  const summary =
    firstParagraph && firstParagraph.length > 180
      ? `${firstParagraph.slice(0, 177).trimEnd()}...`
      : firstParagraph || '';

  return { title, difficulty, summary, scenario, objective, rules, runCommand };
}

function listSolFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.sol'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

function syncChallenges() {
  if (!fs.existsSync(SRC_DIR)) {
    throw new Error(`Expected src directory at ${SRC_DIR}`);
  }

  const dirs = fs
    .readdirSync(SRC_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^\d{2}-.+/.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => {
      const numA = parseInt(a.slice(0, 2), 10);
      const numB = parseInt(b.slice(0, 2), 10);
      return numA - numB;
    });

  const challenges = dirs.map((slug) => {
    const id = slug.slice(0, 2);
    const number = parseInt(id, 10);
    const fallbackTitle = slugToTitle(slug);
    const tierMeta = getTierMetadata(number);

    const srcChallengeDir = path.join(SRC_DIR, slug);
    const testChallengeDir = path.join(TEST_DIR, slug);
    const readmePath = path.join(srcChallengeDir, 'README.md');

    const contracts = listSolFiles(srcChallengeDir);
    const tests = listSolFiles(testChallengeDir);
    const hasReadme = fs.existsSync(readmePath);
    const isLive = hasReadme && contracts.length > 0;

    if (!isLive) {
      return {
        id,
        number,
        slug,
        title: fallbackTitle,
        difficulty: tierMeta.difficulty,
        tierNumber: tierMeta.tierNumber,
        tierName: tierMeta.tierName,
        status: 'coming-soon',
        summary: '',
        scenario: '',
        objective: '',
        rules: [],
        runCommand: '',
        contracts: [],
        tests: [],
      };
    }

    const markdown = fs.readFileSync(readmePath, 'utf8');
    const parsed = parseReadme(markdown, fallbackTitle, tierMeta.difficulty);

    return {
      id,
      number,
      slug,
      title: parsed.title,
      difficulty: parsed.difficulty,
      tierNumber: tierMeta.tierNumber,
      tierName: tierMeta.tierName,
      status: 'live',
      summary: parsed.summary,
      scenario: parsed.scenario,
      objective: parsed.objective,
      rules: parsed.rules,
      runCommand: parsed.runCommand,
      contracts,
      tests,
    };
  });

  const liveCount = challenges.filter((c) => c.status === 'live').length;
  const manifest = {
    generatedAt: new Date().toISOString(),
    totalCount: challenges.length,
    liveCount,
    challenges,
  };

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(
    `[sync-challenges] Synced ${manifest.totalCount} challenges (${manifest.liveCount} live, ${
      manifest.totalCount - manifest.liveCount
    } coming-soon) -> ${path.relative(WEBSITE_ROOT, OUTPUT_FILE)}`
  );
}

syncChallenges();
