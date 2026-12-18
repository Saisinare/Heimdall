// A page heading. "faded" is an optional second line in grey.
export default function PageTitle({ children, faded }) {
  return (
    <h1 className="text-3xl font-medium tracking-tight text-balance wrap-break-word sm:text-4xl">
      {children}
      {faded && <span className="block text-faded">{faded}</span>}
    </h1>
  );
}
