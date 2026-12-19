import { useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { listReports } from '../api/admin.js';
import Button from '../components/Button.jsx';
import CollectionHeader from '../components/CollectionHeader.jsx';
import {
  CARD_BACKGROUNDS,
  CardGridSkeleton,
  ReportCard,
} from '../components/DeliverableCard.jsx';
import Icon from '../components/Icon.jsx';
import Message from '../components/Message.jsx';
import ReviewBadge from '../components/ReviewBadge.jsx';
import { useLoad } from '../useLoad.js';

const VIEWS = {
  all: {
    title: 'Reports',
    emptyTitle: 'No reports yet',
    emptyText: 'Share your report link with users and testers. New reports will land here as covers you can open and triage.',
    emptyIcon: 'megaphone',
    test: () => true,
  },
  awaiting: {
    title: 'To review',
    emptyTitle: 'Nothing waiting for review',
    emptyText: 'New reports will appear here as soon as someone sends one through your report link.',
    emptyIcon: 'check',
    test: (report) => report.reviewStatus === 'awaiting-review',
  },
  pending: {
    title: 'Pending Jira',
    emptyTitle: 'Every approved report has its ticket',
    emptyText: 'If Jira cannot be reached during approval, the report waits here so you can retry it.',
    emptyIcon: 'mail',
    test: (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'pending',
  },
  ticket: {
    title: 'In Jira',
    emptyTitle: 'No tickets created yet',
    emptyText: 'Approve a report and Heimdall creates the ticket in your Jira, or in the built-in practice Jira.',
    emptyIcon: 'thumb',
    test: (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'created',
  },
};

function ReportListRow({ report, index }) {
  const date = new Date(report.createdAt);
  const dateText = Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <li>
      <Link
        to={`/admin/reports/${encodeURIComponent(report.reference)}`}
        className="group flex items-center gap-3.5 rounded-[14px] bg-card px-3 py-3 transition-all
          hover:bg-white hover:shadow-[0_14px_30px_-24px_rgba(32,25,18,0.45)]
          focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span
          className="grid h-[50px] w-[46px] shrink-0 place-items-center rounded-[10px] px-1 text-center font-serif text-[20px] leading-none text-white"
          style={{ backgroundColor: CARD_BACKGROUNDS[index % 6] }}
        >
          {(report.reference || '').split('-').pop() || String(index + 1).padStart(2, '0')}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-[12px] font-medium text-muted">
            <span className="font-semibold text-ink/70">{report.reference}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{report.team}</span>
          </span>
          <span className="mt-0.5 block truncate text-[14.5px] font-semibold tracking-[-0.01em] text-ink">
            {report.title}
          </span>
        </span>
        <span className="hidden shrink-0 md:block">
          <ReviewBadge report={report} />
        </span>
        <span className="hidden w-[92px] shrink-0 text-right text-[12px] font-medium text-muted lg:block">
          {dateText}
        </span>
        <Icon
          name="chevron-right"
          className="size-4 shrink-0 text-faded transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </li>
  );
}

export default function AdminReportsPage() {
  const { data: reports, error, loading, reload } = useLoad(listReports);
  const { assistantDocked } = useOutletContext() ?? {};
  const gridClass = assistantDocked
    ? 'grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3'
    : 'grid gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
  const [searchParams] = useSearchParams();
  const requestedView = searchParams.get('view');
  const viewKey = VIEWS[requestedView] ? requestedView : 'all';
  const view = VIEWS[viewKey];
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  const query = search.trim().toLowerCase();
  const filtered = (reports ?? []).filter(view.test).filter((report) =>
    !query
      ? true
      : [report.reference, report.title, report.team, report.description, report.reporterType]
          .filter(Boolean)
          .some((text) => String(text).toLowerCase().includes(query)),
  );

  const toolbar = (
    <CollectionHeader
      title={view.title}
      searchOpen={searchOpen}
      onToggleSearch={() => {
        setSearchOpen((open) => !open);
        if (searchOpen) setSearch('');
      }}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search reports…"
      viewMode={viewMode}
      onViewChange={setViewMode}
    />
  );

  if (loading) {
    return (
      <div className="px-4 pt-5 pb-8 sm:px-6 lg:px-7">
        <div className="w-full">
          {toolbar}
          <div className="mt-5">
            <CardGridSkeleton gridClassName={gridClass} />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 pt-5 pb-8 sm:px-6 lg:px-7">
        <div className="w-full">
          {toolbar}
          <div className="mt-5 space-y-4">
            <Message>{error.message}</Message>
            <Button onClick={reload}>Try again</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5 pb-8 sm:px-6 lg:px-7">
      <div className="w-full">
        {toolbar}

        {filtered.length === 0 ? (
          <div className="mt-5 flex flex-col items-center justify-center rounded-[18px] border border-dashed border-line-strong px-6 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-card text-ink/70">
              <Icon name={search ? 'search' : view.emptyIcon} className="size-5" />
            </span>
            <h2 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">
              {search ? `No reports match “${search}”` : view.emptyTitle}
            </h2>
            <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-muted">
              {search ? 'Try a reference, a team name or a few words from the title.' : view.emptyText}
            </p>
            {search ? (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="mt-3 cursor-pointer text-[13px] font-semibold text-accent underline underline-offset-4"
              >
                Clear search
              </button>
            ) : viewKey === 'awaiting' ? (
              <Link
                to="/admin/reports"
                className="mt-4 rounded-full border border-line-strong bg-white px-4 py-2 text-[13px] font-semibold hover:border-ink"
              >
                View all reports
              </Link>
            ) : null}
          </div>
        ) : viewMode === 'grid' ? (
          <div className={`mt-5 ${gridClass}`}>
            {filtered.map((report, index) => (
              <ReportCard key={report.reference} report={report} index={index} />
            ))}
          </div>
        ) : (
          <ul className="mt-5 space-y-2.5">
            {filtered.map((report, index) => (
              <ReportListRow key={report.reference} report={report} index={index} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
