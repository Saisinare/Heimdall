import { listTeams } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Message from '../components/Message.jsx';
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
      <h1 className="text-3xl font-semibold tracking-tight">Teams</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Keywords are checked first. If none match, or teams tie, the description decides.
      </p>

      <div className="mt-8 space-y-8">
        {teams.map((team) => (
          <TeamEditor key={team._id} team={team} />
        ))}
        {teams.length === 0 && <p>No teams yet. Run the seed script to add them.</p>}
      </div>
    </>
  );
}
