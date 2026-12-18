// Where a report is in the review, in words an admin understands.
function describe({ reviewStatus, jiraStatus, duplicateOf }) {
  if (reviewStatus === 'awaiting-review') {
    return ['To review', 'bg-orange-50 text-orange-800 border-orange-200', 'bg-orange-500'];
  }
  if (reviewStatus === 'rejected') {
    return ['Rejected', 'bg-slate-100 text-slate-700 border-slate-200', 'bg-slate-400'];
  }
  if (reviewStatus === 'duplicate') {
    return [
      `Duplicate of ${duplicateOf}`,
      'bg-violet-50 text-violet-800 border-violet-200',
      'bg-violet-500',
    ];
  }
  if (jiraStatus === 'created') {
    return ['In Jira', 'bg-emerald-50 text-emerald-800 border-emerald-200', 'bg-emerald-500'];
  }
  return ['Pending Jira', 'bg-amber-50 text-amber-800 border-amber-200', 'bg-amber-500'];
}

export default function ReviewBadge({ report }) {
  const [text, colours, dot] = describe(report);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] leading-none font-semibold whitespace-nowrap ${colours}`}
    >
      <span className={`size-1.5 rounded-full ${dot}`} />
      {text}
    </span>
  );
}
