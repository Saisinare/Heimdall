import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getLogin } from '../api/admin.js';
import heimdall from '../assets/heimdall.png';
import {
  Artwork,
  CARD_BACKGROUNDS,
  HOME_CARDS,
  HomeCard,
} from '../components/DeliverableCard.jsx';
import Icon from '../components/Icon.jsx';
import Logo from '../components/Logo.jsx';

const NAV_LINKS = [
  ['How it works', '/#how'],
  ['Showcase', '/#showcase'],
  ['Features', '/#features'],
  ['Accuracy', '/#accuracy'],
  ['Teams', '/#teams'],
  ['Security', '/#security'],
];

const STATS = [
  ['24/30', 'sample bugs routed right', 'on the first pass'],
  ['80%', 'measured accuracy', 'never tuned after the test'],
  ['1:1', 'one bug, one ticket', 'duplicates are linked, not copied'],
  ['0', 'reports sent to Jira', 'without a person approving'],
];

const STEPS = [
  {
    number: '01',
    title: 'Share one report link',
    text: 'Users describe what went wrong in plain words. Testers can add steps, results and severity. Nobody needs an account.',
    icon: 'file-text',
  },
  {
    number: '02',
    title: 'Heimdall suggests a team',
    text: 'It compares the report’s meaning with each team description, falls back to shared words, and always shows the reason.',
    icon: 'sparkles',
  },
  {
    number: '03',
    title: 'You approve the ticket',
    text: 'Approve, change the team, link a duplicate or reject. Only after your decision does Heimdall create the Jira ticket.',
    icon: 'check',
  },
];

const FEATURES = [
  {
    title: 'It says why',
    text: 'Every suggestion keeps the matching sentence and score beside it, so you never have to guess why a team was picked.',
    icon: 'search',
    tone: 'bg-[#eef1ff] text-accent',
  },
  {
    title: 'It notices repeats',
    text: 'Similar earlier reports sit next to the new one. Link a duplicate and the original keeps the ticket and status.',
    icon: 'copy',
    tone: 'bg-[#fff1e9] text-coral',
  },
  {
    title: 'It waits for you',
    text: 'Nothing reaches Jira automatically. Approve, re-route or reject each report, and retry if Jira was unreachable.',
    icon: 'lock',
    tone: 'bg-[#eaf7ee] text-leaf',
  },
  {
    title: 'It uses your Jira',
    text: 'Connect your own Jira Cloud. Each ticket gets the team label and reporter type, or practice safely with fake Jira.',
    icon: 'automations',
    tone: 'bg-[#f6eff9] text-plum',
  },
];

const SAFEGUARDS = [
  {
    title: 'A person approves every ticket',
    text: 'Nothing reaches Jira until an admin approves, re-routes, rejects or links a duplicate. No silent automation.',
    icon: 'check',
  },
  {
    title: 'Jira tokens stay encrypted',
    text: 'Your API token is stored encrypted, never shown again on the page, and tested before it is saved.',
    icon: 'lock',
  },
  {
    title: 'Public pages stay private',
    text: 'People who report a bug see a reference and a plain status. Jira keys and internal errors never appear there.',
    icon: 'globe',
  },
  {
    title: 'Sessions live in this tab',
    text: 'Admin login is kept in session storage, clears when the tab closes, and signs out when you choose.',
    icon: 'user',
  },
];

const TEAM_TILES = [
  ['Frontend', 'Pages, buttons and layouts that break in the browser.', '#2f49cf', '01'],
  ['Backend', 'Payments, emails, logins and data that fail behind the scenes.', '#ef5a24', '02'],
  ['Mobile', 'Crashes, sync and layout problems on phones and tablets.', '#ff66b4', '03'],
  ['+ Your team', 'Describe one kind of problem per sentence. That is all.', '#e5d4b8', '04'],
];

function SectionIntro({ eyebrow, title, text, centre = false }) {
  return (
    <div
      className={`grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-end ${
        centre ? 'text-center' : ''
      }`}
    >
      <div>
        <p className="text-[11px] font-bold tracking-[0.18em] text-coral uppercase">{eyebrow}</p>
        <h2 className="mt-3 max-w-[640px] text-[32px] leading-[1.04] font-medium tracking-[-0.038em] text-balance sm:text-[42px]">
          {title}
        </h2>
      </div>
      {text && (
        <p
          className={`max-w-lg text-[14.5px] leading-relaxed text-muted lg:justify-self-end ${
            centre ? 'lg:mx-auto' : ''
          }`}
        >
          {text}
        </p>
      )}
    </div>
  );
}

