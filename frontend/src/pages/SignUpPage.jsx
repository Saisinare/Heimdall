import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import { LogoTile } from '../components/Logo.jsx';
import Message from '../components/Message.jsx';
import PageTitle from '../components/PageTitle.jsx';
import { useForm } from '../useForm.js';

export default function SignUpPage() {
  const navigate = useNavigate();
  const { result, sending, field, handleSubmit } = useForm(
    { name: '', adminEmail: '', password: '' },
    async (form) => {
      await signUp(form);
      navigate('/admin/settings');
    },
  );

  return (
    <div className="mx-auto max-w-md space-y-8">
      <header className="space-y-6 text-center">
        <LogoTile />
        <PageTitle faded="it takes a minute">Add your organization</PageTitle>
      </header>
      <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
        <Field label="Organization name" required maxLength={60} {...field('name')} />
        <Field
          label="Your email"
          type="email"
          autoComplete="email"
          required
          {...field('adminEmail')}
        />
        <Field
          label="Password"
          hint="At least 8 characters"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          {...field('password')}
        />
        {result && <Message kind={result.kind}>{result.text}</Message>}
        <Button type="submit" disabled={sending} className="w-full">
          {sending ? 'Adding…' : 'Sign up'}
        </Button>
        <p className="text-muted">
          Already signed up?{' '}
          <Link to="/login" className="text-accent underline">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
