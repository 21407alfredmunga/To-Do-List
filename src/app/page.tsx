export default function HomePage() {
  return (
    <main className="welcome">
      <div className="wordmark">
        <span className="brand-icon" aria-hidden="true">✓</span>
        To-Do List
      </div>
      <section className="welcome-card" aria-labelledby="welcome-title">
        <p className="eyebrow">A little order for your day</p>
        <h1 id="welcome-title">Make room for what matters.</h1>
        <p className="intro">A simple home for your lists and everyday tasks.</p>
        <div className="notice">
          <span className="status-dot" aria-hidden="true" />
          <p>We’re getting things ready. Accounts and personal lists are coming soon.</p>
        </div>
      </section>
      <footer>One list. One task. One step at a time.</footer>
    </main>
  );
}
