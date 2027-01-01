/** In place of a page that couldn't be downloaded, or that broke */
export function LoadFailed() {
  return (
    <div className="app theme-auto">
      <main className="a-main">
        <div className="a-page a-doc" role="alert">
          <header className="a-scene">
            <h1 className="a-h1">This page didn&apos;t load</h1>
            <p className="a-lede">Check your internet connection, then try again. Your progress is saved.</p>
          </header>
          <button type="button" className="a-btn a-btn-primary" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </main>
    </div>
  );
}
