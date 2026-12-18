import { Link, useNavigate } from 'react-router-dom';
import { logIn } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import Message from '../components/Message.jsx';
import { useForm } from '../useForm.js';

export default function LogInPage() {
  const navigate = useNavigate();
  const { result, sending, field, handleSubmit } = useForm(
    { adminEmail: '', password: '' },
    async (form) => {
      await logIn(form);
      navigate('/admin/reports');
    },
  );

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-5">
      <h1 className="text-3xl font-semibold tracking-tight">Log in</h1>
      <Field label="Email" type="email" autoComplete="email" required {...field('adminEmail')} />
      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        {...field('password')}
      />
      {result && <Message kind={result.kind}>{result.text}</Message>}
      <Button type="submit" disabled={sending} className="w-full">
        {sending ? 'Checking…' : 'Log in'}
      </Button>
      <p className="text-muted">
        New here?{' '}
        <Link to="/signup" className="text-accent underline">
          Add your organization
        </Link>
      </p>
    </form>
  );
}
