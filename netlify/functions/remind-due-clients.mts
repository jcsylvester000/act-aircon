// Netlify scheduled function — runs daily (see netlify.toml schedule).
// Calls the app's reminder endpoint with the CRON_SECRET so clients who are
// due (or overdue) for cleaning get an in-app reminder + a follow-up record.

export default async () => {
  const base = process.env.URL || process.env.DEPLOY_PRIME_URL;
  if (!base) {
    console.error('[remind-due-clients] No site URL available.');
    return new Response('no site url', { status: 500 });
  }
  const res = await fetch(`${base}/api/reminders/run`, {
    method: 'POST',
    headers: { 'x-cron-key': process.env.CRON_SECRET || '' },
  });
  const json = await res.json().catch(() => null);
  console.log('[remind-due-clients]', res.status, JSON.stringify(json));
  return new Response(JSON.stringify(json), { status: res.status });
};