// A small stack of the same editorial covers used in the workspace, arranged like
// covers on a desk rather than a dashboard grid.
function HeroCollage() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-[5/4.25] w-full max-w-[340px] min-[420px]:max-w-[440px] select-none sm:max-w-[520px]"
    >
      <div className="absolute inset-[5%] -rotate-[1.5deg] rounded-[38px] bg-[#f1eee9]" />
      <div className="absolute top-[3%] right-[5%] size-24 rounded-full border-[16px] border-white/70" />
      <div className="absolute bottom-[5%] left-[1%] size-16 rounded-full bg-[#ffd400]/80 blur-[1px]" />

      {/* Blue cover */}
      <div className="absolute top-[6%] left-[2%] z-20 w-[62%] -rotate-[3deg] overflow-hidden rounded-[16px] bg-card shadow-[0_26px_48px_-24px_rgba(32,25,18,0.48)] ring-1 ring-black/5 sm:rounded-[18px]">
        <div className="relative h-[124px] overflow-hidden bg-[#2f49cf] text-white sm:h-[204px]">
          {/* The figure from the logo, without its tile */}
          <img src={heimdall} alt="" className="absolute right-[7%] bottom-0 h-full w-auto max-w-none" />
          <div className="relative px-2.5 pt-2.5 sm:px-3.5 sm:pt-3.5">
            <p className="text-[6.5px] font-semibold tracking-[0.17em] text-white/80 sm:text-[8.5px]">
              BUG REPORT ROUTER
            </p>
            <p className="mt-1 max-w-[46%] font-serif text-[15px] leading-[0.98] tracking-[-0.01em] sm:mt-1.5 sm:text-[25px]">
              Every bug, read and routed.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-3.5 sm:py-2.5">
          <Icon name="brief" className="size-3.5 shrink-0 text-leaf sm:size-4" />
          <span className="truncate text-[9.5px] font-semibold sm:text-[12.5px]">
            Report a bug in plain words
          </span>
        </div>
      </div>

      {/* Pink accuracy cover */}
      <div className="absolute top-[1%] right-[0%] z-20 w-[41%] rotate-[5deg] overflow-hidden rounded-[14px] bg-card shadow-[0_22px_40px_-22px_rgba(32,25,18,0.42)] ring-1 ring-black/5 sm:rounded-[16px]">
        <div className="h-[82px] sm:h-[122px]">
          <Artwork
            theme={2}
            data={{
              eyebrow: 'MEASURED ACCURACY',
              metric: '80%',
              caption: 'right team on the first pass',
              pill: 'Result',
              dot: '#f97316',
            }}
          />
        </div>
        <div className="px-2.5 py-2 text-[9px] font-semibold sm:px-3 sm:py-2.5 sm:text-[11px]">
          24 of 30 new sample bugs
        </div>
      </div>

      {/* Yellow rule cover */}
      <div className="absolute bottom-[1%] left-[5%] z-10 w-[42%] -rotate-[4deg] overflow-hidden rounded-[14px] bg-card shadow-[0_22px_40px_-22px_rgba(32,25,18,0.42)] ring-1 ring-black/5 sm:rounded-[16px]">
        <div className="h-[78px] sm:h-[130px]">
          <Artwork
            theme={3}
            data={{
              eyebrow: 'ONE BUG, ONE TICKET',
              subline: 'repeats stay linked',
              big: '1:1',
              pill: 'Rule',
              dot: '#f97316',
            }}
          />
        </div>
        <div className="px-2.5 py-1.5 text-[9px] font-semibold sm:px-3 sm:py-2 sm:text-[11px]">
          Duplicates stay linked
        </div>
      </div>

      {/* Orange paper cover */}
      <div className="absolute right-[1%] bottom-[8%] z-10 w-[47%] rotate-[4deg] overflow-hidden rounded-[14px] bg-card shadow-[0_22px_40px_-22px_rgba(32,25,18,0.42)] ring-1 ring-black/5 sm:rounded-[16px]">
        <div className="h-[92px] sm:h-[150px]">
          <Artwork
            theme={1}
            data={{
              eyebrow: 'REVIEWED FIRST',
              paperText: 'Nothing reaches Jira until you approve.',
              pill: 'Review',
              dot: '#f97316',
            }}
          />
        </div>
        <div className="px-2.5 py-1.5 text-[9px] font-semibold sm:px-3 sm:py-2 sm:text-[11px]">
          You stay in control
        </div>
      </div>

      {/* Floating route chip */}
      <div className="absolute top-[50%] left-[31%] z-30 flex -rotate-[2deg] items-center gap-2 rounded-[12px] border border-line bg-white px-2.5 py-2 shadow-[0_18px_38px_-18px_rgba(32,25,18,0.45)] sm:gap-2.5 sm:rounded-[14px] sm:px-3.5 sm:py-2.5">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-leaf text-white sm:size-7">
          <Icon name="check" className="size-3.5 sm:size-4" strokeWidth={2.3} />
        </span>
        <span>
          <span className="block text-[10px] leading-tight font-semibold sm:text-[12px]">
            Routed to Frontend
          </span>
          <span className="block text-[9px] leading-tight text-muted sm:text-[10.5px]">
            with a reason you can read
          </span>
        </span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { hash, key } = useLocation();
  const scrollRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const login = getLogin();
  const slug = login?.organization?.slug;
  const statusHref = slug ? `/o/${slug}/status` : '/login';
  const reportHref = slug ? `/o/${slug}` : '/signup';

  // Links such as /#how arrive at the landing page, then scroll to that section.
  useEffect(() => {
    setMenuOpen(false);
    const container = scrollRef.current;
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    } else if (container) {
      container.scrollTo({ top: 0 });
    }
  }, [hash, key]);

  return (
    <div
      ref={scrollRef}
      className="soft-scroll h-dvh overflow-x-hidden overflow-y-auto bg-paper text-ink"
    >
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Heimdall home" className="flex shrink-0 items-center gap-2.5">
            <Logo className="size-9" />
            <span className="text-[18px] font-semibold tracking-[-0.03em]">Heimdall</span>
          </Link>

          <nav aria-label="Landing sections" className="hidden items-center gap-0.5 md:flex">
            {NAV_LINKS.map(([label, to]) => (
              <Link
                key={to}
                to={to}
                className="rounded-full px-3 py-2 text-[13px] font-medium text-ink/65 transition-colors hover:bg-white/80 hover:text-ink"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 sm:flex">
            {login ? (
              <>
                <Link
                  to={reportHref}
                  className="rounded-full px-3 py-2 text-[13px] font-medium text-ink/65 transition-colors hover:text-ink"
                >
                  Report a bug
                </Link>
                <Link
                  to="/admin/reports"
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[13px] leading-none font-semibold text-white transition-colors hover:bg-accent"
                >
                  Open dashboard <Icon name="arrow-right" className="size-4" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-3 py-2 text-[13px] font-medium text-ink/65 transition-colors hover:text-ink"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[13px] leading-none font-semibold text-white transition-colors hover:bg-accent"
                >
                  Add your organization
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="grid size-10 place-items-center rounded-[12px] text-ink/70 hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-accent sm:hidden"
          >
            <Icon name={menuOpen ? 'x' : 'list'} className="size-5" />
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-line bg-paper px-4 pt-3 pb-5 sm:hidden">
            <nav aria-label="Landing sections" className="grid gap-1">
              {NAV_LINKS.map(([label, to]) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-[14px] font-medium text-ink/80 hover:bg-white"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid gap-2 border-t border-line pt-4">
              {login ? (
                <>
                  <Link
                    to="/admin/reports"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-[13.5px] font-semibold text-white"
                  >
                    Open dashboard <Icon name="arrow-right" className="size-4" />
                  </Link>
                  <Link
                    to={reportHref}
                    className="rounded-full border border-line-strong bg-white px-4 py-3 text-center text-[13.5px] font-semibold"
                  >
                    Report a bug
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-[13.5px] font-semibold text-white"
                  >
                    Add your organization <Icon name="arrow-right" className="size-4" />
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-full border border-line-strong bg-white px-4 py-3 text-center text-[13.5px] font-semibold"
                  >
                    Log in
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-[420px] rounded-full bg-[#e9edff] blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[55%] -left-32 size-[340px] rounded-full bg-[#fff0e6] blur-3xl"
          />
          <div className="relative mx-auto grid max-w-[1180px] items-center gap-8 px-4 pt-10 pb-14 sm:px-6 sm:pt-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10 lg:px-8 lg:pt-16 lg:pb-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[11.5px] font-semibold text-ink/70 shadow-[0_8px_20px_-16px_rgba(35,27,18,0.4)]">
                <span className="dotted-ring text-coral" /> Bug triage, handled with care
              </p>
              <h1 className="mt-5 text-[42px] leading-[0.98] font-medium tracking-[-0.045em] text-balance sm:text-[58px] lg:text-[64px]">
                Every bug report,
                <br />
                read, routed,{' '}
                <span className="font-serif font-normal tracking-[-0.02em] text-accent italic">
                  and understood.
                </span>
              </h1>
              <p className="mt-5 max-w-[500px] text-[16px] leading-[1.6] text-ink/70">
                Share one link with users and testers. Heimdall reads each report in plain words,
                suggests the right team with a reason you can check, and waits for you before
                creating a Jira ticket.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {login ? (
                  <Link
                    to="/admin/reports"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[14px] font-semibold text-white shadow-[0_14px_30px_-18px_rgba(32,25,18,0.65)] transition-colors hover:bg-accent"
                  >
                    Open your dashboard <Icon name="arrow-right" className="size-4" />
                  </Link>
                ) : (
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[14px] font-semibold text-white shadow-[0_14px_30px_-18px_rgba(32,25,18,0.65)] transition-colors hover:bg-accent"
                  >
                    Add your organization <Icon name="arrow-right" className="size-4" />
                  </Link>
                )}
                <Link
                  to="/#how"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3 text-[14px] font-semibold text-ink transition-colors hover:border-ink hover:bg-paper"
                >
                  See how it works <Icon name="chevron-down" className="size-4" />
                </Link>
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] font-medium text-muted">
                <span>No Jira account needed to start</span>
                <span aria-hidden="true" className="hidden text-line-strong sm:inline">
                  |
                </span>
                <span>Three starter teams included</span>
                <span aria-hidden="true" className="hidden text-line-strong sm:inline">
                  |
                </span>
                <span>Built-in practice Jira</span>
              </p>
            </div>

            <HeroCollage />
          </div>
        </section>

        {/* Proof strip */}
        <section className="border-y border-line bg-[#fbfaf8]">
          <div className="mx-auto grid max-w-[1180px] grid-cols-2 gap-y-7 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
            {STATS.map(([value, label, note], index) => (
              <div
                key={value + label}
                className={index > 0 ? 'lg:border-l lg:border-line lg:pl-7' : undefined}
              >
                <p className="font-serif text-[40px] leading-[0.85] tracking-[-0.03em] text-ink">
                  {value}
                </p>
                <p className="mt-3 text-[12.5px] leading-tight font-semibold">{label}</p>
                <p className="mt-1 text-[11.5px] leading-snug text-muted">{note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
            <SectionIntro
              eyebrow="How it works"
              title={
                <>
                  From “something broke” to the right team,{' '}
                  <span className="font-serif font-normal text-muted italic">
                    without the guesswork.
                  </span>
                </>
              }
              text="One link for end users and testers. Heimdall turns a plain description into a clear suggestion, shows the evidence, and waits for an admin before anything is sent to Jira."
            />

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <article
                  key={step.number}
                  className="relative overflow-hidden rounded-[22px] border border-line bg-white p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-[40px] leading-none text-faded">
                      {step.number}
                    </span>
                    <span
                      className="grid size-11 place-items-center rounded-[13px] text-white"
                      style={{ backgroundColor: CARD_BACKGROUNDS[index] }}
                    >
                      <Icon name={step.icon} className="size-[20px]" />
                    </span>
                  </div>
                  <h3 className="mt-8 text-[19px] font-semibold tracking-[-0.02em]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Showcase — the six editorial covers */}
        <section id="showcase" className="scroll-mt-20 border-t border-line py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
            <SectionIntro
              eyebrow="A look inside"
              title={
                <>
                  Calm covers that make a busy queue{' '}
                  <span className="font-serif font-normal text-muted italic">easy to scan.</span>
                </>
              }
              text="Every report becomes an editorial card: a clear title, the suggested team, a status pill and a date. Open one to read the full report and decide what happens next."
            />
            <div className="mt-10 grid max-w-[900px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {HOME_CARDS.map((card, index) => (
                <HomeCard key={card.title} card={card} index={index} />
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 border-t border-line py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
            <SectionIntro
              eyebrow="Features"
              title={
                <>
                  Suggested by Heimdall,{' '}
                  <span className="font-serif font-normal text-muted italic">decided by you.</span>
                </>
              }
              text="The small, careful things that make triage trustworthy: visible reasons, duplicate checks, safe retries and a live link back to your own Jira Cloud."
            />

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <article
                  key={feature.title}
                  className="flex gap-4 rounded-[22px] border border-line bg-white p-5 sm:p-6"
                >
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-[13px] ${feature.tone}`}
                  >
                    <Icon name={feature.icon} className="size-[21px]" />
                  </span>
                  <div>
                    <h3 className="text-[18px] font-semibold tracking-[-0.02em]">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
                      {feature.text}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Accuracy */}
        <section id="accuracy" className="scroll-mt-20 pb-4">
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-[26px] bg-[#2f49cf] text-white">
              <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:p-10">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.18em] text-white/65 uppercase">
                    Measured accuracy
                  </p>
                  <h2 className="mt-3 max-w-[520px] text-[32px] leading-[1.04] font-medium tracking-[-0.035em] text-balance sm:text-[42px]">
                    The right team on the first pass, interpreted by meaning rather than keywords.
                  </h2>
                  <p className="mt-4 max-w-[480px] text-[14px] leading-relaxed text-white/75">
                    On 30 new sample bugs that were never used for tuning, Heimdall routed 24
                    correctly, left 3 for a person in Needs Triage and sent 3 to the wrong team.
                    Every suggestion is still reviewed by an admin.
                  </p>
                  <Link
                    to="/#how"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-[#f5ead8]"
                  >
                    See how matching works <Icon name="arrow-right" className="size-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  {[
                    ['24', 'Right team', '80%'],
                    ['3', 'Left for a person', '10%'],
                    ['3', 'Wrong team', '10%'],
                  ].map(([value, label, percent], index) => (
                    <div
                      key={label}
                      className={`rounded-[20px] p-4 ${
                        index === 0 ? 'bg-[#ffd400] text-ink' : 'bg-white/11 text-white'
                      }`}
                    >
                      <p className="font-serif text-[54px] leading-[0.8] tracking-[-0.04em] sm:text-[66px]">
                        {value}
                      </p>
                      <p className="mt-4 text-[12px] leading-tight font-semibold">{label}</p>
                      <p
                        className={`mt-1 text-[11px] ${
                          index === 0 ? 'text-ink/65' : 'text-white/60'
                        }`}
                      >
                        of 30 · {percent}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Teams */}
        <section id="teams" className="scroll-mt-20 py-12 sm:py-16">
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 rounded-[26px] bg-[#f5ead8] p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-10">
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#8a5a2a] uppercase">
                  Teams
                </p>
                <h2 className="mt-3 max-w-[520px] text-[32px] leading-[1.04] font-medium tracking-[-0.035em] text-balance sm:text-[40px]">
                  Describe what each team fixes.{' '}
                  <span className="font-serif font-normal text-[#755f49] italic">
                    We handle the rest.
                  </span>
                </h2>
                <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-[#6b5d4e]">
                  Every organization starts with Frontend, Backend and Mobile. Edit their
                  descriptions, delete one or add your own. There are no keyword lists or weights
                  to maintain.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {login ? (
                    <Link
                      to="/admin/teams"
                      className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-accent"
                    >
                      Manage teams <Icon name="arrow-right" className="size-4" />
                    </Link>
                  ) : (
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-accent"
                    >
                      Start with 3 teams <Icon name="arrow-right" className="size-4" />
                    </Link>
                  )}
                  <Link
                    to="/#how"
                    className="rounded-full border border-[#c8b79f] bg-white/55 px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-white"
                  >
                    See how routing works
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {TEAM_TILES.map(([name, text, colour, number], index) => (
                  <div
                    key={name}
                    className="flex min-h-[148px] flex-col justify-between rounded-[17px] p-4"
                    style={{
                      backgroundColor: colour,
                      color: index === 3 ? '#201d1a' : 'white',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-serif text-[25px] leading-[0.95]">{name}</p>
                      <span className="text-[10px] font-semibold opacity-60">{number}</span>
                    </div>
                    <p className="mt-4 text-[11.5px] leading-snug opacity-80">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Security */}
        <section id="security" className="scroll-mt-20 border-t border-line py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-start lg:gap-12">
              <div className="lg:sticky lg:top-24">
                <SectionIntro
                  eyebrow="Security & control"
                  title={
                    <>
                      Careful with your data,{' '}
                      <span className="font-serif font-normal text-muted italic">
                        honest about limits.
                      </span>
                    </>
                  }
                />
                <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-muted">
                  Heimdall is built so a bug report cannot quietly become a ticket, and so the
                  people reporting bugs never see what they should not.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {SAFEGUARDS.map((item, index) => (
                  <article
                    key={item.title}
                    className="rounded-[22px] border border-line bg-white p-5 sm:p-6"
                  >
                    <span
                      className="grid size-10 place-items-center rounded-[12px] text-white"
                      style={{ backgroundColor: CARD_BACKGROUNDS[(index + 3) % 6] }}
                    >
                      <Icon name={item.icon} className="size-[19px]" />
                    </span>
                    <h3 className="mt-5 text-[16.5px] leading-snug font-semibold tracking-[-0.02em]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{item.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="pb-14 sm:pb-20">
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[28px] bg-ink px-6 py-9 text-white sm:px-10 sm:py-12">
              <div className="relative z-10 flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-end">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.18em] text-white/50 uppercase">
                    Ready when you are
                  </p>
                  <h2 className="mt-3 max-w-2xl text-[36px] leading-[1.02] font-medium tracking-[-0.038em] text-balance sm:text-[48px]">
                    Give your bugs a way in.
                  </h2>
                  <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-white/65">
                    Add your organization, share the report link and try everything with the
                    built-in practice Jira. No Jira account needed to start.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  {login ? (
                    <>
                      <Link
                        to="/admin/reports"
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[13.5px] font-semibold text-ink transition-colors hover:bg-[#ffd400]"
                      >
                        Open your dashboard <Icon name="arrow-right" className="size-4" />
                      </Link>
                      <Link
                        to={reportHref}
                        className="rounded-full border border-white/25 px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/10"
                      >
                        Report a bug
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/signup"
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[13.5px] font-semibold text-ink transition-colors hover:bg-[#ffd400]"
                      >
                        Add your organization <Icon name="arrow-right" className="size-4" />
                      </Link>
                      <Link
                        to="/login"
                        className="rounded-full border border-white/25 px-5 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/10"
                      >
                        Log in
                      </Link>
                    </>
                  )}
                </div>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 size-[310px] rounded-full bg-[#2f49cf] opacity-80 blur-[2px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -bottom-28 size-[240px] rounded-full bg-[#ff66b4] opacity-80"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-[#fbfaf8]">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-9 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-2.5">
            <Logo className="size-8" />
            <div>
              <p className="text-[14px] leading-tight font-semibold tracking-[-0.02em]">Heimdall</p>
              <p className="text-[11.5px] text-muted">Bugs, read and routed with care.</p>
            </div>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium text-muted">
            <Link to="/#how" className="hover:text-ink">
              How it works
            </Link>
            <Link to="/#features" className="hover:text-ink">
              Features
            </Link>
            <Link to="/#accuracy" className="hover:text-ink">
              Accuracy
            </Link>
            <Link to={statusHref} className="hover:text-ink">
              Check status
            </Link>
            <Link to={login ? '/admin/reports' : '/login'} className="hover:text-ink">
              {login ? 'Dashboard' : 'Log in'}
            </Link>
          </nav>
          <p className="text-[11.5px] text-muted">© {new Date().getFullYear()} Heimdall</p>
        </div>
      </footer>
    </div>
  );
}
