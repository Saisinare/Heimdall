const STYLES = {
  primary: 'bg-ink text-white hover:bg-accent shadow-[0_1px_2px_rgba(20,15,10,0.15)]',
  dark: 'bg-ink text-white hover:bg-ink/85',
  secondary: 'border border-line-strong bg-white text-ink hover:border-ink hover:bg-paper',
  danger: 'border border-line-strong bg-white text-danger hover:border-danger hover:bg-red-50',
};

export default function Button({ look = 'primary', type = 'button', className = '', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5
        text-[13.5px] leading-none font-semibold transition-colors outline-none
        focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2
        focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-55
        ${STYLES[look]} ${className}`}
      {...props}
    />
  );
}
