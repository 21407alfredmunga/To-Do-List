export function SetupRequired() {
  return (
    <section className="welcome-card" aria-labelledby="setup-title">
      <p className="eyebrow">Setup</p>
      <h1 id="setup-title">Connect a project to start.</h1>
      <p className="intro">
        Add your Supabase URL and publishable key to <code>.env.local</code>, apply the lists migration, then
        restart the app.
      </p>
    </section>
  );
}
