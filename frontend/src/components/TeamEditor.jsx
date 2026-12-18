import { deleteTeam, updateTeam } from '../api/admin.js';
import { useForm } from '../useForm.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import Message from './Message.jsx';

export default function TeamEditor({ team, onDeleted }) {
  const { result, setResult, sending, field, handleSubmit } = useForm(
    { description: team.description },
    async (form) => {
      await updateTeam(team._id, form);
      return 'Saved. New reports will use this description.';
    },
  );

  async function handleDelete() {
    if (!window.confirm(`Delete the ${team.name} team? This cannot be undone.`)) return;
    try {
      await deleteTeam(team._id);
      onDeleted();
    } catch (error) {
      setResult({ kind: 'error', text: error.message });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={`${team.name} team`}
      className="space-y-5 rounded-lg border border-line bg-white p-5 sm:p-6"
    >
      <div>
        <h2 className="text-xl font-semibold wrap-break-word">{team.name}</h2>
        <p className="text-sm text-muted wrap-break-word">Jira label: {team.jiraLabel}</p>
      </div>
      <Field
        as="textarea"
        label="What this team fixes"
        id={`description-${team._id}`}
        rows={5}
        required
        maxLength={5000}
        {...field('description')}
      />
      {result && <Message kind={result.kind}>{result.text}</Message>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={sending}>
          {sending ? 'Saving…' : `Save ${team.name}`}
        </Button>
        <Button look="danger" disabled={sending} onClick={handleDelete}>
          Delete
        </Button>
      </div>
    </form>
  );
}
