function App() {
  return (
    <main className="min-h-screen bg-surface-canvas flex items-center justify-center p-6">
      <section className="card-surface max-w-lg w-full p-8 transition-shadow duration-200 hover:shadow-card-hover">
        <div className="flex items-center justify-between mb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600 ring-1 ring-inset ring-brand-200">
            StudyFlow Design System
          </span>
          <span className="text-xs font-medium text-slate-400">v1.0</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-2">
          Student Productivity &amp; Study Planner
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed mb-6">
          Tailwind CSS and custom SaaS design tokens are configured. Ready to
          initialize the Express backend and reusable UI components.
        </p>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-brand-600 text-white py-2.5 px-3 text-xs font-semibold">
            Brand Blue
          </div>
          <div className="rounded-xl bg-surface-muted text-slate-700 py-2.5 px-3 text-xs font-semibold border border-slate-200">
            Neutral Surface
          </div>
          <div className="rounded-xl bg-emerald-50 text-emerald-700 py-2.5 px-3 text-xs font-semibold border border-emerald-200">
            Status Ready
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
