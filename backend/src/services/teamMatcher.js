export const NEEDS_TRIAGE = 'Needs Triage';
export const NEEDS_TRIAGE_LABEL = 'needs-triage'; // its label in Jira

// Lowercase the text, turn punctuation into spaces, and put one space on each side.
// "Payment fails!" becomes " payment fails ", so searching for " payment "
// finds the whole word only, and never part of a longer word.
function normalise(text) {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return ` ${words.join(' ')} `;
}

// Add up the weights of one team's keywords that appear in the text.
function scoreTeam(normalisedText, team) {
  const matchedWords = new Set(); // a Set, so each keyword counts only once
  let score = 0;

  for (const { word, weight } of team.keywords) {
    const keyword = normalise(word);
    const isBlank = keyword.trim() === '';

    if (!isBlank && !matchedWords.has(word) && normalisedText.includes(keyword)) {
      matchedWords.add(word);
      score += weight;
    }
  }

  return { name: team.name, score, matchedWords: [...matchedWords] };
}

// Choose a team for a bug report. No database or network calls, so the same
// text and teams always give the same answer.
export function matchTeam(text, teams) {
  const normalisedText = normalise(text);
  const results = teams.map((team) => scoreTeam(normalisedText, team));

  const topScore = Math.max(0, ...results.map((result) => result.score));
  if (topScore === 0) {
    return {
      team: NEEDS_TRIAGE,
      matchMethod: 'none',
      score: 0,
      matchReason: 'No keywords matched',
    };
  }

  const winners = results.filter((result) => result.score === topScore);
  if (winners.length > 1) {
    const names = winners.map((winner) => winner.name).join(' and ');
    return {
      team: NEEDS_TRIAGE,
      matchMethod: 'none',
      score: topScore,
      matchReason: `Tie between ${names}, with ${topScore} each`,
    };
  }

  const [winner] = winners;
  return {
    team: winner.name,
    matchMethod: 'keywords',
    score: winner.score,
    matchReason: `Matched keywords: ${winner.matchedWords.join(', ')}`,
  };
}
