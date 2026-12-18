import { listTeams } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Message from '../components/Message.jsx';
import PageTitle from '../components/PageTitle.jsx';
import NewTeam from '../components/NewTeam.jsx';
import TeamEditor from '../components/TeamEditor.jsx';
import { useLoad } from '../useLoad.js';

export default function AdminTeamsPage() {
  const { data: teams, error, loading, reload } = useLoad(listTeams);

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
      <div className="mt-2 max-w-2xl space-y-2 text-muted">
        <p>
          Each bug is compared with these descriptions to suggest a team. Write one kind of problem
          in each sentence, in the words your users would use.
        </p>
        <p>Example: “A payment failed. A user cannot log in. An email was not sent.”</p>
      </div>

      <div className="mt-8 space-y-8">
        {teams.map((team) => (
          <TeamEditor key={team._id} team={team} onDeleted={reload} />
        ))}
        {teams.length === 0 && <p>No teams yet, so every report will need triage.</p>}
        <NewTeam onAdded={reload} />
      </div>
    </>
  );
}
