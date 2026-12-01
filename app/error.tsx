'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main
   className="detail-shell">
    <div
     className="panel empty-state" role="alert">
      <h1>The workspace could not load</h1>
      <p className="muted">Please check the database connection and try again.</p>
      <button className="primary-button" onClick={reset}>Try again</button>
      <a className="text-button" href="/login">Return to sign in</a>
      </div>
      </main>
}

