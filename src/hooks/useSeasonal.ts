import { siteConfig } from '../config/site';

function detectWinterSeason(): boolean {
  if (siteConfig.seasonal === 'winter') return true;
  if (siteConfig.seasonal === 'off') return false;
  // Automatic: active throughout December every year (month index 11)
  return new Date().getMonth() === 11;
}

export function useSeasonal() {
  return {
    isWinterSeason: detectWinterSeason(),
  };
}
