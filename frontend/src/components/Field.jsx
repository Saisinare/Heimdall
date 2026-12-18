// Phones keep 16px text in inputs, because iPhones zoom in on anything smaller.
// A label, an input and its error message, connected so screen readers read them together.
// "as" can be input, textarea or select. Give an "id" if two fields share a name.
export default function Field({
  as: Input = 'input',
  label,
  name,
  id = name,
  hint,
  error,
  className = '',
  ...props
}) {
  const notes = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[13px] font-semibold text-ink">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-[12px] leading-snug text-muted">
          {hint}
        </p>
      )}
      <Input
        id={id}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={notes || undefined}
        className={`mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-[14px] text-ink
          placeholder:text-faded transition-shadow outline-none max-sm:text-[16px]
          focus:border-accent focus:ring-2 focus:ring-accent/15
          ${error ? 'border-danger' : 'border-line-strong'}`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[12px] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
