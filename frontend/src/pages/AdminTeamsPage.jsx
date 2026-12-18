import { useState } from 'react';
import { listTeams } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Message from '../components/Message.jsx';
import PageTitle from '../components/PageTitle.jsx';
import NewTeam from '../components/NewTeam.jsx';
import TeamRow from '../components/TeamRow.jsx';
import { useLoad } from '../useLoad.js';

export default function AdminTeamsPage() {
  const { data: teams, error, loading, reload } = useLoad(listTeams);
  const [adding, setAdding] = useState(false);

  function handleAdded() {
    setAdding(false);
    reload();
  }

  if (loading) return <p className="text-muted">Loading teams…</p>;
  if (error) {
    return (
      <div className="space-y-4">
        <Message>{error.message}</Message>
        <Button onClick={reload}>Try again</Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <PageTitle>Teams</PageTitle>
          <p className="mt-1 text-muted">
            Each bug is compared with these descriptions to suggest a team. Write one kind of problem
            in each sentence, such as “A payment failed. A user cannot log in.”
          </p>
        </div>
        {!adding && <Button onClick={() => setAdding(true)}>Add team</Button>}
      </div>

      {adding && (
        <div className="mt-6">
          <NewTeam onAdded={handleAdded} onCancel={() => setAdding(false)} />
        </div>
      )}

      {teams.length === 0 ? (
        <p className="mt-8">No teams yet, so every report will need triage.</p>
      ) : (
        // On small screens there is no room for columns, so each team becomes a block.
        <div className="card mt-6 overflow-hidden">
          <table className="w-full table-fixed max-lg:block">
            <thead className="border-b border-line bg-paper/60 text-left max-lg:hidden">
              <tr className="*:px-5 *:py-3 *:font-medium">
                <th className="w-36">Team</th>
                <th className="w-44">Jira label</th>
                <th>What they fix</th>
                <th className="w-40">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line max-lg:block">
              {teams.map((team) => (
                <TeamRow key={team._id} team={team} onChanged={reload} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
