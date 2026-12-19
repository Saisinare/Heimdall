import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { PortraitAvatar } from './Avatar.jsx';

export const CARD_BACKGROUNDS = ['#2f49cf', '#ef5a24', '#ff66b4', '#ffd400', '#a5527a', '#008c2b'];

export function StatusPill({ label, dot = '#f97316' }) {
  return (
    <span
      className="absolute bottom-2.5 left-2.5 z-10 inline-flex max-w-[calc(100%-20px)] items-center gap-1.5
        rounded-full bg-[#fbf8f2] px-2.5 py-[5px] text-[12px] leading-none font-semibold text-ink
        shadow-[0_2px_7px_rgba(20,15,10,0.16)]"
    >
      <span className="dotted-ring" style={{ color: dot }} />
      <span className="truncate">{label}</span>
    </span>
  );
}

function Plant() {
  return (
    <svg
      viewBox="0 0 96 104"
      aria-hidden="true"
      className="absolute right-2 bottom-0 h-[88px] w-[80px]"
    >
      <path
        d="M50 62C38 55 30 43 34 28c14 4 22 17 16 34Z"
        fill="#1b9a52"
      />
      <path
        d="M50 62c10-12 23-20 37-18-1 15-16 24-37 18Z"
        fill="#27b765"
      />
      <path
        d="M48 62c-1-15-2-29 3-43 10 13 10 28-3 43Z"
        fill="#0d7a3b"
      />
      <path d="M48 64c2-12 8-23 17-31M48 64c-2-10-6-19-11-26" stroke="#a9dfbd" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <rect x="20" y="64" width="56" height="8" rx="2" fill="#d57a4e" />
      <path d="M24 72h48l-6 30H30Z" fill="#9d4a2e" />
      <path d="M27 81h42M29 89h38M31 96h34" stroke="#d98a61" strokeWidth="2" opacity="0.55" />
      <path d="M27 74h42l-2 8H29Z" fill="#b75b38" opacity="0.65" />
    </svg>
  );
}

function BlueArt({ data }) {
  return (
    <div className="relative h-full overflow-hidden bg-[#2f49cf] px-3.5 pt-3.5 text-white">
      <p className="text-[8.5px] font-semibold tracking-[0.17em] text-white/80 uppercase">
        {data.eyebrow}
      </p>
      <h3
        className={`mt-1.5 font-serif text-[25px] leading-[0.98] tracking-[-0.01em] text-balance line-clamp-3 ${
          data.plant === false ? 'max-w-full' : 'max-w-[72%]'
        }`}
      >
        {data.title}
      </h3>
      {data.plant !== false && <Plant />}
    </div>
  );
}

function OrangeArt({ data }) {
  return (
    <div className="relative h-full overflow-hidden bg-[#ef5a24]">
      <div className="absolute top-3 right-3 bottom-3 left-[45%] overflow-hidden rounded-[2px] bg-[#f5ead8] px-2.5 pt-2.5 pb-8 text-[#2b211a] shadow-[0_8px_18px_-10px_rgba(80,25,0,0.5)]">
        <p className="truncate text-[7.5px] font-bold tracking-[0.16em] text-[#756554] uppercase">
          {data.eyebrow}
        </p>
        <p className="mt-1.5 font-serif text-[16px] leading-[1.04] text-balance line-clamp-5">
          {data.paperText}
        </p>
        <div className="absolute right-2.5 bottom-2.5 left-2.5 space-y-[5px]">
          <span className="block h-px bg-[#cbb9a4]" />
          <span className="block h-px bg-[#cbb9a4]" />
          <span className="block h-[6px] w-6 bg-[#2b211a]" />
        </div>
      </div>
      <StatusPill label={data.pill} dot={data.dot} />
    </div>
  );
}

function PinkArt({ data }) {
  const metric = String(data.metric ?? '');
  const size = metric.length <= 2 ? 'text-[58px]' : metric.length <= 3 ? 'text-[49px]' : 'text-[39px]';
  return (
    <div className="relative h-full overflow-hidden bg-[#ff66b4] px-3.5 pt-3 text-[#23171c]">
      <p className="text-[8.5px] font-bold tracking-[0.16em] text-[#3a1f2c]/75 uppercase">
        {data.eyebrow}
      </p>
      <div className="mt-2.5 flex items-end gap-2">
        <span className={`font-serif ${size} leading-[0.8] tracking-[-0.035em]`}>{metric}</span>
        {data.caption && (
          <span className="mb-0.5 max-w-[82px] text-[10.5px] leading-[1.15] font-medium text-[#3a1f2c]">
            {data.caption}
          </span>
        )}
      </div>
      <StatusPill label={data.pill} dot={data.dot} />
    </div>
  );
}

function YellowArt({ data }) {
  const big = String(data.big ?? '');
  const size = big.length >= 4 ? 'text-[54px]' : big.length === 3 ? 'text-[70px]' : 'text-[76px]';
  return (
    <div className="relative h-full overflow-hidden bg-[#ffd400] px-3.5 pt-3.5 text-[#211c12]">
      <p className="text-[8.5px] font-bold tracking-[0.16em] text-[#2a2415]/80 uppercase">
        {data.eyebrow}
      </p>
      <p className="mt-2 max-w-[48%] text-[11.5px] leading-[1.12] font-semibold text-[#2a2415]">
        {data.subline}
      </p>
      <span
        className={`absolute right-1.5 -bottom-3 font-serif ${size} leading-none tracking-[-0.055em]`}
      >
        {big}
      </span>
      <StatusPill label={data.pill} dot={data.dot} />
    </div>
  );
}

function MauveArt({ data }) {
  return (
    <div className="relative h-full overflow-hidden bg-[#a5527a] px-3.5 pt-3 text-[#fbf1f6]">
      <p className="text-[8.5px] font-bold tracking-[0.16em] text-white/65 uppercase">
        {data.eyebrow}
      </p>
      <div className="mt-2">
        {(data.lines ?? []).slice(0, 3).map((line, index) => (
          <div
            key={index}
            className="flex items-center gap-2 border-b border-white/20 py-[5px] text-[11.5px] leading-none last:border-b-0"
          >
            <span className="w-4 shrink-0 text-[9px] font-semibold text-white/55">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="truncate font-medium">{line}</span>
          </div>
        ))}
      </div>
      <StatusPill label={data.pill} dot={data.dot} />
    </div>
  );
}

function GreenArt({ data }) {
  return (
    <div className="relative h-full overflow-hidden bg-[#008c2b] px-3.5 pt-3.5 text-white">
      <div className="absolute top-3.5 left-3.5 grid h-[52px] w-[40px] place-items-center rounded-[2px] bg-[#f5ebd6] text-ink shadow-[0_5px_12px_-6px_rgba(0,0,0,0.5)]">
        <span className="text-[7.5px] leading-none font-bold tracking-[0.12em] uppercase">
          {data.month}
        </span>
        <span className="-mt-1 text-[23px] leading-none font-medium tracking-[-0.04em]">
          {data.day}
        </span>
      </div>
      <h3 className="absolute top-3.5 right-3.5 left-[66px] font-serif text-[21px] leading-[1.01] text-balance line-clamp-2">
        {data.title}
      </h3>
      <p className="absolute top-[72px] right-3.5 left-[66px] text-[7.5px] font-semibold tracking-[0.19em] text-white/75 uppercase">
        {data.small}
      </p>
      <StatusPill label={data.pill} dot={data.dot} />
    </div>
  );
}

// Draws the top artwork of a card. The six themes repeat in a fixed order so a
// collection feels like a set of designed covers, not six copies of one template.
export function Artwork({ theme = 0, data }) {
  const variant = ((theme % 6) + 6) % 6;
  if (variant === 0) return <BlueArt data={data} />;
  if (variant === 1) return <OrangeArt data={data} />;
  if (variant === 2) return <PinkArt data={data} />;
  if (variant === 3) return <YellowArt data={data} />;
  if (variant === 4) return <MauveArt data={data} />;
  return <GreenArt data={data} />;
}

// Shared frame for every cover: artwork on top, metadata on the warm card below.
export function CardFrame({
  to,
  onClick,
  theme,
  art,
  typeIcon,
  typeIconClass = 'text-ink',
  typeLabel,
  title,
  metaIcon = 'calendar',
  meta,
  showAvatar = true,
  children,
}) {
  const className =
    'card-lift group block overflow-hidden rounded-[14px] bg-card text-left outline-none ' +
    'focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-panel ' +
    'hover:shadow-[0_20px_38px_-25px_rgba(32,29,26,0.45)]';

  const inner = (
    <>
      <div className="h-[138px] overflow-hidden rounded-t-[14px]">
        <Artwork theme={theme} data={art} />
      </div>
      <div className="px-3.5 pt-2.5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-ink/85">
            {typeIcon && <Icon name={typeIcon} className={`size-[15px] shrink-0 ${typeIconClass}`} />}
            <span className="truncate">{typeLabel}</span>
          </span>
          {showAvatar && <PortraitAvatar className="size-[22px] rounded-full" />}
        </div>
        <p className="mt-1.5 line-clamp-2 min-h-[2.55em] text-[14.5px] leading-[1.28] font-semibold tracking-[-0.01em] text-ink">
          {title}
        </p>
        {meta && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] leading-none font-medium text-muted">
            <Icon name={metaIcon} className="size-3.5 shrink-0" />
            <span className="truncate">{meta}</span>
          </p>
        )}
        {children}
      </div>
    </>
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={className}>
        {inner}
      </Link>
    );
  }

  return (
    <article onClick={onClick} className={className}>
      {inner}
    </article>
  );
}

