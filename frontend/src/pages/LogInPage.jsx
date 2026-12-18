import { Link, useNavigate } from 'react-router-dom';
import { logIn } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import { LogoTile } from '../components/Logo.jsx';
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
    <div className="mx-auto max-w-[430px] px-4 pt-8 pb-12 sm:pt-12">
      <header className="space-y-4 text-center">
        <LogoTile />
        <div>
          <h1 className="text-[30px] leading-[1.05] font-semibold tracking-[-0.035em]">Log in</h1>
          <p className="mt-1 font-serif text-[25px] leading-none text-muted italic">to your reports</p>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-[22px] border border-line bg-white p-5 shadow-[0_24px_60px_-45px_rgba(35,27,18,0.45)] sm:p-7"
      >
        <Field label="Email" type="email" autoComplete="email" required {...field('adminEmail')} />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          {...field('password')}
        />
        {result && <Message kind={result.kind}>{result.text}</Message>}
        <Button type="submit" disabled={sending} className="w-full py-3">
          {sending ? 'Checking…' : 'Log in'}
        </Button>
        <p className="text-center text-[13px] text-muted">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-accent underline underline-offset-4">
            Add your organization
          </Link>
        </p>
      </form>

      <p className="mx-auto mt-5 max-w-[350px] text-center text-[12px] leading-relaxed text-muted">
        Your session lasts until you close this browser tab. New organizations start with three
        teams and a safe fake Jira.
      </p>
    </div>
  );
}
