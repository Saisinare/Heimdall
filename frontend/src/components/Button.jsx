const STYLES = {
  primary: 'bg-accent text-white hover:bg-accent-dark',
  dark: 'bg-ink text-white hover:bg-ink/80',
  secondary: 'border border-line bg-white text-ink hover:border-muted',
  danger: 'border border-line bg-white text-danger hover:border-danger',
};

export default function Button({ look = 'primary', type = 'button', className = '', ...props }) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-xl px-4 py-2 font-medium transition-colors
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
        disabled:cursor-not-allowed disabled:opacity-60 ${STYLES[look]} ${className}`}
      {...props}
    />
  );
}
