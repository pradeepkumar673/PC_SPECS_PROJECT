import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { useHealthStore } from './store/useHealthStore.js';

export function HomeShell() {
  const { health, loading, error, refreshHealth } = useHealthStore();

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <header className="border-b border-[#3a342a] pb-6">
        <p className="text-xs tracking-[0.2em] text-[#c8a25a] uppercase">
          Step 01 Baseline • Architecture &amp; Contract Lock
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#f5eedc]">
          Gaming Intelligence Platform
        </h1>
        <p className="mt-2 text-sm text-[#c7beab]">
          Transparent laptop hardware compatibility, evidence-backed FPS ranges, and game-specific
          graphics guidance.
        </p>
      </header>

      <section
        aria-labelledby="api-health-heading"
        className="mt-8 rounded-lg border border-[#3a342a] bg-[#1c1a16] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="api-health-heading" className="text-lg font-medium text-[#f5eedc]">
              Backend API Health
            </h2>
            <p className="text-xs text-[#a59d8d]">Live status from GET /api/health</p>
          </div>
          <button
            type="button"
            onClick={refreshHealth}
            disabled={loading}
            className="rounded border border-[#c8a25a]/60 bg-[#28231b] px-3 py-1.5 text-xs font-medium text-[#f5eedc] transition hover:border-[#c8a25a] disabled:opacity-50"
          >
            {loading ? 'Checking…' : 'Refresh Health'}
          </button>
        </div>

        {loading && !health && (
          <p className="mt-4 text-sm text-[#c7beab]" role="status">
            Connecting to API health endpoint…
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded border border-[#a94438] bg-[#2a1715] p-4 text-sm text-[#f2b8b5]"
          >
            API unreachable: {error}
          </div>
        )}

        {health && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded border border-[#2f2a22] bg-[#151310] p-4">
              <div className="text-xs text-[#a59d8d]">Service Status</div>
              <div className="mt-1 flex items-center gap-2 text-base font-semibold text-[#8fd19e]">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#8fd19e]" />
                <span>{health.status?.toUpperCase()}</span>
                <span className="text-xs font-normal text-[#a59d8d]">v{health.version}</span>
              </div>
              <dl className="mt-3 space-y-1 text-xs text-[#c7beab]">
                <div className="flex justify-between">
                  <dt>Service:</dt>
                  <dd className="font-mono">{health.service}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Environment:</dt>
                  <dd className="font-mono">{health.environment}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Checked:</dt>
                  <dd className="font-mono">{health.timestamp}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded border border-[#2f2a22] bg-[#151310] p-4">
              <div className="text-xs text-[#a59d8d]">Environment Readiness</div>
              <p className="mt-1 text-sm font-medium text-[#f5eedc]">
                {health.env?.ready
                  ? 'All expected variables configured'
                  : 'Waiting on Step 02+ local configuration'}
              </p>
              <div className="mt-3 space-y-2 text-xs">
                <div>
                  <span className="text-[#8fd19e]">Configured: </span>
                  <span className="font-mono text-[#c7beab]">
                    {health.env?.configured?.length ? health.env.configured.join(', ') : 'None'}
                  </span>
                </div>
                <div>
                  <span className="text-[#e6b86a]">Missing / Placeholder: </span>
                  <span className="font-mono text-[#c7beab]">
                    {health.env?.missing?.length ? health.env.missing.join(', ') : 'None'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-lg border border-[#2f2a22] bg-[#181613] p-5 text-sm text-[#c7beab]">
        <h2 className="font-medium text-[#f5eedc]">Step 01 Scope Notice</h2>
        <p className="mt-1">
          This foundation shell verifies repository wiring, build tooling, and API connectivity.
          Database models, hardware catalogs, game requirements, and benchmark-backed FPS analysis
          are intentionally not active yet and will be added sequentially in Steps 02–12.
        </p>
      </section>
    </main>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#141311] text-[#efe8d8]">
        <nav className="border-b border-[#2b261f] bg-[#191714]">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3 text-sm">
            <Link to="/" className="font-serif font-semibold text-[#c8a25a]">
              GIP // Foundation
            </Link>
            <span className="text-xs text-[#a59d8d]">Step 01 Shell</span>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={<HomeShell />} />
          <Route path="*" element={<HomeShell />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
