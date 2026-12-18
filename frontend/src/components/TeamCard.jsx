import { useState } from 'react';
import { deleteTeam, updateTeam } from '../api/admin.js';
import { useForm } from '../useForm.js';
import Button from './Button.jsx';
import { Artwork } from './DeliverableCard.jsx';
import Field from './Field.jsx';
import Icon from './Icon.jsx';
import Message from './Message.jsx';

// The form that replaces the card's text while it is being edited.
function EditForm({ team, onSaved, onCancel }) {
  const { result, sending, field, handleSubmit } = useForm(
    { description: team.description },
    async (form) => {
      await updateTeam(team._id, form);
      onSaved();
    },
  );

  return (
    <form onSubmit={handleSubmit} aria-label={`${team.name} team`} className="space-y-4">
      <div>
        <h2 className="text-[20px] leading-tight font-semibold tracking-[-0.025em]">{team.name}</h2>
        <p className="mt-0.5 text-[12px] text-muted">Edit what this team fixes</p>
      </div>
      <Field
        as="textarea"
        label={`What ${team.name} fixes`}
        rows={7}
        required
        maxLength={5000}
        {...field('description')}
      />
      {result && <Message kind={result.kind}>{result.text}</Message>}
      <div className="flex gap-2">
        <Button type="submit" disabled={sending}>
          {sending ? 'Saving…' : 'Save changes'}
        </Button>
        <Button look="secondary" disabled={sending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function teamArt(team, number) {
  const theme = number % 6;
  const label = team.jiraLabel || 'team';
  const sentences = (team.description || '')
    .split(/(?<=[.!?])\s+/)
    .map((text) => text.trim())
    .filter(Boolean);
  const first = sentences[0] || team.description || team.name;
  if (theme === 0) {
    return { eyebrow: `TEAM · ${String(number + 1).padStart(2, '0')}`, title: team.name, plant: false };
  }
  if (theme === 1) {
    return { eyebrow: label, paperText: first, pill: 'Team', dot: '#f97316' };
  }
  if (theme === 2) {
    return {
      eyebrow: 'ROUTING SET',
      metric: String(number + 1).padStart(2, '0'),
      caption: 'team in your routing set',
      pill: 'Team',
      dot: '#f97316',
    };
  }
  if (theme === 3) {
    return {
      eyebrow: 'WHAT IT FIXES',
      subline: label,
      big: String(number + 1).padStart(2, '0'),
      pill: 'Jira label',
      dot: '#f97316',
    };
  }
  if (theme === 4) {
    return {
      eyebrow: 'DESCRIPTION',
      lines: (sentences.length ? sentences : [team.name]).slice(0, 3),
      pill: 'Edit anytime',
      dot: '#f97316',
    };
  }
  return {
    month: 'TEAM',
    day: String(number + 1).padStart(2, '0'),
    title: team.name,
    small: `LABEL · ${label}`,
    pill: 'Routing',
    dot: '#f97316',
  };
}

const TEAM_ICONS = ['users', 'mail', 'share', 'chart', 'deliverables', 'calendar'];
const TEAM_ICON_COLOURS = ['text-accent', 'text-coral', 'text-leaf', 'text-ink', 'text-plum', 'text-[#b7791f]'];

// One team. "onChanged" loads the teams again. "number" is the card's place in the grid.
export default function TeamCard({ team, number, onChanged }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    if (!window.confirm(`Delete the ${team.name} team? This cannot be undone.`)) return;
    try {
      await deleteTeam(team._id);
      onChanged();
    } catch (failure) {
      setError(failure.message);
    }
  }

  if (editing) {
    return (
      <li className="rounded-[14px] border border-line bg-white p-4 sm:p-5">
        <EditForm team={team} onSaved={onChanged} onCancel={() => setEditing(false)} />
      </li>
    );
  }

  const look = number % 6;

  return (
    <li className="card-lift group overflow-hidden rounded-[14px] bg-card hover:shadow-[0_20px_38px_-25px_rgba(32,29,26,0.45)]">
      <div className="h-[138px] overflow-hidden rounded-t-[14px]">
        <Artwork theme={number} data={teamArt(team, number)} />
      </div>
      <div className="px-3.5 pt-2.5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-ink/85">
            <Icon name={TEAM_ICONS[look]} className={`size-[15px] shrink-0 ${TEAM_ICON_COLOURS[look]}`} />
            <span className="truncate">{team.jiraLabel}</span>
          </span>
          <span className="grid size-[22px] shrink-0 place-items-center rounded-full bg-white text-[9.5px] font-bold text-ink/65">
            {String(number + 1).padStart(2, '0')}
          </span>
        </div>
        <h2 className="mt-1.5 text-[14.5px] leading-[1.28] font-semibold tracking-[-0.01em] wrap-break-word">
          {team.name}
        </h2>
        {/* Long descriptions are cut here. Edit shows all of the text. */}
        <p className="mt-1 line-clamp-2 min-h-[2.6em] text-[12px] leading-[1.3] text-muted wrap-break-word">
          {team.description}
        </p>
        {error && (
          <div className="mt-3">
            <Message>{error}</Message>
          </div>
        )}
        <div className="mt-3 flex gap-2">
          <Button
            look="dark"
            aria-label={`Edit ${team.name}`}
            className="px-3 py-2 text-[12.5px]"
            onClick={() => setEditing(true)}
          >
            <Icon name="edit" className="size-3.5" /> Edit
          </Button>
          <Button
            look="danger"
            aria-label={`Delete ${team.name}`}
            className="px-3 py-2 text-[12.5px]"
            onClick={handleDelete}
          >
            <Icon name="trash" className="size-3.5" /> Delete
          </Button>
        </div>
      </div>
    </li>
  );
}
