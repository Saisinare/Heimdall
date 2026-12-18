const STYLES = {
  error: 'border-danger/40 bg-red-50 text-danger',
  warning: 'border-amber-300 bg-amber-50 text-amber-900',
  success: 'border-emerald-300 bg-emerald-50 text-emerald-900',
};

// role="alert" makes screen readers read an error as soon as it appears.
export default function Message({ kind = 'error', children }) {
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 ${STYLES[kind]}`}
    >
      {children}
    </div>
  );
}
