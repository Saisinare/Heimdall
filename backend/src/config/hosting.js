import cors from 'cors';

// Settings that are only needed online, where the frontend and the backend have
// different addresses. On your own computer both are empty and nothing changes.
export function setUpHosting(app, { FRONTEND_URL, TRUST_PROXY_HOPS } = process.env) {
  // Browsers block calls from another address unless the backend allows it.
  if (FRONTEND_URL) app.use(cors({ origin: new URL(FRONTEND_URL).origin }));

  // Online, requests pass through the host's proxies first. Without the right number,
  // the limits would count all visitors as one person (too low), or let a visitor
  // fake their address (too high).
  if (TRUST_PROXY_HOPS) {
    const hops = Number(TRUST_PROXY_HOPS);
    if (!Number.isInteger(hops) || hops < 0) {
      throw new Error('TRUST_PROXY_HOPS must be a whole number, such as 1');
    }
    app.set('trust proxy', hops);
  }
}
