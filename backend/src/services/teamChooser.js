import { matchByDescription } from './semanticMatcher.js';
import { matchTeam } from './teamMatcher.js';

// Choose a team for a new report: keywords first, then meaning.
// "embed" is passed in, so tests can use a fake one instead of the real model.
export async function chooseTeam(report, teams, embed) {
  // The expected result is left out because it describes what should have
  // happened, not the bug.
  const keywordText = [
    report.title,
    report.description,
    report.pageOrDevice,
    report.stepsToReproduce,
    report.actualResult,
  ]
    .filter(Boolean)
    .join('\n');

  const byKeywords = matchTeam(keywordText, teams);

  // Always needed, even if keywords settle the team, to find similar reports later.
  let embedding;
  try {
    embedding = await embed(`${report.title}. ${report.description}`);
  } catch (error) {
    // The model is a helper. If it fails, the report must still be saved.
    console.error('Could not compare meanings:', error.message);
    return { ...byKeywords, embedding: [] };
  }

  const match =
    byKeywords.matchMethod === 'keywords' ? byKeywords : matchByDescription(embedding, teams);
  return { ...match, embedding };
}
