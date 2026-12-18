import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import { LogoTile } from '../components/Logo.jsx';
import Message from '../components/Message.jsx';
import { useForm } from '../useForm.js';

const STARTING_POINTS = [
  { colour: '#2f49cf', label: 'Your own report link' },
  { colour: '#f05a24', label: 'Frontend, Backend & Mobile teams' },
  { colour: '#008c2b', label: 'A practice Jira, ready to try' },
];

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
    <div className="mx-auto max-w-[450px] px-4 pt-8 pb-12 sm:pt-10">
      <header className="space-y-4 text-center">
        <LogoTile />
        <div>
          <h1 className="text-[30px] leading-[1.05] font-semibold tracking-[-0.035em]">
            Add your organization
          </h1>
          <p className="mt-1 font-serif text-[25px] leading-none text-muted italic">it takes a minute</p>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-[22px] border border-line bg-white p-5 shadow-[0_24px_60px_-45px_rgba(35,27,18,0.45)] sm:p-7"
      >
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
        <Button type="submit" disabled={sending} className="w-full py-3">
          {sending ? 'Adding…' : 'Create workspace'}
        </Button>
        <p className="text-center text-[13px] text-muted">
          Already signed up?{' '}
          <Link to="/login" className="font-semibold text-accent underline underline-offset-4">
            Log in
          </Link>
        </p>
      </form>

      <ul className="mt-5 space-y-2">
        {STARTING_POINTS.map((point) => (
          <li
            key={point.label}
            className="flex items-center justify-center gap-2 text-[12.5px] font-medium text-muted"
          >
            <span className="size-2 rounded-full" style={{ backgroundColor: point.colour }} />
            {point.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
