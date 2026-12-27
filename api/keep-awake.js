// Vercel runs this a few times a day (vercel.json, "schedules"). Supabase pauses a free project whose database
// sits idle for a week, and sign-in, sync and feedback would stop with it. It has no public address.
export async function POST() {
  const response = await fetch(`${process.env.VITE_SUPABASE_URL}/rest/v1/rpc/keep_awake`, {
    headers: { apikey: process.env.VITE_SUPABASE_ANON_KEY },
  });
  // A run that throws is marked as failed in Vercel → Observability → Schedules
  if (!response.ok) throw new Error(`The database answered ${response.status}`);
  return new Response(null, { status: 200 });
}
