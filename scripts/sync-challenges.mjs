import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const WEBSITE_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = process.env.CTF_REPO_DIR
  ? path.resolve(process.env.CTF_REPO_DIR)
  : path.resolve(WEBSITE_ROOT, '..');
const SRC_DIR = path.join(REPO_ROOT, 'src');
const TEST_DIR = path.join(REPO_ROOT, 'test');
const PUBLIC_DIR = path.join(WEBSITE_ROOT, 'public');
const OUTPUT_FILE = path.join(WEBSITE_ROOT, 'src', 'data', 'challenges.generated.json');

const SITE_URL = 'https://reverb006.github.io/Rug-Me-Hard/';
const REPO_URL = 'https://github.com/reverb006/Rug-Me-Hard';

const ACRONYMS = new Map([
  ['amm', 'AMM'],
  ['erc', 'ERC'],
  ['eip', 'EIP'],
  ['dao', 'DAO'],
  ['mev', 'MEV'],
  ['eth', 'ETH'],
  ['usd', 'USD'],
  ['usdc', 'USDC'],
  ['defi', 'DeFi'],
  ['nft', 'NFT'],
  ['lp', 'LP'],
  ['lrt', 'LRT'],
  ['zk', 'ZK'],
  ['v4', 'V4'],
]);

const TITLE_OVERRIDES = new Map([
  ['02-first-in-last-out', 'First In, Last Out'],
  ['05-fee-on-transfer-frenzy', 'Fee-On-Transfer Frenzy'],
  ['26-hook-line-sinker', 'Hook, Line & Sinker'],
]);

function slugToTitle(slug) {
  if (TITLE_OVERRIDES.has(slug)) return TITLE_OVERRIDES.get(slug);
  const withoutIndex = slug.replace(/^\d+-/, '');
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
  const posInPhase = ((num - 1) % 20) + 1;
  if (posInPhase <= 5) {
    return { difficulty: 'Easy', tierNumber: 1, tierName: 'Warmup Rugs' };
  }
  if (posInPhase <= 10) {
    return { difficulty: 'Medium', tierNumber: 2, tierName: 'Mid-Curve Meltdowns' };
  }
  if (posInPhase <= 15) {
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

function writeSeoArtifacts(manifest) {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);

  // 1. robots.txt — welcome search engines & AI search crawlers
  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_URL}sitemap.xml`,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // 2. sitemap.xml — fresh lastmod on every build
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${SITE_URL}</loc>`,
    `    <lastmod>${today}</lastmod>`,
    '    <changefreq>weekly</changefreq>',
    '    <priority>1.0</priority>',
    '  </url>',
    '</urlset>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // 3. llms.txt — structured AI-search & LLM index (zero spoilers)
  const liveChallenges = manifest.challenges.filter((c) => c.status === 'live');
  const upcomingCount = manifest.totalCount - liveChallenges.length;
  const statusLine =
    upcomingCount > 0
      ? `${manifest.liveCount} live challenges available now (${upcomingCount} additional ${
          upcomingCount === 1 ? 'challenge' : 'challenges'
        } in active rollout)`
      : `${manifest.liveCount} live challenges available now (Phase I complete — Phases II–V upcoming)`;

  const liveLines = liveChallenges.map(
    (c) =>
      `- [#${c.id} ${c.title}](${REPO_URL}/blob/main/src/${c.path}/README.md) (${c.difficulty}): ${c.summary}`
  );

  const llmsTxt = [
    '# Rug Me Hard',
    '',
    '> A free, open-source, progressive Foundry Web3 & DeFi security CTF wargame modeled after real-world smart contract exploits — in the spirit of Damn Vulnerable DeFi and Mr. Steal Yo Crypto.',
    '',
    '## Key Links',
    '',
    `- [Live Wargame Website](${SITE_URL})`,
    `- [GitHub Repository](${REPO_URL})`,
    '- [Creator Profile (@reverb006)](https://github.com/reverb006)',
    '',
    '## Overview',
    '',
    '- **Category:** Web3 Security CTF / DeFi Hacking Wargame / Smart Contract Auditing Practice',
    '- **Stack:** Solidity, Foundry (`forge test`), local EVM execution (zero testnet faucets required)',
    '- **Difficulty:** Progressive (Easy, Medium, Hard, Insane) covering real-world DeFi post-mortem patterns',
    `- **Status:** ${statusLine}`,
    '',
    '## Quickstart',
    '',
    '```bash',
    `git clone --recursive ${REPO_URL}.git`,
    'cd Rug-Me-Hard',
    'forge test --match-test test_initialState',
    '```',
    '',
    '## Live Challenges',
    '',
    ...liveLines,
    '',
  ].join('\n');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf8');
}

function discoverChallengeEntries(srcDir) {
  const discovered = [];
  const topEntries = fs.readdirSync(srcDir, { withFileTypes: true }).filter((e) => e.isDirectory());

  for (const entry of topEntries) {
    const phaseMatch = entry.name.match(/^phase-(\d+)$/i);
    if (phaseMatch) {
      const phaseDir = entry.name;
      const nested = fs
        .readdirSync(path.join(srcDir, phaseDir), { withFileTypes: true })
        .filter((child) => child.isDirectory() && /^\d{2,3}-.+/.test(child.name));
      for (const child of nested) {
        discovered.push({
          slug: child.name,
          relPath: `${phaseDir}/${child.name}`,
          phaseFromDir: parseInt(phaseMatch[1], 10),
        });
      }
    } else if (/^\d{2,3}-.+/.test(entry.name)) {
      discovered.push({
        slug: entry.name,
        relPath: entry.name,
        phaseFromDir: null,
      });
    }
  }

  return discovered.sort((a, b) => {
    const numA = parseInt(a.slug.split('-')[0], 10);
    const numB = parseInt(b.slug.split('-')[0], 10);
    return numA - numB;
  });
}

function syncChallenges() {
  if (!fs.existsSync(SRC_DIR)) {
    throw new Error(`Expected src directory at ${SRC_DIR}`);
  }

  const entries = discoverChallengeEntries(SRC_DIR);

  const challenges = entries.map(({ slug, relPath, phaseFromDir }) => {
    const id = slug.split('-')[0];
    const number = parseInt(id, 10);
    const phase = phaseFromDir ?? Math.ceil(number / 20);
    const fallbackTitle = slugToTitle(slug);
    const tierMeta = getTierMetadata(number);

    const srcChallengeDir = path.join(SRC_DIR, relPath);
    const testChallengeDir = path.join(TEST_DIR, relPath);
    const readmePath = path.join(srcChallengeDir, 'README.md');

    const contracts = listSolFiles(srcChallengeDir);
    const tests = listSolFiles(testChallengeDir);
    const hasReadme = fs.existsSync(readmePath);
    const isLive = hasReadme && contracts.length > 0;

    if (!isLive) {
      return {
        id,
        number,
        phase,
        slug,
        path: relPath,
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
      phase,
      slug,
      path: relPath,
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
  writeSeoArtifacts(manifest);

  console.log(
    `[sync-challenges] Synced ${manifest.totalCount} challenges (${manifest.liveCount} live, ${
      manifest.totalCount - manifest.liveCount
    } coming-soon) + SEO artifacts (robots.txt, sitemap.xml, llms.txt)`
  );
}

syncChallenges();