const STATUS = {
  awaiting: {
    label: 'To review',
    dot: '#f97316',
    short: 'New',
    caption: 'waiting for review',
  },
  pending: {
    label: 'Jira pending',
    dot: '#d97706',
    short: 'Wait',
    caption: 'waiting for Jira',
  },
  ticket: {
    label: 'In Jira',
    dot: '#16a34a',
    short: 'Jira',
    caption: 'ticket created',
  },
  duplicate: {
    label: 'Duplicate',
    dot: '#8b5cf6',
    short: 'Dup',
    caption: 'linked to an earlier bug',
  },
  rejected: {
    label: 'Rejected',
    dot: '#64748b',
    short: 'No',
    caption: 'closed with no ticket',
  },
};

function reportStatus(report) {
  if (report.reviewStatus === 'awaiting-review') return STATUS.awaiting;
  if (report.reviewStatus === 'rejected') return STATUS.rejected;
  if (report.reviewStatus === 'duplicate') return STATUS.duplicate;
  if (report.jiraStatus === 'created') return STATUS.ticket;
  return STATUS.pending;
}

const REPORT_LOOKS = [
  { icon: 'book-open', colour: 'text-leaf' },
  { icon: 'mail', colour: 'text-coral' },
  { icon: 'chart', colour: 'text-accent' },
  { icon: 'share', colour: 'text-ink' },
  { icon: 'deliverables', colour: 'text-accent' },
  { icon: 'calendar', colour: 'text-[#b7791f]' },
];

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// One report, presented like an editorial deliverable cover.
export function ReportCard({ report, index = 0 }) {
  const theme = index % 6;
  const look = REPORT_LOOKS[theme];
  const status = reportStatus(report);
  const created = new Date(report.createdAt);
  const validDate = !Number.isNaN(created.getTime());
  const month = validDate ? created.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() : 'NEW';
  const day = validDate ? created.getDate() : '•';
  const team = report.team || 'Needs Triage';
  const reporter = report.reporterType === 'tester' ? 'Tester' : 'End user';
  const reference = report.reference || 'REPORT';
  const refTail = reference.split('-').pop() || '01';
  const firstLine = (report.description || report.title || 'A new report is ready to review.')
    .split(/[\n.!?]/)[0]
    .trim();

  let art;
  if (theme === 0) {
    art = { eyebrow: 'BUG REPORT', title: report.title, pill: status.label, dot: status.dot };
  } else if (theme === 1) {
    art = {
      eyebrow: team,
      paperText: firstLine || report.title,
      pill: status.label,
      dot: status.dot,
    };
  } else if (theme === 2) {
    art = {
      eyebrow: reference,
      metric: status.short,
      caption: status.caption,
      pill: status.label,
      dot: status.dot,
    };
  } else if (theme === 3) {
    const repeat = Number(report.reportCount) > 1 ? `${report.reportCount}×` : refTail;
    art = {
      eyebrow: 'ONE BUG, ONE TICKET',
      subline: `${reporter.toLowerCase()} · ${team}`,
      big: repeat,
      pill: status.label,
      dot: status.dot,
    };
  } else if (theme === 4) {
    art = {
      eyebrow: 'REPORT SNAPSHOT',
      lines: [team, `${reporter} report`, status.label],
      pill: status.label,
      dot: status.dot,
    };
  } else {
    art = {
      month,
      day,
      title: report.title,
      small: `NEW REPORT · ${reference}`,
      pill: status.label,
      dot: status.dot,
    };
  }

  return (
    <CardFrame
      to={`/admin/reports/${encodeURIComponent(report.reference)}`}
      theme={theme}
      art={art}
      typeIcon={look.icon}
      typeIconClass={look.colour}
      typeLabel={team}
      title={report.title}
      meta={formatDate(report.createdAt)}
    />
  );
}

