import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import Message from '../components/Message.jsx';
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
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-5">
      <h1 className="text-3xl font-semibold tracking-tight">Add your organization</h1>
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
  );
}
