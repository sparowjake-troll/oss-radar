import { useEffect, useMemo, useState, useDeferredValue } from 'react'
import { Search, SlidersHorizontal, Code2, X } from 'lucide-react'
import { type Repo, loadRepos, LICENCE, DIFFICULTY, fmt } from './data'
import { RepoCard } from './components/RepoCard'
import { RepoDrawer } from './components/RepoDrawer'
import { Facet } from './components/Facet'

const FACETS = [
  { key: 'category_label', title: 'Category' },
  { key: 'lic_class', title: 'Licence', label: (v: string) => LICENCE[v]?.label ?? v },
  { key: 'difficulty_label', title: 'Difficulty', order: DIFFICULTY },
  { key: 'runs_on', title: 'Runs on' },
  { key: 'health', title: 'Health', order: ['Active', 'Maintained', 'Slowing', 'Stale', 'Archived'] },
  { key: 'language', title: 'Language' },
] as const
type FKey = (typeof FACETS)[number]['key']
const SORTS = { stars: 'Most stars', pushed: 'Recently updated', easy: 'Easiest first' } as const
const PAGE = 60

export default function App() {
  const [all, setAll] = useState<Repo[] | null>(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const dq = useDeferredValue(q.trim().toLowerCase())
  const [picked, setPicked] = useState<Record<string, Set<string>>>({})
  const [sort, setSort] = useState<keyof typeof SORTS>('stars')
  const [limit, setLimit] = useState(PAGE)
  const [open, setOpen] = useState<Repo | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => { loadRepos().then(setAll).catch((e) => setErr(String(e.message ?? e))) }, [])
  useEffect(() => setLimit(PAGE), [dq, picked, sort])

  const matches = (r: Repo, skip?: FKey) =>
    (!dq || `${r.repo} ${r.description} ${r.topics?.join(' ')} ${r.category_label}`.toLowerCase().includes(dq)) &&
    FACETS.every(({ key }) => key === skip || !picked[key]?.size || picked[key].has(String(r[key])))

  const list = useMemo(() => {
    if (!all) return []
    const out = all.filter((r) => matches(r))
    if (sort === 'pushed') out.sort((a, b) => (b.pushed_at || '').localeCompare(a.pushed_at || ''))
    if (sort === 'easy') out.sort((a, b) => DIFFICULTY.indexOf(a.difficulty_label) - DIFFICULTY.indexOf(b.difficulty_label) || b.stars - a.stars)
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, dq, picked, sort])

  // facet counts respect every other active filter, so numbers always match what a click would give
  const counts = useMemo(() => {
    const c: Record<string, [string, number][]> = {}
    for (const f of FACETS) {
      const m = new Map<string, number>()
      for (const r of all ?? []) if (matches(r, f.key)) { const v = String(r[f.key] || '-'); m.set(v, (m.get(v) ?? 0) + 1) }
      const order = 'order' in f ? (f.order as readonly string[]) : null
      c[f.key] = [...m].sort((a, b) => (order ? order.indexOf(a[0]) - order.indexOf(b[0]) : b[1] - a[1]))
    }
    return c
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, dq, picked])

  const toggle = (k: string, v: string) => setPicked((p) => {
    const s = new Set(p[k]); if (s.has(v)) s.delete(v); else s.add(v)
    return { ...p, [k]: s }
  })
  const active = Object.entries(picked).flatMap(([k, s]) => [...s].map((v) => [k, v]))
  const stats = useMemo(() => all && {
    repos: all.length,
    permissive: all.filter((r) => r.lic_class === 'permissive' || r.lic_class === 'public-domain').length,
    noGpu: all.filter((r) => !r.gpu_vram_gb).length,
    active: all.filter((r) => r.health === 'Active').length,
  }, [all])

  const filters = (
    <div className="space-y-4">
      {FACETS.map((f) => (
        <Facet key={f.key} title={f.title} options={counts[f.key] ?? []} picked={picked[f.key] ?? new Set()}
          onToggle={(v) => toggle(f.key, v)} label={'label' in f ? f.label : undefined} show={f.key === 'category_label' ? 8 : 6} />
      ))}
    </div>
  )

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <img src="favicon.svg" alt="" className="size-8" />
          <span className="font-semibold tracking-tight">OSS Radar</span>
          <a href="https://github.com/sparowjake-troll/oss-radar" target="_blank" rel="noopener" className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"><Code2 className="size-4" />Source</a>
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">Open-source repos, sorted by what it takes to use them.</h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">Stars tell you what is popular. This tells you if you can use it: licence risk, GPU and RAM needs, setup difficulty, and whether anyone still maintains it.</p>
          {stats && (
            <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[[fmt(stats.repos), 'repos tracked'], [`${Math.round(stats.permissive / stats.repos * 100)}%`, 'safe to use commercially'], [fmt(stats.noGpu), 'run without a GPU'], [fmt(stats.active), 'pushed this month']].map(([n, l]) => (
                <div key={l} className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><dt className="text-2xl font-bold tabular-nums">{n}</dt><dd className="text-sm text-slate-600">{l}</dd></div>
              ))}
            </dl>
          )}
        </div>
      </header>

      <div className="sticky top-0 z-30 border-b border-slate-200 bg-slate-50/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <label className="relative min-w-0 flex-1 basis-full sm:basis-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search 2,400 repos: voice, rag, browser agent, ocr..." aria-label="Search repos"
              className="h-12 w-full rounded-full border border-slate-300 bg-white pl-11 pr-4 shadow-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100" />
          </label>
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} aria-label="Sort"
            className="h-12 flex-1 rounded-full border border-slate-300 bg-white px-4 text-sm shadow-sm sm:flex-none">
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button onClick={() => setFiltersOpen(true)} className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-sm font-medium shadow-sm lg:hidden">
            <SlidersHorizontal className="size-4" />Filters{active.length > 0 && ` (${active.length})`}
          </button>
        </div>
      </div>

      <main className="mx-auto grid max-w-7xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <section aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="text-sm text-slate-600"><b className="text-slate-900">{list.length.toLocaleString()}</b> repos</p>
            {active.map(([k, v]) => (
              <button key={k + v} onClick={() => toggle(k, v)} className="inline-flex min-h-8 items-center gap-1 rounded-full bg-sky-100 px-3 text-xs font-medium text-sky-800 hover:bg-sky-200">
                {k === 'lic_class' ? LICENCE[v]?.label : v}<X className="size-3.5" />
              </button>
            ))}
            {active.length > 0 && <button onClick={() => setPicked({})} className="text-xs font-medium text-slate-500 underline">Clear all</button>}
          </div>
          {err && <p className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">{err}. Refresh to try again.</p>}
          {!all && !err && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 9 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-200/70" />)}</div>
          )}
          {all && list.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-medium">Nothing matches.</p><p className="mt-1 text-sm text-slate-600">Try fewer filters or a shorter search.</p>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.slice(0, limit).map((r) => <RepoCard key={r.repo} r={r} onOpen={() => setOpen(r)} />)}
          </div>
          {list.length > limit && (
            <div className="mt-8 text-center">
              <button onClick={() => setLimit(limit + PAGE)} className="min-h-12 rounded-full bg-slate-900 px-6 text-sm font-medium text-white hover:bg-slate-700">
                Show more ({(list.length - limit).toLocaleString()} left)
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        Data refreshed from GitHub every 6 hours. Licence readings are a guide, not legal advice. MIT licensed.
      </footer>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button aria-label="Close" onClick={() => setFiltersOpen(false)} className="absolute inset-0 bg-slate-900/30" />
          <div className="absolute inset-y-0 left-0 w-full max-w-sm overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Filters</h2>
              <button onClick={() => setFiltersOpen(false)} className="grid size-11 place-items-center rounded-full hover:bg-slate-100" aria-label="Close"><X className="size-5" /></button></div>
            {filters}
            <button onClick={() => setFiltersOpen(false)} className="mt-6 min-h-12 w-full rounded-full bg-slate-900 text-sm font-medium text-white">Show {list.length.toLocaleString()} repos</button>
          </div>
        </div>
      )}
      {open && <RepoDrawer r={open} onClose={() => setOpen(null)} />}
    </div>
  )
}
