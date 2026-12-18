import { useState } from 'react';
import { listTeams } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Message from '../components/Message.jsx';
import PageTitle from '../components/PageTitle.jsx';
import NewTeam from '../components/NewTeam.jsx';
import TeamCard from '../components/TeamCard.jsx';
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
      <PageTitle>Teams</PageTitle>
      <p className="mt-1 max-w-2xl text-muted">
        Each bug is compared with these descriptions to suggest a team. Write one kind of problem in
        each sentence, such as “A payment failed. A user cannot log in.”
      </p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {teams.map((team, index) => (
          <TeamCard key={team._id} team={team} number={index} onChanged={reload} />
        ))}
        <li className={adding ? 'card p-5' : 'flex min-h-60'}>
          {adding ? (
            <NewTeam onAdded={handleAdded} onCancel={() => setAdding(false)} />
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="w-full cursor-pointer rounded-[1.25rem] border border-dashed border-faded
                font-medium hover:border-accent hover:text-accent"
            >
              + Add a team
            </button>
          )}
        </li>
      </ul>
    </>
  );
}
