// A tiny editorial portrait used for the account tile and on card metadata.
// It is drawn rather than loaded from the network, so the app stays fast and private.
export function PortraitAvatar({ className = 'size-8' }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 overflow-hidden rounded-[9px] bg-[#211d1b] ${className}`}
    >
      <svg viewBox="0 0 40 40" className="h-full w-full">
        <defs>
          <linearGradient id="avatar-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4b3a35" />
            <stop offset="1" stopColor="#171413" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" fill="url(#avatar-bg)" />
        <path d="M7 40c.8-7.6 5.9-11.2 13-11.2S32.2 32.4 33 40Z" fill="#eee9e2" />
        <path d="M17.2 24.5h5.6V31c0 2.2-5.6 2.2-5.6 0Z" fill="#c98d6d" />
        <path
          d="M11.6 17.2c0-6 3.4-9.2 8.7-9.2 5 0 8.3 3.3 8.3 9.2 0 3.5-.2 7.6-1.5 10.5l-3.1-5.2-1-5.1-6 .2-1.4 5-3.1 5.1c-1.3-3-1.9-7.2-1.9-10.5Z"
          fill="#17110f"
        />
        <ellipse cx="20" cy="18.5" rx="6.2" ry="8" fill="#d7a17f" />
        <path d="M13.6 16.4c1.2-4.4 3.2-6.2 6.8-6.2 3.8 0 6 2.2 6.5 6-2.2-2.1-4.3-3-7-3-2 0-4.2.8-6.3 3.2Z" fill="#17110f" />
        <path d="M17.7 19.3h.01M22.3 19.3h.01" stroke="#3b2418" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M18.3 22.9c1 .8 2.4.8 3.4 0" stroke="#9b4b42" strokeWidth="1" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}

// The dark round profile mark at the top of the assistant panel.
export function PersonMark({ className = 'size-7' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-grid shrink-0 place-items-center rounded-full bg-ink text-white ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-[62%]" fill="currentColor">
        <circle cx="12" cy="8.3" r="3.5" />
        <path d="M5.3 19.6c.8-3.7 3.2-5.3 6.7-5.3s5.9 1.6 6.7 5.3Z" />
      </svg>
    </span>
  );
}
