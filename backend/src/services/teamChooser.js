import { matchByDescription } from './semanticMatcher.js';
import { findSharedWords, matchByWords, NEEDS_TRIAGE } from './teamMatcher.js';

// Choose a team from the team descriptions: meaning first, then shared words.
export function matchTeam(text, embedding, teams) {
  const byMeaning = matchByDescription(embedding, teams);

  if (byMeaning.team !== NEEDS_TRIAGE) {
    const { words } = findSharedWords(text, teams).find(({ name }) => name === byMeaning.team);
    if (words.length > 0) byMeaning.matchReason += `. Shared words: ${words.join(', ')}`;
    return byMeaning;
  }

  const byWords = matchByWords(text, teams);
  return { ...byWords, matchReason: `${byMeaning.matchReason}. ${byWords.matchReason}` };
}

// "embed" is passed in, so tests can use a fake one instead of the real model.
export async function chooseTeam(report, teams, embed) {
  // The expected result is left out because it describes what should have
  // happened, not the bug.
  const text = [
    report.title,
    report.description,
    report.pageOrDevice,
    report.stepsToReproduce,
    report.actualResult,
  ]
    .filter(Boolean)
    .join('\n');

  let embedding;
  try {
    embedding = await embed(`${report.title}. ${report.description}`);
  } catch (error) {
    // The model is a helper. If it fails, shared words can still choose a team.
    console.error('Could not compare meanings:', error.message);
    return { ...matchByWords(text, teams), embedding: [] };
  }
  return { ...matchTeam(text, embedding, teams), embedding };
}
