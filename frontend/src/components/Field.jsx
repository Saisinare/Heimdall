// A label, an input and its error message, connected so screen readers read them together.
// "as" can be input, textarea or select. Give an "id" if two fields share a name.
export default function Field({
  as: Input = 'input',
  label,
  name,
  id = name,
  hint,
  error,
  ...props
}) {
  const notes = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');

  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      <Input
        id={id}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={notes || undefined}
        className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2.5
          focus:outline-2 focus:outline-accent ${error ? 'border-danger' : 'border-muted/60'}`}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
