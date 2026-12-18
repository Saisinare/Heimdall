import { useState } from 'react';
import { deleteTeam, updateTeam } from '../api/admin.js';
import { useForm } from '../useForm.js';
import Button from './Button.jsx';
import CardArt from './CardArt.jsx';
import Field from './Field.jsx';
import Message from './Message.jsx';

// The form that replaces the card's text while it is being edited.
function EditForm({ team, onSaved, onCancel }) {
  const { result, sending, field, handleSubmit } = useForm(
    { description: team.description },
    async (form) => {
      await updateTeam(team._id, form);
      onSaved();
    },
  );

  return (
    <form onSubmit={handleSubmit} aria-label={`${team.name} team`} className="space-y-4">
      <Field
        as="textarea"
        label={`What ${team.name} fixes`}
        rows={8}
        required
        maxLength={5000}
        {...field('description')}
      />
      {result && <Message kind={result.kind}>{result.text}</Message>}
      <div className="flex gap-2">
        <Button type="submit" disabled={sending}>
          {sending ? 'Saving…' : 'Save'}
        </Button>
        <Button look="secondary" disabled={sending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

// One team. "onChanged" loads the teams again. "number" is the card's place in the grid.
export default function TeamCard({ team, number, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    if (!window.confirm(`Delete the ${team.name} team? This cannot be undone.`)) return;
    try {
      await deleteTeam(team._id);
      onChanged();
    } catch (failure) {
      setError(failure.message);
    }
  }

  if (editing) {
    return (
      <li className="card p-5">
        <EditForm team={team} onSaved={onChanged} onCancel={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className="card relative flex flex-col overflow-hidden p-5 pt-32">
      <CardArt number={number} />
      <h2 className="relative text-2xl font-medium tracking-tight wrap-break-word">{team.name}</h2>
      <p className="relative text-sm text-muted wrap-break-word">{team.jiraLabel}</p>
      {/* Long descriptions are cut here. Edit shows all of the text. */}
      <p className="relative mt-3 mb-5 line-clamp-4 text-muted wrap-break-word">
        {team.description}
      </p>
      {error && (
        <div className="relative mb-4">
          <Message>{error}</Message>
        </div>
      )}
      <div className="relative mt-auto flex gap-2">
        <Button look="dark" aria-label={`Edit ${team.name}`} onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button look="danger" aria-label={`Delete ${team.name}`} onClick={handleDelete}>
          Delete
        </Button>
      </div>
    </li>
  );
}
