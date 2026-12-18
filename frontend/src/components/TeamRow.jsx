import { useState } from 'react';
import { deleteTeam, updateTeam } from '../api/admin.js';
import { useForm } from '../useForm.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import Message from './Message.jsx';

// The form that replaces the row's text while it is being edited.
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
        rows={4}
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

// One team in the table. "onChanged" loads the teams again.
export default function TeamRow({ team, onChanged }) {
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
      <tr className="max-lg:block">
        <td colSpan={4} className="p-5 max-lg:block">
          <EditForm team={team} onSaved={onChanged} onCancel={() => setEditing(false)} />
        </td>
      </tr>
    );
  }

  return (
    <tr className="align-top max-lg:block max-lg:p-5 lg:*:px-5 lg:*:py-4">
      <th scope="row" className="text-left font-medium wrap-break-word max-lg:block">
        {team.name}
      </th>
      <td className="max-lg:mt-1 max-lg:block">
        <span className="rounded-md border border-line px-2 py-0.5 text-sm wrap-break-word">
          {team.jiraLabel}
        </span>
      </td>
      <td className="text-muted wrap-break-word max-lg:mt-3 max-lg:block">
        {team.description}
        {error && (
          <div className="mt-3">
            <Message>{error}</Message>
          </div>
        )}
      </td>
      <td className="max-lg:mt-3 max-lg:block lg:text-right">
        <div className="inline-flex gap-4 font-medium">
          <button
            type="button"
            aria-label={`Edit ${team.name}`}
            onClick={() => setEditing(true)}
            className="cursor-pointer text-accent hover:underline"
          >
            Edit
          </button>
          <button
            type="button"
            aria-label={`Delete ${team.name}`}
            onClick={handleDelete}
            className="cursor-pointer text-danger hover:underline"
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
