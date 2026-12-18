import { Link, useNavigate } from 'react-router-dom';
import { logIn } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import { LogoTile } from '../components/Logo.jsx';
import Message from '../components/Message.jsx';
import PageTitle from '../components/PageTitle.jsx';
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
    <div className="mx-auto max-w-md space-y-8">
      <header className="space-y-6 text-center">
        <LogoTile />
        <PageTitle faded="to your reports">Log in</PageTitle>
      </header>
      <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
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
    </div>
  );
}
