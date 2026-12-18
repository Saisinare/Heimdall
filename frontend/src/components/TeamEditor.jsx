import { useState } from 'react';
import { updateTeam } from '../api/admin.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import Message from './Message.jsx';

const inputStyle =
  'rounded-md border border-muted/60 bg-white px-3 py-2 focus:outline-2 focus:outline-accent';

export default function TeamEditor({ team }) {
  const [description, setDescription] = useState(team.description);
  const [keywords, setKeywords] = useState(team.keywords);
  const [result, setResult] = useState(null); // { kind, text, fields } after saving
  const [saving, setSaving] = useState(false);

  // Any change makes the old "Saved" message out of date, so clear it.
  function changeKeywords(next) {
    setKeywords(next);
    setResult(null);
  }

  const changeRow = (index, change) =>
    changeKeywords(keywords.map((row, i) => (i === index ? { ...row, ...change } : row)));

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setResult(null);
    try {
      const saved = await updateTeam(team._id, { description, keywords });
      setDescription(saved.description);
      setKeywords(saved.keywords);
      setResult({ kind: 'success', text: 'Saved. New reports will use these changes.' });
    } catch (error) {
      setResult({ kind: 'error', text: error.message, fields: error.fields });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={`${team.name} team`}
      className="space-y-6 rounded-lg border border-line bg-white p-5 sm:p-6"
    >
      <h2 className="text-xl font-semibold">{team.name}</h2>

      <Field
        as="textarea"
        label="What this team fixes"
        hint="Write one kind of problem in each sentence. Used when no keyword matches."
        name={`description-${team._id}`}
        rows={5}
        required
        maxLength={5000}
        value={description}
        error={result?.fields?.description}
        onChange={(event) => {
          setDescription(event.target.value);
          setResult(null);
        }}
      />

      <fieldset>
        <legend className="font-medium">Keywords</legend>
        <p className="text-sm text-muted">
          A weight from 1 to 10 says how strongly the word points to this team.
        </p>

        <ul className="mt-3 grid gap-x-8 gap-y-2 lg:grid-cols-2">
          {keywords.map((row, index) => (
            <li key={index} className="flex items-center gap-2">
              <input
                aria-label={`Keyword ${index + 1}`}
                required
                maxLength={50}
                value={row.word}
                onChange={(event) => changeRow(index, { word: event.target.value })}
                className={`${inputStyle} min-w-0 flex-1`}
              />
              <input
                aria-label={`Weight of keyword ${index + 1}`}
                type="number"
                required
                min={1}
                max={10}
                value={row.weight}
                onChange={(event) =>
                  changeRow(index, {
                    weight: event.target.value === '' ? '' : Number(event.target.value),
                  })
                }
                className={`${inputStyle} w-20`}
              />
              <button
                type="button"
                aria-label={`Remove ${row.word || `keyword ${index + 1}`}`}
                onClick={() => changeKeywords(keywords.filter((_, i) => i !== index))}
                className="cursor-pointer rounded-md px-2 py-2 text-sm text-muted hover:text-danger"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>

        {result?.fields?.keywords && (
          <p className="mt-2 text-sm text-danger">{result.fields.keywords}</p>
        )}
        <Button
          look="secondary"
          className="mt-3"
          onClick={() => changeKeywords([...keywords, { word: '', weight: 1 }])}
        >
          Add keyword
        </Button>
      </fieldset>

      {result && <Message kind={result.kind}>{result.text}</Message>}
      <Button type="submit" disabled={saving}>
        {saving ? 'Saving…' : `Save ${team.name}`}
      </Button>
    </form>
  );
}
