import {
  MAX_SIMILAR_REPORTS,
  MIN_REPORT_SIMILARITY,
  MIN_TEAM_LEAD,
  MIN_TEAM_SIMILARITY,
} from '../config/matching.js';
import { splitSentences } from './embeddingService.js';
import { NEEDS_TRIAGE } from './teamMatcher.js';

// How alike two embeddings are: multiply them number by number and add it all up.
// The model makes every embedding the same length, so this is the cosine similarity.
export function similarity(a, b) {
  if (a.length === 0 || a.length !== b.length) return 0;
  return a.reduce((total, value, i) => total + value * b[i], 0);
}

// A team's score is its best matching sentence, because a bug is usually
// about only one of the things the team does.
export function closestSentence(bugEmbedding, team) {
  const sentences = splitSentences(team.description);
  let best = { name: team.name, score: 0, sentence: '' };

  team.descriptionEmbeddings.forEach((embedding, i) => {
    const score = similarity(bugEmbedding, embedding);
    if (score > best.score) best = { name: team.name, score, sentence: sentences[i] };
  });
  return best;
}

// Choose the team whose description is closest in meaning to the bug.
export function matchByDescription(bugEmbedding, teams) {
  const results = teams
    .map((team) => closestSentence(bugEmbedding, team))
    .sort((a, b) => b.score - a.score);

  const [best, second] = results;

  if (!best || best.score < MIN_TEAM_SIMILARITY) {
    return {
      team: NEEDS_TRIAGE,
      matchMethod: 'none',
      score: best?.score ?? 0,
      matchReason: 'No team description was close enough',
    };
  }

  if (second && best.score - second.score < MIN_TEAM_LEAD) {
    return {
      team: NEEDS_TRIAGE,
      matchMethod: 'none',
      score: best.score,
      matchReason: `Too close to call between ${best.name} and ${second.name}`,
    };
  }

  return {
    team: best.name,
    matchMethod: 'description',
    score: best.score,
    matchReason: `Closest to "${best.sentence}" (${best.score.toFixed(2)})`,
  };
}

// Find earlier reports that may be about the same issue, most similar first.
export function findSimilarReports(bugEmbedding, reports) {
  return reports
    .map((report) => ({ report, score: similarity(bugEmbedding, report.embedding) }))
    .filter((result) => result.score >= MIN_REPORT_SIMILARITY)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_SIMILAR_REPORTS);
}
