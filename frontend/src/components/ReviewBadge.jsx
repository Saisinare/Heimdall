// Where a report is in the review, in words an admin understands.
function describe({ reviewStatus, jiraStatus, duplicateOf }) {
  if (reviewStatus === 'awaiting-review') return ['To review', 'bg-accent/10 text-accent-dark'];
  if (reviewStatus === 'rejected') return ['Rejected', 'bg-slate-200 text-slate-800'];
  if (reviewStatus === 'duplicate') {
    return [`Duplicate of ${duplicateOf}`, 'bg-violet-100 text-violet-900'];
  }
  if (jiraStatus === 'created') return ['Ticket created', 'bg-emerald-100 text-emerald-900'];
  return ['Not in Jira yet', 'bg-amber-100 text-amber-900'];
}

export default function ReviewBadge({ report }) {
  const [text, colours] = describe(report);
  return (
    <span className={`rounded-md px-2.5 py-0.5 text-sm font-medium whitespace-nowrap ${colours}`}>
      {text}
    </span>
  );
}
