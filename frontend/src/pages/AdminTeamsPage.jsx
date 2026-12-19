import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { listTeams } from '../api/admin.js';
import Button from '../components/Button.jsx';
import CollectionHeader from '../components/CollectionHeader.jsx';
import Icon from '../components/Icon.jsx';
import Message from '../components/Message.jsx';
import NewTeam from '../components/NewTeam.jsx';
import TeamCard from '../components/TeamCard.jsx';
import { useLoad } from '../useLoad.js';

function TeamSkeleton({ gridClassName }) {
  return (
    <div className={`mt-5 ${gridClassName}`} aria-label="Loading teams">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-[14px] bg-card">
          <div className="h-[138px] animate-pulse bg-line" />
          <div className="space-y-2.5 px-3.5 pt-3 pb-4">
            <div className="h-3 w-24 animate-pulse rounded-full bg-line" />
            <div className="h-4 w-3/5 animate-pulse rounded-full bg-line" />
            <div className="h-3 w-full animate-pulse rounded-full bg-line" />
            <div className="h-3 w-4/5 animate-pulse rounded-full bg-line" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminTeamsPage() {
  const { data: teams, error, loading, reload } = useLoad(listTeams);
  const { assistantDocked } = useOutletContext() ?? {};
  const gridClass = assistantDocked
    ? 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'
    : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
  const [adding, setAdding] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');

  function handleAdded() {
    setAdding(false);
    reload();
  }

  const query = search.trim().toLowerCase();
  const shown = (teams ?? []).filter((team) =>
    !query
      ? true
      : [team.name, team.jiraLabel, team.description]
          .filter(Boolean)
          .some((text) => text.toLowerCase().includes(query)),
  );

  const toolbar = (
    <CollectionHeader
      title="Teams"
      subtitle="Each bug is compared with these descriptions to suggest a team. Write one kind of problem in each sentence, such as “A payment failed. A user cannot log in.”"
      searchOpen={searchOpen}
      onToggleSearch={() => {
        setSearchOpen((open) => !open);
        if (searchOpen) setSearch('');
      }}
      search={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search teams…"
    >
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-white
          transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <Icon name="plus" className="size-4" /> Add team
      </button>
    </CollectionHeader>
  );

  if (loading) {
    return (
      <div className="px-4 pt-5 pb-8 sm:px-6 lg:px-7">
        {toolbar}
        <TeamSkeleton gridClassName={gridClass} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 pt-5 pb-8 sm:px-6 lg:px-7">
        {toolbar}
        <div className="mt-5 space-y-4">
          <Message>{error.message}</Message>
          <Button onClick={reload}>Try again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5 pb-8 sm:px-6 lg:px-7">
      {toolbar}

      <ul className={`mt-5 ${gridClass}`}>
        {shown.map((team) => (
          <TeamCard key={team._id} team={team} number={teams.indexOf(team)} onChanged={reload} />
        ))}

        {adding ? (
          <li className="rounded-[14px] border border-line bg-white p-4 sm:p-5">
            <NewTeam onAdded={handleAdded} onCancel={() => setAdding(false)} />
          </li>
        ) : (
          !query && (
            <li className="min-h-[262px]">
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[14px]
                  border border-dashed border-line-strong bg-transparent px-5 text-center text-muted
                  transition-colors hover:border-ink hover:bg-white/60 hover:text-ink
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="grid size-11 place-items-center rounded-full bg-card text-ink/70">
                  <Icon name="plus" className="size-5" />
                </span>
                <span className="text-[14px] font-semibold text-ink">Add another team</span>
                <span className="max-w-[190px] text-[12px] leading-snug">
                  Give it a name and describe what it fixes in plain sentences.
                </span>
              </button>
            </li>
          )
        )}
      </ul>

      {query && shown.length === 0 && (
        <div className="mt-5 rounded-[18px] border border-dashed border-line-strong px-6 py-12 text-center">
          <p className="text-[15px] font-semibold">No teams match “{search}”.</p>
          <button
            type="button"
            onClick={() => setSearch('')}
            className="mt-2 cursor-pointer text-[13px] font-semibold text-accent underline underline-offset-4"
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}
