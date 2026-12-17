import {
  canonicalPlatform,
  jaccardTokens,
  normalizeRegion,
  normalizeTitle,
  titleTokens
} from './normalize.mjs';

export const HIGH_CONFIDENCE = 0.85;

const PLATFORM_WEIGHT = 0.15;
const YEAR_WEIGHT = 0.1;
const REGION_WEIGHT = 0.12;
const MAX_SCORE = 1 + PLATFORM_WEIGHT + YEAR_WEIGHT + REGION_WEIGHT;
const SOURCE_PRIORITY = { igdb: 3, thegamesdb: 2, steamgriddb: 1 };

function round(value) {
  return Number(value.toFixed(3));
}

function titleMatch(gameTitle, candidate) {
  const queryNormalized = normalizeTitle(gameTitle);
  const queryTokens = titleTokens(gameTitle);
  if (!queryNormalized) {
    return { exact: false, jaccard: 0, matchedTitle: '' };
  }

  const names = [candidate.title, ...(candidate.aliases ?? [])].filter(Boolean);
  let exact = false;
  let bestJaccard = 0;
  let matchedTitle = '';

  for (const name of names) {
    const normalized = normalizeTitle(name);
    if (!normalized) continue;
    if (normalized === queryNormalized) exact = true;
    const score = jaccardTokens(queryTokens, titleTokens(name));
    if (score > bestJaccard || !matchedTitle) {
      bestJaccard = score;
      matchedTitle = normalized;
    }
  }

  return { exact, jaccard: bestJaccard, matchedTitle };
}

function platformMatch(gamePlatform, candidatePlatforms) {
  const gameCanonical = canonicalPlatform(gamePlatform);
  const canonical = [...new Set((candidatePlatforms ?? []).map(canonicalPlatform).filter(Boolean))];
  if (!gameCanonical) {
    return { score: 0.5, acceptable: true, matched: false, canonical };
  }
  if (canonical.length === 0) {
    return { score: 0.5, acceptable: true, matched: false, canonical };
  }
  if (canonical.includes(gameCanonical)) {
    return { score: 1, acceptable: true, matched: true, canonical };
  }
  return { score: 0, acceptable: false, matched: false, canonical };
}

function yearMatch(gameYear, candidateYear) {
  if (!Number.isFinite(gameYear) || !Number.isFinite(candidateYear)) {
    return { score: 0.5, acceptable: true, diff: null };
  }
  const diff = Math.abs(gameYear - candidateYear);
  const score = diff === 0 ? 1 : diff === 1 ? 0.85 : diff === 2 ? 0.45 : diff === 3 ? 0.15 : 0;
  return { score, acceptable: diff <= 1, diff };
}

function regionMatch(gameRegion, candidateRegions) {
  const wanted = normalizeRegion(gameRegion);
  const regions = [...new Set((candidateRegions ?? []).map(normalizeRegion).filter(Boolean))];
  if (!wanted) {
    return { score: 0.5, matched: null, regions };
  }
  if (regions.length === 0) {
    return { score: 0.5, matched: null, regions };
  }
  if (regions.includes(wanted)) {
    return { score: 1, matched: true, regions };
  }
  if (regions.includes('WW')) {
    return { score: 0.75, matched: false, regions };
  }
  return { score: 0, matched: false, regions };
}

export function scoreCandidate(game, candidate) {
  const title = titleMatch(game.titleOverride || game.title, candidate);
  const platform = platformMatch(game.platform, candidate.platforms);
  const year = yearMatch(Number.isFinite(game.year) ? game.year : null, Number.isFinite(candidate.year) ? candidate.year : null);
  const region = regionMatch(game.region, candidate.regions);

  const titleScore = title.exact ? 1 : title.jaccard * 0.6;
  const raw = titleScore + PLATFORM_WEIGHT * platform.score + YEAR_WEIGHT * year.score + REGION_WEIGHT * region.score;

  return {
    confidence: round(raw / MAX_SCORE),
    exactTitle: title.exact,
    jaccard: round(title.jaccard),
    matchedTitle: title.matchedTitle,
    platformMatched: platform.matched,
    platformAcceptable: platform.acceptable,
    platforms: platform.canonical,
    yearDiff: year.diff,
    yearAcceptable: year.acceptable,
    regionMatched: region.matched,
    regions: region.regions
  };
}

export function isHighConfidence(result) {
  return (
    result.confidence >= HIGH_CONFIDENCE &&
    result.exactTitle &&
    result.platformAcceptable &&
    result.yearAcceptable
  );
}

function regionsCompatible(left, right) {
  if (left.length === 0 || right.length === 0) return true;
  if (left.includes('WW') || right.includes('WW')) return true;
  return left.some((region) => right.includes(region));
}

export function isSameWork(first, second) {
  const a = first.result;
  const b = second.result;
  if (a.matchedTitle !== b.matchedTitle) return false;
  if (a.yearDiff !== null && b.yearDiff !== null && Math.abs(a.yearDiff - b.yearDiff) > 2) return false;
  const firstYear = first.candidate.year;
  const secondYear = second.candidate.year;
  if (Number.isFinite(firstYear) && Number.isFinite(secondYear) && Math.abs(firstYear - secondYear) > 1) return false;
  if (a.platformMatched !== b.platformMatched) return false;
  if (!a.platformMatched && a.platforms.join('|') !== b.platforms.join('|')) return false;
  return regionsCompatible(a.regions, b.regions);
}

export function compareScored(first, second) {
  if (second.result.confidence !== first.result.confidence) {
    return second.result.confidence - first.result.confidence;
  }
  const sourceDifference =
    (SOURCE_PRIORITY[second.candidate.source] ?? 0) - (SOURCE_PRIORITY[first.candidate.source] ?? 0);
  if (sourceDifference !== 0) return sourceDifference;
  const firstDiff = first.result.yearDiff ?? 99;
  const secondDiff = second.result.yearDiff ?? 99;
  return firstDiff - secondDiff;
}
