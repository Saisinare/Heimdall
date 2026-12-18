// A page heading. "faded" is an optional second line in grey.
export default function PageTitle({ children, faded }) {
  return (
    <h1 className="text-2xl font-medium tracking-tight text-balance wrap-break-word">
      {children}
      {faded && <span className="block text-faded">{faded}</span>}
    </h1>
  );
}
