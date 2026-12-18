import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getLogin, listReports } from '../api/admin.js';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { PersonMark } from './Avatar.jsx';

function reportCounts(reports) {
  if (!Array.isArray(reports)) return null;
  return {
    total: reports.length,
    waiting: reports.filter((report) => report.reviewStatus === 'awaiting-review').length,
    pending: reports.filter(
      (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'pending',
    ).length,
    tickets: reports.filter(
      (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'created',
    ).length,
  };
}

function plural(count, one, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

function linksFor(context) {
  const { login, slug } = context;
  const reportLink = slug ? `/o/${slug}` : '/login';
  return {
    login: { label: 'Log in', to: '/login' },
    signup: { label: 'Add your organization', to: '/signup' },
    reports: { label: 'Open all reports', to: '/admin/reports' },
    queue: { label: 'Open to review', to: '/admin/reports?view=awaiting' },
    pending: { label: 'Open pending Jira', to: '/admin/reports?view=pending' },
    tickets: { label: 'Open tickets in Jira', to: '/admin/reports?view=ticket' },
    teams: { label: 'Manage teams', to: '/admin/teams' },
    settings: { label: 'Open settings', to: '/admin/settings' },
    reportForm: { label: login ? 'Open report form' : 'Log in for your link', to: reportLink },
    status: { label: 'Check a status', to: slug ? `/o/${slug}/status` : '/login' },
  };
}

// The first exchange changes with the page: it looks like the assistant already
// read the workspace and is offering the next useful move.
function greetingFor(location, login, reports) {
  const { pathname, search } = location;
  const params = new URLSearchParams(search);
  const view = params.get('view') || 'all';
  const org = login?.organization?.name || 'Heimdall';
  const links = linksFor({ login, slug: login?.organization?.slug });
  const counts = reportCounts(reports);
  const detail = pathname.match(/^\/admin\/reports\/([^/]+)/);

  if (detail) {
    const reference = decodeURIComponent(detail[1]);
    return {
      user: `Open ${reference} for me. What should I check first?`,
      meta: `Reviewing ${reference}`,
      text: 'Read the suggested team and the reason Heimdall gave. If it looks right, approve it to create the ticket. If it sounds like an earlier report, link it as a duplicate instead; if it is not a real bug, reject it.',
      actions: [links.reports, links.teams],
    };
  }

  if (pathname === '/admin/reports' && counts) {
    const { total, waiting, pending, tickets } = counts;
    if (view === 'awaiting') {
      return {
        user: 'Show me what is waiting for review.',
        meta: `Reviewing ${org} queue`,
        text:
          waiting === 0
            ? 'Nothing is waiting for review right now. New reports will appear here as soon as someone submits one.'
            : `Done. ${plural(waiting, 'report is', 'reports are')} waiting for review. Open one to see the suggested team and the reason, then approve, link a duplicate or reject it.`,
        actions: [links.reports, links.teams],
      };
    }
    if (view === 'pending') {
      return {
        user: 'Which reports still need a Jira ticket?',
        meta: `Reviewing ${org} queue`,
        text:
          pending === 0
            ? 'Every approved report has its ticket. There is nothing waiting on Jira.'
            : `${plural(pending, 'approved report is', 'approved reports are')} waiting for Jira. Open one and use “Try Jira again” after checking the connection in Settings.`,
        actions: [links.settings, links.reports],
      };
    }
    if (view === 'ticket') {
      return {
        user: 'Show me the tickets that were created.',
        meta: `Reviewing ${org} tickets`,
        text:
          tickets === 0
            ? 'No tickets have been created yet. Approve a report and Heimdall will send it to Jira, or to the built-in practice Jira.'
            : `Done. ${plural(tickets, 'approved report has', 'approved reports have')} a ticket in Jira. Open any cover to see its ticket link or fake-Jira key.`,
        actions: [links.reports, links.settings],
      };
    }
    return {
      user: 'Our triage board is ready. Can you show me what needs attention?',
      meta: `${org} review board`,
      text:
        total === 0
          ? 'Done. Your review board is ready. Share your report link with users and testers; new reports will land here as covers you can open and triage.'
          : `Done. ${plural(total, 'report is', 'reports are')} on the board: ${waiting} waiting for review, ${pending} pending in Jira, and ${plural(tickets, 'ticket')} created. Want to open the review queue?`,
      actions: [waiting > 0 && links.queue, pending > 0 && links.pending, links.teams].filter(Boolean),
    };
  }

  if (pathname === '/admin/reports') {
    return {
      user: 'Our triage board is ready. Can you show me what needs attention?',
      meta: `${org} review board`,
      text: 'Done. Your reports are laid out as covers you can scan at a glance. Open one to read it, check the suggested team and decide what happens next.',
      actions: [links.queue, links.teams],
    };
  }

  if (pathname.startsWith('/admin/teams')) {
    return {
      user: 'My team descriptions are ready. Can you check how routing works?',
      meta: `Reviewing ${org} teams`,
      text: 'Each team needs a plain description of what it fixes, one kind of problem per sentence. Heimdall compares every new report with those sentences, then checks shared words if the meaning is unclear.',
      actions: [links.reports, links.settings],
    };
  }

  if (pathname.startsWith('/admin/settings')) {
    return {
      user: 'I need to share my report link and connect Jira. Can you help?',
      meta: `Setting up ${org}`,
      text: 'Copy your report link and give it to users and testers. For real tickets, add your Jira address, email, API token and space key below and press “Test and save”. Until then, Heimdall uses a safe fake Jira.',
      actions: [links.reports, links.teams],
    };
  }

  if (pathname.startsWith('/o/') && pathname.endsWith('/status')) {
    return {
      user: 'I want to check on a report. Where do I start?',
      meta: 'Helping with status',
      text: 'Type the reference you received after sending the report, such as REP-101, then press “Check status”. You will see whether it is Received, Open, In Progress, Resolved or Closed.',
      actions: [slugLink(location, '')].filter(Boolean),
    };
  }

  if (pathname.startsWith('/o/')) {
    return {
      user: 'I want to report a bug. Can you help me describe it?',
      meta: 'Helping with a report',
      text: 'Start with one clear title and what you saw happen. Add the page or device. If you test the product, extra fields for steps, expected result and severity appear automatically.',
      actions: [slugLink(location, '/status')].filter(Boolean),
    };
  }

  if (pathname === '/login') {
    return {
      user: 'I am signing in to triage reports.',
      meta: 'Welcome back',
      text: 'Enter the email and password you used when adding your organization. After you log in, your reports, teams and Jira settings are all in the left rail.',
      actions: [links.signup],
    };
  }

  if (pathname === '/signup') {
    return {
      user: 'I want to set up Heimdall for my organization.',
      meta: 'Getting started',
      text: 'Add your organization name, email and a password of at least eight characters. We will create three starting teams and a practice Jira, then take you to your report link.',
      actions: [links.login],
    };
  }

  // Public overview
  return {
    user: 'Heimdall can route bug reports to the right team. Can you show me how it works?',
    meta: 'Heimdall overview',
    text: 'Done. Share one link with your users, Heimdall reads each report, suggests the right team and explains why, and you approve the Jira ticket. Want to try it with the built-in practice Jira?',
    actions: [links.signup],
  };
}

function slugLink(location, suffix = '') {
  const slug = location.pathname.match(/^\/o\/([^/]+)/)?.[1];
  if (!slug) return null;
  const isStatus = location.pathname.endsWith('/status');
  if (!suffix && isStatus) return { label: 'Report another bug', to: `/o/${slug}` };
  if (suffix === '/status') return { label: 'Check a status', to: `/o/${slug}/status` };
  return null;
}

// A small local guide. It never pretends to be a cloud model: it reads counts and
// routes from the workspace and answers with useful next steps.
function answerFor(text, context) {
  const q = text.toLowerCase();
  const { login, reports } = context;
  const links = linksFor(context);
  const counts = reportCounts(reports);
  const known = counts
    ? `Right now there are ${plural(counts.total, 'report')}: ${counts.waiting} waiting for review, ${counts.pending} pending in Jira and ${plural(counts.tickets, 'ticket')} created.`
    : '';

  if (/^(hi|hello|hey|yo)\b/.test(q)) {
    return {
      text: `Hello. I can help you move around Heimdall, read the review queue, or explain how a report gets routed. ${known}`.trim(),
      actions: [links.reports, links.teams, links.settings],
    };
  }

  if (/(sign out|log out|logout|log me out)/.test(q)) {
    return {
      text: 'Open the account menu by clicking the portrait at the bottom of the left rail, then choose “Sign out”. That clears the login for this browser tab.',
      actions: [],
    };
  }

  if (/(sign in|log in|login|account)/.test(q)) {
    return {
      text: login
        ? `You are already signed in to ${login.organization?.name}. Use the portrait at the bottom of the left rail to reach settings or sign out.`
        : 'Open the Log in page and enter your admin email and password. If this is a new workspace, add your organization first.',
      actions: login ? [links.settings, links.reports] : [links.login, links.signup],
    };
  }

  if (/(sign up|signup|new organization|add.*organization|get started|register)/.test(q)) {
    return {
      text: 'You can add an organization in about a minute. You will get three starting teams, a report link to share and a fake Jira for practice.',
      actions: [links.signup, links.login],
    };
  }

  if (/(status|progress|where is my|check.*report|reference)/.test(q) && !/(review|queue|triage)/.test(q)) {
    return {
      text: context.slug
        ? 'Open the status page for your organization and enter the reference from your report, such as REP-101. You will see the latest progress without any Jira details.'
        : 'Log in first so I can point you to your organization’s status page and report link.',
      actions: [links.status],
    };
  }

  if (/(review|queue|triage|waiting|to review)/.test(q)) {
    return {
      text: counts
        ? counts.waiting === 0
          ? 'Nothing is waiting for review. Every new report will show up in the queue automatically.'
          : `${plural(counts.waiting, 'report is', 'reports are')} waiting for review. ${known}`
        : 'Open the review queue to see every report that is still waiting for a decision. You can approve it, link a duplicate or reject it.',
      actions: [links.queue, links.reports],
    };
  }

  if (/(pending|retry|not in jira|failed|error)/.test(q)) {
    return {
      text: counts
        ? counts.pending === 0
          ? 'Nothing is stuck waiting for Jira. Approved reports have their tickets.'
          : `${plural(counts.pending, 'approved report is', 'approved reports are')} waiting for Jira. Open one to retry, and check your Jira details in Settings if it keeps failing.`
        : 'Reports that were approved but could not reach Jira stay in “Pending Jira” so you can retry them.',
      actions: [links.pending, links.settings],
    };
  }

  if (/(in jira|ticket|approved|created)/.test(q)) {
    return {
      text: counts
        ? counts.tickets === 0
          ? 'No tickets have been created yet. Approve a report and Heimdall creates one in your Jira, or in the fake practice Jira.'
          : `${plural(counts.tickets, 'ticket has', 'tickets have')} been created from approved reports. Open the In Jira view to see them as covers.`
        : 'Approved reports are sent to Jira. You can see them in the In Jira view of the report board.',
      actions: [links.tickets, links.settings],
    };
  }

  if (/(jira|connect|setting|token|space key|integration)/.test(q)) {
    return {
      text: 'Open Settings to enter your Jira address, email, API token and space key. Heimdall tests the connection before saving, and keeps the token encrypted. Until Jira is connected, a fake Jira is used.',
      actions: [links.settings, links.reports],
    };
  }

  if (/(team|routing|match|route|suggest|choose|why)/.test(q)) {
    return {
      text: 'Routing compares a bug’s meaning with each sentence of your team descriptions, then falls back to shared words. You always see the reason and can pick a different team before approving.',
      actions: [links.teams, links.reports],
    };
  }

  if (/(report a bug|new bug|new report|submit|form|share.*link|report link|link)/.test(q)) {
    return {
      text: context.slug
        ? `Your public report link is /o/${context.slug}. Share it with users and testers; they do not need an account. The same link is on the Settings page.`
        : 'Log in to get your organization’s report link, or add an organization if you are setting up Heimdall for the first time.',
      actions: context.slug ? [links.reportForm, links.status, links.settings] : [links.login, links.signup],
    };
  }

  if (/(all reports|show reports|board|summary|summarize|overview|attention)/.test(q)) {
    return {
      text: known
        ? `${known} Open the board to scan every report as a cover, or jump straight to the queue.`
        : 'Open the report board to see all reports as covers. Filter by To review, Pending Jira or In Jira from the tabs above.',
      actions: [links.reports, links.queue, links.pending],
    };
  }

  if (/(accuracy|how.*work|how it works|guide|help|what can you do)/.test(q)) {
    return {
      text: 'Heimdall reads a bug report, suggests a team by meaning and then shared words, explains why, and waits for your approval before making a Jira ticket. On 30 new sample bugs it picked the right team 24 times.',
      actions: [links.reports, links.teams],
    };
  }

  if (/(thank|thanks|great|nice|perfect)/.test(q)) {
    return { text: 'You are welcome. I am here whenever you want to jump to a report, team or setting.', actions: [] };
  }

  return {
    text: 'I can help you read the review queue, explain how a report is routed, find your report link, or open teams and Jira settings. Try one of these:',
    actions: [links.reports, links.queue, links.teams, links.settings],
  };
}

function ActionLinks({ actions, onNavigate }) {
  if (!actions?.length) return null;
  return (
    <div className="mt-3.5 flex flex-wrap gap-2">
      {actions.map((action) => (
        <Link
          key={action.to + action.label}
          to={action.to}
          onClick={onNavigate}
          className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-ink
            transition-colors hover:border-ink hover:bg-paper focus-visible:outline-2 focus-visible:outline-accent"
        >
          {action.label}
        </Link>
      ))}
    </div>
  );
}

function AssistantMessage({ message, onNavigate }) {
  return (
    <div className="text-[14.5px] leading-[1.55] text-ink/90">
      {message.meta && (
        <p className="mb-2.5 flex items-center gap-1.5 text-[13px] text-muted">
          <span>Created</span>
          <Logo className="size-[15px]" />
          <span className="font-medium text-ink/80">{message.meta}</span>
        </p>
      )}
      {message.meta === false && (
        <p className="mb-2.5 flex items-center gap-1.5 text-[13px] text-muted">
          <Logo className="size-[15px]" />
          <span className="font-medium text-ink/80">Heimdall guide</span>
        </p>
      )}
      <p className="text-pretty whitespace-pre-line">{message.text}</p>
      <ActionLinks actions={message.actions} onNavigate={onNavigate} />
    </div>
  );
}

export default function AssistantPanel({ open, onClose, isDesktop }) {
  const location = useLocation();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [reports, setReports] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const fileRef = useRef(null);
  const timerRef = useRef(null);
  const userSentRef = useRef(false);
  const login = getLogin();
  const context = { login, slug: login?.organization?.slug, reports };

  // Start a fresh, page-aware conversation whenever the route changes.
  useEffect(() => {
    let alive = true;
    userSentRef.current = false;
    setPending(false);
    setInput('');
    clearTimeout(timerRef.current);

    const base = greetingFor(location, login, reports);
    setMessages([{ id: 'greeting-user', role: 'user', text: base.user }, { id: 'greeting-reply', ...base }]);

    if (location.pathname.startsWith('/admin') && login) {
      listReports()
        .then((fresh) => {
          if (!alive) return;
          setReports(fresh);
          if (!userSentRef.current) {
            const next = greetingFor(location, login, fresh);
            setMessages([
              { id: 'greeting-user', role: 'user', text: next.user },
              { id: 'greeting-reply', ...next },
            ]);
          }
        })
        .catch(() => {});
    }

    return () => {
      alive = false;
    };
    // Only the address decides when the conversation resets.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [messages, pending]);

  useEffect(() => {
    const node = inputRef.current;
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.min(node.scrollHeight, 128)}px`;
  }, [input]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function send(text) {
    const clean = text.trim();
    if (!clean || pending) return;
    userSentRef.current = true;
    setInput('');
    setPending(true);
    setMessages((list) => [...list, { id: `u-${Date.now()}`, role: 'user', text: clean }]);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const reply = answerFor(clean, { ...context, reports });
      setMessages((list) => [...list, { id: `a-${Date.now()}`, role: 'assistant', meta: false, ...reply }]);
      setPending(false);
    }, 520);
  }

  function handleSubmit(event) {
    event.preventDefault();
    send(input);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send(input);
    }
  }

  function handleAttach(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setInput((current) => `${current}${current ? ' ' : ''}[Attached: ${file.name}]`);
    event.target.value = '';
    inputRef.current?.focus();
  }

  function handleNavigate() {
    if (!isDesktop) onClose?.();
  }

  if (!open) return null;

  return (
    <>
      {!isDesktop && (
        <button
          type="button"
          aria-label="Close assistant"
          onClick={onClose}
          className="fixed inset-0 z-40 cursor-default bg-ink/25 backdrop-blur-[2px]"
        />
      )}
      <aside
        aria-label="Heimdall assistant"
        className={`flex h-full min-h-0 flex-col border-l border-line bg-[#fcfbf9]
          ${isDesktop ? 'relative z-20 shrink-0' : 'fixed inset-y-0 right-0 z-50 shadow-[-20px_0_50px_-25px_rgba(30,22,15,0.35)]'}
          ${isDesktop ? 'w-[clamp(24rem,29.5vw,30rem)]' : 'w-[min(92vw,26rem)]'}`}
      >
        <div className="flex h-[60px] shrink-0 items-center justify-between px-4 sm:px-5">
          <span className="text-[13.5px] font-semibold text-ink/80 xl:hidden">Heimdall assistant</span>
          <div className="ml-auto flex items-center gap-2">
            {!isDesktop && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close assistant"
                className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-card hover:text-ink"
              >
                <Icon name="x" className="size-4" />
              </button>
            )}
            <span title="Your Heimdall assistant" className="inline-flex">
              <PersonMark className="size-[28px] shadow-[0_2px_8px_rgba(20,15,10,0.2)]" />
            </span>
          </div>
        </div>

        <div
          ref={scrollRef}
          aria-live="polite"
          className="soft-scroll min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pt-3 pb-5 sm:px-5"
        >
          {messages.map((message, index) =>
            message.role === 'user' ? (
              <div key={message.id} className="flex justify-end">
                <p
                  className={`max-w-[88%] rounded-[18px] bg-[#f0ede8] px-4 py-3 text-[14.5px] leading-[1.55]
                    whitespace-pre-line text-[#514b44] ${index === 0 ? 'rounded-tr-[18px]' : ''}`}
                >
                  {message.text}
                </p>
              </div>
            ) : (
              <AssistantMessage key={message.id} message={message} onNavigate={handleNavigate} />
            ),
          )}

          {pending && (
            <div className="flex items-center gap-1.5 px-1 text-muted" aria-label="Assistant is replying">
              <span className="typing-dot size-1.5 rounded-full bg-muted" />
              <span className="typing-dot size-1.5 rounded-full bg-muted" />
              <span className="typing-dot size-1.5 rounded-full bg-muted" />
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="shrink-0 p-3.5 pt-0 sm:p-4 sm:pt-0">
          <div
            className="rounded-[22px] border border-line bg-white px-4 pt-4 pb-3 shadow-[0_16px_45px_-28px_rgba(35,27,18,0.35)]
              transition-shadow focus-within:border-line-strong focus-within:shadow-[0_18px_48px_-26px_rgba(35,27,18,0.42)]"
          >
            <label htmlFor="assistant-message" className="sr-only">
              Type a message
            </label>
            <textarea
              id="assistant-message"
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="max-h-32 min-h-[24px] w-full resize-none bg-transparent text-[15px] leading-[1.45] font-medium
                text-ink outline-none placeholder:font-medium placeholder:text-[#8f8880]"
            />
            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-1">
                <input
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  onChange={handleAttach}
                  aria-label="Choose a file name to mention"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  aria-label="Mention a file"
                  title="Mention a file"
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-[#777068]
                    transition-colors hover:bg-card hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <Icon name="paperclip" className="size-[18px]" />
                </button>
                <span
                  className="flex min-w-0 items-center gap-1 pl-1 text-[13.5px] font-semibold text-[#534d46]"
                  title="Answers come from your workspace data and a small built-in guide."
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[17px] shrink-0 text-coral">
                    <path
                      d="M12 2.8v18.4M3.2 7.4l17.6 9.2M20.8 7.4 3.2 16.6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="truncate">Heimdall AI</span>
                  <Icon name="chevron-down" className="size-3.5 shrink-0 text-[#8f8880]" />
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled
                  aria-label="Voice input is not available"
                  title="Voice input is not available"
                  className="grid size-8 cursor-not-allowed place-items-center rounded-full text-[#9a938b]"
                >
                  <Icon name="mic" className="size-[17px]" />
                </button>
                <button
                  type="submit"
                  disabled={!input.trim() || pending}
                  aria-label="Send message"
                  title="Send message"
                  className={`grid size-8 place-items-center rounded-full transition-colors focus-visible:outline-2
                    focus-visible:outline-offset-2 focus-visible:outline-accent
                    ${
                      input.trim() && !pending
                        ? 'cursor-pointer bg-ink text-white hover:bg-accent'
                        : 'cursor-not-allowed bg-[#d9d4cd] text-white'
                    }`}
                >
                  <Icon name="arrow-up" className="size-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          </div>
        </form>
      </aside>
    </>
  );
}
