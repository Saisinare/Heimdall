// Shows how well matching works on sample bugs. It does not use the database.
import { startingTeams } from '../src/data/startingTeams.js';
import { embed, embedDescription } from '../src/services/embeddingService.js';
import { matchByDescription, scoreDescription, similarity } from '../src/services/semanticMatcher.js';
import { matchTeam } from '../src/services/teamMatcher.js';
import { tuningBugs, tuningPairs } from './tuningBugs.js';

const teams = [];
for (const team of startingTeams) {
  teams.push({ ...team, descriptionEmbeddings: await embedDescription(team.description) });
}

console.log('Tuning bugs (used to choose the cut-offs)\n');
let keywordsRight = 0;
let bothRight = 0;

for (const bug of tuningBugs) {
  const byKeywords = matchTeam(bug.text, teams);
  const embedding = await embed(bug.text);

  // Same order as the app: descriptions are used only when keywords do not settle it.
  const final =
    byKeywords.matchMethod === 'keywords' ? byKeywords : matchByDescription(embedding, teams);

  if (byKeywords.team === bug.team) keywordsRight += 1;
  if (final.team === bug.team) bothRight += 1;

  const scores = teams
    .map((team) => `${team.name} ${scoreDescription(embedding, team).toFixed(2)}`)
    .join(', ');
  console.log(`${final.team === bug.team ? 'right' : 'WRONG'} | ${bug.text}`);
  console.log(`      expected ${bug.team}, got ${final.team} (${final.matchMethod}) | ${scores}`);
}

console.log(`\nKeywords alone:             ${keywordsRight} of ${tuningBugs.length} right`);
console.log(`Keywords and descriptions:  ${bothRight} of ${tuningBugs.length} right`);

console.log('\nPairs of reports\n');
for (const { same, a, b } of tuningPairs) {
  const score = similarity(await embed(a), await embed(b)).toFixed(2);
  console.log(`${score} | ${same ? 'same issue' : 'different '} | ${a} / ${b}`);
}
