import { useState } from 'react';

// Keeps a form's text, and what happened when it was sent.
// "send" receives the text. "result" is { kind, text, fields } for Message and Field.
export function useForm(start, send) {
  const [values, setValues] = useState(start);
  const [result, setResult] = useState(null);
  const [sending, setSending] = useState(false);

  // Everything a field needs: its value, its error and what to do when it changes.
  const field = (name) => ({
    name,
    value: values[name],
    error: result?.fields?.[name],
    onChange: (event) => {
      setValues({ ...values, [name]: event.target.value });
      setResult(null); // the old message is out of date
    },
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setResult(null);
    try {
      const text = await send(values);
      if (text) setResult({ kind: 'success', text });
    } catch (error) {
      setResult({ kind: 'error', text: error.message, fields: error.fields });
    } finally {
      setSending(false);
    }
  }

  return { values, setValues, result, setResult, sending, field, handleSubmit };
}
