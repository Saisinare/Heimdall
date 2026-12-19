import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getLogin, getReport, getSettings, listReports, listTeams } from '../api/admin.js';
import { getReportStatus } from '../api/reports.js';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { PersonMark } from './Avatar.jsx';

function reportCounts(reports) {
  if (!Array.isArray(reports)) return null;
  const count = (test) => reports.filter(test).length;
  return {
    total: reports.length,
    waiting: count((report) => report.reviewStatus === 'awaiting-review'),
    approved: count((report) => report.reviewStatus === 'approved'),
    pending: count(
      (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'pending',
    ),
    tickets: count(
      (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'created',
    ),
    duplicates: count((report) => report.reviewStatus === 'duplicate'),
    rejected: count((report) => report.reviewStatus === 'rejected'),
  };
}

function reportLines(reports, limit = 4) {
  const lines = reports
    .slice(0, limit)
    .map((report) => `- ${report.reference}: ${report.title} (${report.team})`);
  if (reports.length > limit) lines.push(`...and ${plural(reports.length - limit, 'more report')}`);
  return lines.join('\n');
}

function reviewLabel(status) {
  if (status === 'awaiting-review') return 'waiting for review';
  if (status === 'duplicate') return 'marked as duplicate';
  return status;
}

// What the reporter reads on the status page. "reply" is null if it could not be loaded.
function reporterSees(reply) {
  if (!reply) return 'could not be checked just now';
  return reply.upToDate ? reply.status : `${reply.status} (last known)`;
}

function plural(count, one, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

function linksFor(context) {
  const { slug } = context;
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
    reportForm: { label: slug ? 'Open report form' : 'Log in for your link', to: reportLink },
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

// Every assistant prompt is picked from this list. Answers that depend on the
// workspace are fetched fresh from the backend when the question is chosen.
function questionsFor(location, context) {
  const { login, slug } = context;
  const links = linksFor(context);
  const org = login?.organization?.name || 'your workspace';
  const detail = location.pathname.match(/^\/admin\/reports\/([^/]+)/);

  if (login) {
    const questions = [];

    if (detail) {
      const reference = decodeURIComponent(detail[1]);
      questions.push({
        id: 'report',
        group: 'This report',
        label: `Summarize ${reference} for me`,
        chip: `Summarize ${reference}`,
        hint: 'Suggestion, reason and status',
        run: async () => {
          // Ask the public status page too. The status saved on a report is not what
          // the reporter sees when the report was rejected or is a duplicate.
          const [report, reply] = await Promise.all([
            getReport(reference),
            getReportStatus(slug, reference).catch(() => null),
          ]);
          const lines = [
            `${report.reference}: ${report.title}`,
            `Suggested team: ${report.team}`,
            `Why: ${report.matchReason || 'No reason was recorded.'}`,
            `Review: ${reviewLabel(report.reviewStatus)}`,
            `Jira: ${report.jiraStatus === 'created' ? report.jiraKey || 'ticket created' : 'not created yet'}`,
            `Reporter sees: ${reporterSees(reply)}`,
          ];
          if (report.duplicateOf) lines.push(`Duplicate of: ${report.duplicateOf}`);
          if (report.similarReports?.length) {
            lines.push(
              `Similar earlier reports: ${report.similarReports
                .slice(0, 3)
                .map((item) => `${item.reference} (${Math.round(item.similarity * 100)}%)`)
                .join(', ')}`,
            );
          }
          return {
            meta: `${org} live report`,
            text: lines.join('\n'),
            actions: [links.reports, links.teams],
          };
        },
      });
    }

    questions.push(
      {
        id: 'summary',
        group: 'Reports',
        label: 'Give me a summary of all reports',
        chip: 'Give me a summary',
        hint: 'Counts by status, straight from the backend',
        run: async () => {
          const counts = reportCounts(await listReports());
          const text =
            counts.total === 0
              ? `${org} has no reports yet. Share your report link so users and testers can send the first one.`
              : `${org} has ${plural(counts.total, 'report')} in total: ${counts.waiting} waiting for review, ${counts.approved} approved (${counts.pending} pending in Jira and ${counts.tickets} with a created ticket), ${counts.duplicates} marked as duplicate and ${counts.rejected} rejected.`;
          return {
            meta: `${org} live summary`,
            text,
            actions: [links.reports, links.queue, links.pending].filter(Boolean),
          };
        },
      },
      {
        id: 'count',
        group: 'Reports',
        label: 'How many reports are there?',
        chip: 'How many reports?',
        hint: 'Total count, fetched live',
        run: async () => {
          const counts = reportCounts(await listReports());
          return {
            meta: `${org} live summary`,
            text: `There ${counts.total === 1 ? 'is' : 'are'} ${plural(counts.total, 'report')} in ${org}: ${counts.waiting} waiting for review, ${counts.pending} pending in Jira and ${counts.tickets} with a created ticket.`,
            actions: [links.reports, links.queue],
          };
        },
      },
      {
        id: 'waiting',
        group: 'Reports',
        label: 'Which reports are waiting for review?',
        chip: 'Waiting for review',
        hint: 'Shows the review queue',
        run: async () => {
          const waiting = (await listReports()).filter(
            (report) => report.reviewStatus === 'awaiting-review',
          );
          return {
            meta: `${org} live review queue`,
            text: waiting.length
              ? `${plural(waiting.length, 'report is', 'reports are')} waiting for review:\n${reportLines(waiting)}`
              : 'Nothing is waiting for review right now. New reports will show up here automatically.',
            actions: [links.queue, links.reports],
          };
        },
      },
      {
        id: 'pending',
        group: 'Reports',
        label: 'Which reports are pending in Jira?',
        chip: 'Pending in Jira',
        hint: 'Approved reports still without a ticket',
        run: async () => {
          const pending = (await listReports()).filter(
            (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'pending',
          );
          const failing = pending.filter((report) => report.lastError);
          const text = pending.length
            ? `${plural(pending.length, 'approved report is', 'approved reports are')} waiting for a Jira ticket:\n${reportLines(pending)}${failing.length ? `\n\n${plural(failing.length, 'report has', 'reports have')} a recorded error. Check the Jira connection in Settings before retrying.` : ''}`
            : 'Nothing is pending in Jira. Every approved report already has its ticket.';
          return { meta: `${org} live Jira queue`, text, actions: [links.pending, links.settings] };
        },
      },
      {
        id: 'tickets',
        group: 'Reports',
        label: 'How many Jira tickets have been created?',
        chip: 'Jira tickets',
        hint: 'Lists the created ticket keys',
        run: async () => {
          const created = (await listReports()).filter(
            (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'created',
          );
          const keys = created.map((report) => report.jiraKey || report.reference);
          return {
            meta: `${org} live Jira data`,
            text: created.length
              ? `${plural(created.length, 'ticket has', 'tickets have')} been created: ${keys.join(', ')}.`
              : 'No Jira tickets have been created yet. Approve a report and Heimdall will create one.',
            actions: [links.tickets, links.reports],
          };
        },
      },
      {
        id: 'recent',
        group: 'Reports',
        label: 'Show the most recent reports',
        chip: 'Recent reports',
        hint: 'Last five reports with their team',
        run: async () => {
          const all = await listReports();
          return {
            meta: `${org} live reports`,
            text: all.length
              ? `The ${plural(Math.min(all.length, 5), 'most recent report')}:\n${reportLines(all, 5)}`
              : 'There are no reports yet.',
            actions: [links.reports],
          };
        },
      },
      {
        id: 'teams',
        group: 'Workspace',
        label: 'How many teams do I have?',
        chip: 'My teams',
        hint: 'Team names from routing settings',
        run: async () => {
          const teams = await listTeams();
          return {
            meta: `${org} live teams`,
            text: teams.length
              ? `${org} has ${plural(teams.length, 'team')}: ${teams.map((team) => team.name).join(', ')}.`
              : 'There are no teams yet. Add a team with a short description so Heimdall can route reports.',
            actions: [links.teams],
          };
        },
      },
      {
        id: 'jira',
        group: 'Workspace',
        label: 'Is Jira connected?',
        chip: 'Jira connected?',
        hint: 'Checks the saved Jira settings',
        run: async () => {
          const settings = await getSettings();
          const { jira } = settings;
          const connected = Boolean(jira.hasToken && jira.baseUrl);
          return {
            meta: `${org} live settings`,
            text: connected
              ? `Yes. ${settings.name} is connected to ${jira.baseUrl} (project ${jira.projectKey}) as ${jira.email}.`
              : `${settings.name} is using the built-in practice Jira. Add your Jira address, email, API token and space key in Settings to create real tickets.`,
            actions: [links.settings],
          };
        },
      },
      {
        id: 'link',
        group: 'Workspace',
        label: 'What is my report link?',
        chip: 'Report link',
        hint: 'Share this link with users and testers',
        run: async () => {
          const settings = await getSettings();
          const linkSlug = settings.slug || slug;
          return {
            meta: `${org} live settings`,
            text: `Your report link is /o/${linkSlug}. Share it with users and testers; they do not need an account to send a bug report.`,
            actions: [links.reportForm, links.status, links.settings],
          };
        },
      },
    );

    return questions;
  }

  // Visitors who are not logged in get guide questions about Heimdall itself.
  return [
    {
      id: 'how',
      group: 'Guide',
      label: 'How does Heimdall work?',
      chip: 'How it works',
      hint: 'From report link to Jira ticket',
      run: async () => ({
        text: 'Share one report link with users and testers. Heimdall reads every bug report, suggests the right team and explains why. You review the suggestion, then approve it to create a Jira ticket in your workspace.',
        actions: [links.signup, links.login],
      }),
    },
    {
      id: 'accuracy',
      group: 'Guide',
      label: 'How accurate is report routing?',
      chip: 'Routing accuracy',
      hint: 'How teams are matched',
      run: async () => ({
        text: 'Heimdall compares each bug report with your team descriptions by meaning, then falls back to shared words. On 30 new sample bugs it picked the right team 24 times. You always see the reason and can choose another team before approving.',
        actions: [links.signup],
      }),
    },
    {
      id: 'report',
      group: 'Guide',
      label: 'How do I report a bug?',
      chip: 'Report a bug',
      hint: 'What to write on the form',
      run: async () => ({
        text: slug
          ? `Open /o/${slug} and fill in the bug report form. Start with a clear title and what happened. If you are testing the product, extra fields for steps, expected result and severity appear automatically.`
          : 'Open your organization’s report link, or log in to find your own link. You do not need an account to submit a report.',
        actions: slug ? [links.reportForm, links.status] : [links.login, links.signup],
      }),
    },
    {
      id: 'status',
      group: 'Guide',
      label: 'How do I check a report status?',
      chip: 'Check status',
      hint: 'Use the reference you received',
      run: async () => ({
        text: slug
          ? `Open the status page at /o/${slug}/status and enter the reference you received, such as REP-101. You will see whether it is Received, Open, In Progress, Resolved or Closed.`
          : 'Log in to your organization, or open the status page from your report link, then enter the reference you received such as REP-101.',
        actions: [links.status],
      }),
    },
    {
      id: 'signup',
      group: 'Guide',
      label: 'How do I add my organization?',
      chip: 'Add organization',
      hint: 'Setup takes about a minute',
      run: async () => ({
        text: 'Add your organization name, email and a password of at least eight characters. Heimdall creates three starting teams and a practice Jira, then gives you a report link to share.',
        actions: [links.signup, links.login],
      }),
    },
    {
      id: 'teams',
      group: 'Guide',
      label: 'How should I write team descriptions?',
      chip: 'Team description tips',
      hint: 'Tips for better routing',
      run: async () => ({
        text: 'Describe what each team fixes in plain sentences, one kind of problem per sentence. Heimdall compares every new report with those sentences, so clear examples give better suggestions.',
        actions: [links.signup],
      }),
    },
  ];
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
  const [pending, setPending] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reports, setReports] = useState(null);
  const scrollRef = useRef(null);
  const composerRef = useRef(null);
  const conversationRef = useRef(0);
  const userSentRef = useRef(false);
  const login = getLogin();
  // Admins get links to their own organization. Visitors get the one in the address.
  const slugInAddress = location.pathname.match(/^\/o\/([^/]+)/)?.[1];
  const context = { login, slug: login?.organization?.slug ?? slugInAddress };
  const questions = questionsFor(location, context);
  const suggested = questions.slice(0, 3);
  const groups = [];
  for (const question of questions) {
    const group = groups.find((item) => item.name === question.group);
    if (group) group.items.push(question);
    else groups.push({ name: question.group, items: [question] });
  }

  // Start a fresh, page-aware conversation whenever the route changes.
  useEffect(() => {
    let alive = true;
    conversationRef.current += 1;
    userSentRef.current = false;
    setPending(false);
    setMenuOpen(false);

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
    if (!menuOpen) return;
    function handlePointerDown(event) {
      if (!composerRef.current?.contains(event.target)) setMenuOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setMenuOpen(false);
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  async function ask(question) {
    if (pending) return;
    const runId = conversationRef.current;
    setMenuOpen(false);
    userSentRef.current = true;
    setPending(true);
    setMessages((list) => [...list, { id: `u-${Date.now()}`, role: 'user', text: question.label }]);
    let reply;
    try {
      const [result] = await Promise.all([
        question.run(),
        new Promise((resolve) => setTimeout(resolve, 420)),
      ]);
      reply = { id: `a-${Date.now()}`, role: 'assistant', meta: false, ...result };
    } catch (error) {
      reply = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        meta: false,
        text: `I could not load that from the workspace. ${error?.message || 'Try again in a moment.'}`,
        actions: [],
      };
    }
    if (conversationRef.current !== runId) return;
    setMessages((list) => [...list, reply]);
    setPending(false);
  }

  function toggleMenu() {
    if (pending) return;
    setMenuOpen((openMenu) => !openMenu);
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

        <div ref={composerRef} className="relative shrink-0 px-3.5 pb-3.5 sm:px-4 sm:pb-4">
          {menuOpen && (
            <div
              id="assistant-question-menu"
              role="dialog"
              aria-label="Choose a question"
              className="soft-scroll absolute inset-x-3.5 bottom-full z-30 mb-2 max-h-[min(58vh,22rem)] overflow-y-auto
                rounded-[20px] border border-line bg-white p-2 shadow-[0_24px_60px_-24px_rgba(35,27,18,0.45)] sm:inset-x-4"
            >
              <div className="flex items-center justify-between px-2 pb-1 pt-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Choose a question
                </p>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close questions"
                  className="grid size-6 cursor-pointer place-items-center rounded-full text-muted hover:bg-card hover:text-ink"
                >
                  <Icon name="x" className="size-3.5" />
                </button>
              </div>

              {groups.map((group) => (
                <div key={group.name} className="pb-1 last:pb-0">
                  <p className="px-2 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#9a938b]">
                    {group.name}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map((question) => (
                      <button
                        key={question.id}
                        type="button"
                        onClick={() => ask(question)}
                        disabled={pending}
                        className="flex w-full cursor-pointer items-start gap-2.5 rounded-[12px] px-2.5 py-2 text-left
                          transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-accent
                          disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-paper text-[#6a6259]">
                          <Icon name={question.icon || 'chats'} className="size-3.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13.5px] leading-snug font-semibold text-ink">
                            {question.label}
                          </span>
                          {question.hint && (
                            <span className="mt-0.5 block text-[12px] leading-snug text-muted">
                              {question.hint}
                            </span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!menuOpen && !pending && (
            <div className="no-scrollbar mb-2.5 flex gap-2 overflow-x-auto pb-0.5">
              {suggested.map((question) => (
                <button
                  key={question.id}
                  type="button"
                  onClick={() => ask(question)}
                  className="shrink-0 cursor-pointer rounded-full border border-line bg-white px-3 py-1.5
                    text-[12px] font-semibold text-ink/80 shadow-[0_8px_20px_-16px_rgba(35,27,18,0.45)]
                    transition-colors hover:border-ink hover:bg-paper focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {question.chip || question.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={(event) => event.preventDefault()}>
            <div
              className={`rounded-[22px] border bg-white px-4 pt-4 pb-3 transition-shadow
                ${
                  menuOpen
                    ? 'border-line-strong shadow-[0_18px_48px_-26px_rgba(35,27,18,0.42)]'
                    : 'border-line shadow-[0_16px_45px_-28px_rgba(35,27,18,0.35)]'
                }`}
            >
              <button
                type="button"
                onClick={toggleMenu}
                disabled={pending}
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                aria-controls="assistant-question-menu"
                className="flex min-h-[24px] w-full cursor-pointer items-center justify-between gap-3 text-left
                  disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="text-[15px] leading-[1.45] font-medium text-[#8f8880]">
                  {menuOpen ? 'Choose a question...' : 'Select a question...'}
                </span>
                <Icon
                  name="chevron-down"
                  className={`size-4 shrink-0 text-[#8f8880] transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <div className="mt-4 flex items-center justify-between gap-2">
                <span
                  className="flex min-w-0 items-center gap-1 pl-1 text-[13.5px] font-semibold text-[#534d46]"
                  title="Pick a predefined question and Heimdall will fetch the answer from your workspace."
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
                  <span className="ml-1 shrink-0 rounded-full bg-paper px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Guided
                  </span>
                </span>

                <button
                  type="button"
                  onClick={toggleMenu}
                  disabled={pending}
                  aria-label={menuOpen ? 'Close questions' : 'Choose a question'}
                  title={menuOpen ? 'Close questions' : 'Choose a question'}
                  className={`grid size-8 shrink-0 place-items-center rounded-full transition-colors
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                    ${
                      pending
                        ? 'cursor-not-allowed bg-[#d9d4cd] text-white'
                        : 'cursor-pointer bg-ink text-white hover:bg-accent'
                    }`}
                >
                  <Icon name={menuOpen ? 'x' : 'arrow-up'} className="size-4" strokeWidth={2} />
                </button>
              </div>
            </div>
          </form>
        </div>
      </aside>
    </>
  );
}
