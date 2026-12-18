import { createTeam } from '../api/admin.js';
import { useForm } from '../useForm.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import Message from './Message.jsx';

export default function NewTeam({ onAdded }) {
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
      className="space-y-5 rounded-[1.25rem] border border-dashed border-faded bg-white/60 p-5 sm:p-6"
    >
      <h2 className="text-xl font-semibold">Add a team</h2>
      <Field label="Team name" required maxLength={50} {...field('name')} />
      <Field
        as="textarea"
        label="What this team fixes"
        rows={4}
        required
        maxLength={5000}
        {...field('description')}
      />
      {result && <Message kind={result.kind}>{result.text}</Message>}
      <Button type="submit" disabled={sending}>
        {sending ? 'Adding…' : 'Add team'}
      </Button>
    </form>
  );
}
