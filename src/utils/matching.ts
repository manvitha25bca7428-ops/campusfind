import { Listing } from '../types';

export interface PotentialMatch {
  listing: Listing;
  score: number;
  reasons: string[];
  label: 'High Match' | 'Good Match' | 'Possible Match';
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'near',
  'from',
  'that',
  'this',
  'was',
  'were',
  'found',
  'lost',
  'item',
  'campus',
  'left',
  'inside',
  'outside',
  'desk',
  'zone',
  'after',
  'have',
  'has',
  'had',
  'been',
  'into',
  'very',
  'some',
  'just',
  'area',
]);

function tokenize(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
  return new Set(words);
}

/**
 * Computes smart opposite-type potential matches (e.g., Lost listings shown
 * on a Found listing) ranked by category, campus zone, date proximity, and keywords.
 */
export function findPotentialMatches(
  target: Listing,
  allListings: Listing[],
  limit = 3
): PotentialMatch[] {
  const oppositeType = target.type === 'found' ? 'lost' : 'found';
  const targetTokens = tokenize(`${target.title} ${target.description} ${target.locationHint}`);
  const targetTime = new Date(target.eventDate).getTime();

  const candidates: PotentialMatch[] = [];

  for (const item of allListings) {
    if (item.id === target.id || item.isRemoved) continue;
    if (item.type !== oppositeType) continue;
    if (item.status === 'Returned' || item.status === 'Closed') continue;

    let score = 0;
    const reasons: string[] = [];

    if (item.category === target.category) {
      score += 45;
      reasons.push('Same category');
    }

    if (item.locationZone === target.locationZone) {
      score += 30;
      reasons.push('Same campus zone');
    }

    const itemTokens = tokenize(`${item.title} ${item.description} ${item.locationHint}`);
    let sharedWords = 0;
    targetTokens.forEach((word) => {
      if (itemTokens.has(word)) sharedWords += 1;
    });
    if (sharedWords > 0) {
      score += Math.min(25, sharedWords * 10);
      reasons.push(`${sharedWords} matching keyword${sharedWords > 1 ? 's' : ''}`);
    }

    const daysDiff = Math.abs(targetTime - new Date(item.eventDate).getTime()) / (1000 * 60 * 60 * 24);
    if (!Number.isNaN(daysDiff) && daysDiff <= 4) {
      score += 12;
      reasons.push('Reported around the same time');
    }

    if (score >= 25) {
      const label =
        score >= 65 ? 'High Match' : score >= 45 ? 'Good Match' : 'Possible Match';
      candidates.push({ listing: item, score, reasons, label });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, limit);
}
