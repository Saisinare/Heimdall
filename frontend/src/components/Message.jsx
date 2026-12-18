const STYLES = {
  error: 'border-red-200 bg-red-50 text-danger',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
};

// role="alert" makes screen readers read an error as soon as it appears.
export default function Message({ kind = 'error', children }) {
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-3.5 py-3 text-[13px] leading-relaxed ${STYLES[kind]}`}
    >
      {children}
    </div>
  );
}
