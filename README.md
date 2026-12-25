# Rug Me Hard — Web

[![Website](https://img.shields.io/badge/Website-Live-e2b96f.svg)](https://reverb006.github.io/Rug-Me-Hard/)
[![CTF Contracts](https://img.shields.io/badge/CTF%20Contracts-main%20branch-FFDB1C.svg)](https://github.com/reverb006/Rug-Me-Hard/tree/main)
[![Stack](https://img.shields.io/badge/Stack-Vite%20%E2%80%A2%20React%20%E2%80%A2%20Tailwind%20v4-18181b.svg)](#tech-stack--highlights)
[![Deploy](https://img.shields.io/badge/Deploy-GitHub%20Pages-2ea44f.svg)](https://github.com/reverb006/Rug-Me-Hard/actions/workflows/deploy-web.yml)

> **Drain the vaults. Break the invariants. Rug the protocol before someone else does.**
>
> **Looking to play the CTF?** Switch to the [`main`](https://github.com/reverb006/Rug-Me-Hard/tree/main) branch for the Foundry contracts & test suites, or browse the live wargame at **[reverb006.github.io/Rug-Me-Hard](https://reverb006.github.io/Rug-Me-Hard/)**.

---

## Why a Separate `web` Branch?

This repository keeps its branches cleanly separated by design:

- **`main`** — 100% pure [Foundry](https://book.getfoundry.sh/) Solidity contracts, challenge READMEs, and verification tests. Players running `git clone --recursive` never pull frontend code or Node dependencies.
- **`web`** *(this orphan branch)* — Static frontend source powering the auto-synced **Rug Me Hard** wargame portal on GitHub Pages.

---

## Tech Stack & Highlights

- **Frontend:** [Vite 6](https://vite.dev/), [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS v4](https://tailwindcss.com/), [Framer Motion](https://motion.dev/), and [Lucide](https://lucide.dev/) icons
- **Auto-Synced Challenge Catalog:** Reads challenge metadata, briefings, difficulty tiers, and clickable `src/` + `test/` file trees directly from `main`
- **Design System:** Matte Carbon (`#09090B`) + Brushed Platinum + Burnished Champagne Gold (`#E2B96F`) with full Dark / Light mode support
- **Seasonal Mode:** Automatic December winter snowfall and ambient lights, configurable in [`src/config/site.ts`](src/config/site.ts)
- **SEO & LLM Discoverability:** Static OpenGraph card, JSON-LD structured data, `robots.txt`, `sitemap.xml`, and auto-generated `llms.txt`

---

## Auto-Sync & Deployment Architecture

The site updates automatically whenever new challenges land on `main` or UI changes land on `web`:

1. [`.github/workflows/deploy-web.yml`](.github/workflows/deploy-web.yml) runs on every push to `main` or `web`.
2. The workflow dual-checkouts `main` (CTF contracts) and `web` (frontend) side by side.
3. [`scripts/sync-challenges.mjs`](scripts/sync-challenges.mjs) scans `main`'s `src/` and `test/` directories using `CTF_REPO_DIR` and generates:
   - `src/data/challenges.generated.json`
   - `public/robots.txt`, `public/sitemap.xml`, and `public/llms.txt`
4. Vite builds the static bundle and publishes directly to **GitHub Pages**.

---

## Local Development

The cleanest way to preview the site alongside your `main` Foundry checkout is a linked Git worktree:

```bash
# From your main Rug-Me-Hard checkout
git worktree add ../rug-me-hard-web web
cd ../rug-me-hard-web

npm install
```

Point `CTF_REPO_DIR` at your local `main` checkout and start the dev server:

**macOS / Linux:**
```bash
CTF_REPO_DIR=../Rug-Me-Hard npm run dev
```

**Windows (PowerShell):**
```powershell
$env:CTF_REPO_DIR = "..\Rug-Me-Hard"
npm run dev
```

To run a full production sync, typecheck, and build:

```bash
npm run build
```

---

## Project Structure

```text
.
├── .github/workflows/deploy-web.yml   # Dual-branch GitHub Pages build & deploy
├── public/                            # Static favicon, OG image & generated SEO files
├── scripts/
│   └── sync-challenges.mjs            # Syncs challenge data & SEO files from main
├── src/
│   ├── components/                    # Wargame UI, challenge modal, file tree & theme controls
│   ├── config/site.ts                 # Site metadata, socials & seasonal toggle
│   └── hooks/                         # Theme and seasonal state hooks
├── index.html                         # SEO metadata, JSON-LD & pre-render shell
└── vite.config.ts                     # Vite + Tailwind v4 build config
```

---

## Disclaimer

All contracts and exploits associated with **Rug Me Hard** are created strictly for **educational and security research purposes**. Never use these techniques against live protocols without explicit authorization.
