export const NEEDS_TRIAGE = 'Needs Triage';
export const NEEDS_TRIAGE_LABEL = 'needs-triage'; // its label in Jira

// Words that say nothing about which team should fix a bug.
const COMMON_WORDS = new Set(
  (
    'a an and any are as at be been but by can cannot could did didn do does doesn doing don for ' +
    'from get gets got had has have how if in into is isn it its just me my no not of off on or ' +
    'our out so some something than that the their them then there they this to too up us was we ' +
    'were what when where which who why will with won you your ' +
    'broken bug customer help issue please problem time use user users work working works wrong'
  ).split(' '),
);

// "payments" and "payment" should count as the same word.
function singular(word) {
  return word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
}

// The useful words in a text. The key is used for comparing, the value for showing.
function usefulWords(text) {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const useful = words.filter((word) => word.length > 1 && !COMMON_WORDS.has(word));
  return new Map(useful.map((word) => [singular(word), word]));
}

// For each team, find the bug's words that are also in its description. Words
// used by more than one team are left out, because they do not help to choose.
export function findSharedWords(text, teams) {
  const bugWords = [...usefulWords(text)];
  const teamWords = teams.map((team) => usefulWords(team.description));
  const isInOneTeam = (key) => teamWords.filter((words) => words.has(key)).length === 1;

  return teams.map((team, i) => ({
    name: team.name,
    words: bugWords
      .filter(([key]) => teamWords[i].has(key) && isInOneTeam(key))
      .map(([, word]) => word),
  }));
}

// Choose the team that shares the most words with the bug. No database or network
// calls, so the same text and teams always give the same answer.
export function matchByWords(text, teams) {
  const results = findSharedWords(text, teams).sort((a, b) => b.words.length - a.words.length);
  const [best, second] = results;

  if (!best || best.words.length === 0) {
    return { team: NEEDS_TRIAGE, matchMethod: 'none', score: 0, matchReason: 'No shared words' };
  }
  if (second?.words.length === best.words.length) {
    return {
      team: NEEDS_TRIAGE,
      matchMethod: 'none',
      score: best.words.length,
      matchReason: `${best.name} and ${second.name} share the same number of words with it`,
    };
  }
  return {
    team: best.name,
    matchMethod: 'words',
    score: best.words.length,
    matchReason: `Shared words: ${best.words.join(', ')}`,
  };
}
