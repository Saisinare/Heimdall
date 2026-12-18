import { createTeam } from '../api/admin.js';
import { useForm } from '../useForm.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import Message from './Message.jsx';

export default function NewTeam({ onAdded, onCancel }) {
  const { result, sending, field, handleSubmit } = useForm(
    { name: '', description: '' },
    async (form) => {
      await createTeam(form);
      onAdded();
    },
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <h2 className="text-2xl font-medium tracking-tight">New team</h2>
      <Field label="Team name" required maxLength={50} {...field('name')} />
      <Field
        as="textarea"
        label="What this team fixes"
        rows={5}
        required
        maxLength={5000}
        {...field('description')}
      />
      {result && <Message kind={result.kind}>{result.text}</Message>}
      <div className="flex gap-2">
        <Button type="submit" disabled={sending}>
          {sending ? 'Adding…' : 'Add team'}
        </Button>
        <Button look="secondary" disabled={sending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
