// A label, an input and its error message, connected so screen readers read them together.
// "as" can be input, textarea or select.
export default function Field({ as: Input = 'input', label, name, hint, error, ...props }) {
  const notes = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ');

  return (
    <div>
      <label htmlFor={name} className="block font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${name}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <Input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={notes || undefined}
        className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2.5
          focus:outline-2 focus:outline-accent ${error ? 'border-danger' : 'border-muted/60'}`}
        {...props}
      />
      {error && (
        <p id={`${name}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