// The six cards on the public overview. They explain the product while keeping the
// same editorial covers as the real report board.
export const HOME_CARDS = [
  {
    theme: 0,
    art: { eyebrow: 'BUG REPORT ROUTER', title: 'Every bug, read and routed.', pill: 'Start here', dot: '#f97316' },
    typeIcon: 'brief',
    typeIconClass: 'text-leaf',
    typeLabel: 'Step 01 · Share a link',
    title: 'Report a bug in plain words',
    meta: 'Takes about a minute',
    to: '/signup',
  },
  {
    theme: 1,
    art: {
      eyebrow: 'MEASURED ACCURACY',
      paperText: '24 of 30 sample bugs were routed to the right team.',
      pill: 'Measured',
      dot: '#f97316',
    },
    typeIcon: 'mail',
    typeIconClass: 'text-coral',
    typeLabel: 'Result · sample bugs',
    title: '80% right team on 30 new bugs',
    meta: 'Measured before any tuning',
    to: '/#accuracy',
  },
  {
    theme: 2,
    art: { eyebrow: 'ACCURACY', metric: '80%', caption: 'right team on the first pass', pill: 'Result', dot: '#f97316' },
    typeIcon: 'chart',
    typeIconClass: 'text-accent',
    typeLabel: 'Insight · routing',
    title: 'Meaning first, shared words second',
    meta: '24 of 30 correct',
    to: '/#accuracy',
  },
  {
    theme: 3,
    art: {
      eyebrow: 'ONE BUG, ONE TICKET',
      subline: 'repeats are linked, not duplicated',
      big: '1:1',
      pill: 'Rule',
      dot: '#f97316',
    },
    typeIcon: 'share',
    typeIconClass: 'text-ink',
    typeLabel: 'Duplicate control',
    title: 'Similar reports sit side by side',
    meta: 'You confirm every duplicate',
    to: '/#features',
  },
  {
    theme: 4,
    art: {
      eyebrow: 'HOW IT WORKS',
      lines: ['Describe the bug', 'Read why Heimdall chose', 'Approve or reject'],
      pill: '3 steps',
      dot: '#f97316',
    },
    typeIcon: 'users',
    typeIconClass: 'text-accent',
    typeLabel: 'Workflow · triage',
    title: 'You stay in control of every ticket',
    meta: 'No automatic approval',
    to: '/#how',
  },
  {
    theme: 5,
    art: {
      month: 'DEMO',
      day: '✓',
      title: 'The ticket lands in Jira.',
      small: 'DEMO JIRA INCLUDED',
      pill: 'Try it',
      dot: '#f97316',
    },
    typeIcon: 'calendar',
    typeIconClass: 'text-[#b7791f]',
    typeLabel: 'Practice · no account',
    title: 'Try it with the built-in fake Jira',
    meta: 'Connect real Jira later',
    to: '/signup',
  },
];

export function HomeCard({ card, index }) {
  return (
    <CardFrame
      to={card.to}
      theme={index}
      art={card.art}
      typeIcon={card.typeIcon}
      typeIconClass={card.typeIconClass}
      typeLabel={card.typeLabel}
      title={card.title}
      meta={card.meta}
    />
  );
}

export function CardGridSkeleton({
  count = 6,
  gridClassName = 'grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3',
}) {
  return (
    <div aria-label="Loading cards" className={gridClassName}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-[14px] bg-card">
          <div className="h-[138px] animate-pulse bg-line" />
          <div className="space-y-2.5 px-3.5 pt-3 pb-4">
            <div className="h-3 w-24 animate-pulse rounded-full bg-line" />
            <div className="h-4 w-4/5 animate-pulse rounded-full bg-line" />
            <div className="h-3 w-28 animate-pulse rounded-full bg-line" />
          </div>
        </div>
      ))}
    </div>
  );
}
