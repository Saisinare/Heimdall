// Shows how well matching works on sample bugs. It does not use the database.
import { startingTeams } from '../src/data/startingTeams.js';
import { embed, embedDescription } from '../src/services/embeddingService.js';
import { matchByDescription, scoreDescription, similarity } from '../src/services/semanticMatcher.js';
import { matchTeam, NEEDS_TRIAGE } from '../src/services/teamMatcher.js';
import { testBugs } from './testBugs.js';
import { tuningBugs, tuningPairs } from './tuningBugs.js';

const teams = [];
for (const team of startingTeams) {
  teams.push({ ...team, descriptionEmbeddings: await embedDescription(team.description) });
}

// Three results matter: the right team, the wrong team, or asking a person to choose.
function count(results) {
  const right = results.filter((result) => result.got === result.expected).length;
  const asked = results.filter(
    (result) => result.got !== result.expected && result.got === NEEDS_TRIAGE,
  ).length;
  return { right, asked, wrong: results.length - right - asked };
}

async function measure(title, bugs) {
  console.log(`\n=== ${title}\n`);
  const keywordResults = [];
  const finalResults = [];

  for (const bug of bugs) {
    const byKeywords = matchTeam(bug.text, teams);
    const embedding = await embed(bug.text);

    // Same order as the app: descriptions are used only when keywords do not settle it.
    const final =
      byKeywords.matchMethod === 'keywords' ? byKeywords : matchByDescription(embedding, teams);

    keywordResults.push({ expected: bug.team, got: byKeywords.team });
    finalResults.push({ expected: bug.team, got: final.team });

    if (final.team !== bug.team) {
      const scores = teams
        .map((team) => `${team.name} ${scoreDescription(embedding, team).toFixed(2)}`)
        .join(', ');
      console.log(`missed: ${bug.text}`);
      console.log(`        expected ${bug.team}, got ${final.team} | ${final.matchReason}`);
      console.log(`        ${scores}`);
    }
  }

  for (const [name, results] of [
    ['Keywords alone', keywordResults],
    ['Keywords, then descriptions', finalResults],
  ]) {
    const { right, asked, wrong } = count(results);
    console.log(
      `\n${name}: ${right} of ${bugs.length} right, ` +
        `${asked} sent to a person, ${wrong} sent to the wrong team`,
    );
  }
}

await measure('Tuning bugs. The cut-offs were chosen to suit these, so this is not fair', tuningBugs);
await measure('Test bugs. Nothing was tuned on these, so this is the accuracy to report', testBugs);

console.log('\n=== Pairs of reports, used to choose when two reports count as similar\n');
for (const { same, a, b } of tuningPairs) {
  const score = similarity(await embed(a), await embed(b)).toFixed(2);
  console.log(`${score} | ${same ? 'same issue' : 'different '} | ${a} / ${b}`);
}
