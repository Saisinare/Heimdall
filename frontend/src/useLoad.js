import { useCallback, useEffect, useState } from 'react';

// Load data when a page opens, and keep track of waiting and errors.
// "key" says what is being loaded. When it changes, the data is loaded again.
export function useLoad(load, key = '') {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true; // false once the page is closed or the key has changed
    setState({ data: null, error: null, loading: true });

    load()
      .then((data) => isCurrent && setState({ data, error: null, loading: false }))
      .catch((error) => isCurrent && setState({ data: null, error, loading: false }));

    return () => {
      isCurrent = false;
    };
    // "load" is a new function on every render, so only "key" and "attempt" matter here.
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt((number) => number + 1), []);
  return { ...state, reload };
}
