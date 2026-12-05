import { useEffect } from 'react'
import { X, Star, GitFork, ExternalLink, Code2 } from 'lucide-react'
import { type Repo, LICENCE, fmt, ago } from '../data'
import { LicenceBadge, HealthDot } from './RepoCard'

const yes = (v: string) => (v === 'Yes' ? 'text-emerald-700' : v === 'No' ? 'text-rose-700' : 'text-amber-700')

export function RepoDrawer({ r, onClose }: { r: Repo; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const [owner, name] = r.repo.split('/')
  const facts: [string, string][] = [
    ['Category', r.category_label], ['Language', r.language || '-'], ['Runs on', r.runs_on], ['Setup time', r.est_setup],
    ['Running cost', r.run_cost], ['RAM (recommended)', r.ram_rec_mb ? `${Math.round(r.ram_rec_mb / 1024 * 10) / 10} GB` : '-'],
    ['GPU memory', r.gpu_vram_gb ? `${r.gpu_vram_gb} GB` : 'None'], ['Last push', ago(r.pushed_at)],
  ]
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={r.repo}>
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]" />
      <aside className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center gap-3 border-b border-slate-100 bg-white/90 px-6 py-4 backdrop-blur">
          <img src={`https://github.com/${owner}.png?size=80`} alt="" className="size-10 rounded-xl bg-slate-100" />
          <div className="min-w-0 flex-1"><p className="truncate text-xs text-slate-500">{owner}</p><h2 className="truncate text-lg font-semibold">{name}</h2></div>
          <button onClick={onClose} className="grid size-11 place-items-center rounded-full hover:bg-slate-100" aria-label="Close"><X className="size-5" /></button>
        </div>
        <div className="space-y-6 px-6 py-6">
          <p className="leading-relaxed text-slate-700">{r.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1"><Star className="size-4 text-amber-500" />{fmt(r.stars)} stars</span>
            <span className="inline-flex items-center gap-1 text-slate-600"><GitFork className="size-4" />{fmt(r.forks_count)} forks</span>
            <HealthDot h={r.health} /><LicenceBadge r={r} />
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={r.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-700"><Code2 className="size-4" />Open on GitHub</a>
            {r.homepage && <a href={r.homepage} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-5 text-sm font-medium hover:bg-slate-50"><ExternalLink className="size-4" />Website</a>}
          </div>
          {r.what_you_learn && <div className="rounded-2xl bg-sky-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-sky-800">What you learn from it</p><p className="mt-1 text-slate-800">{r.what_you_learn}</p></div>}
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
            {facts.map(([k, v]) => <div key={k} className="bg-white p-3"><dt className="text-xs text-slate-500">{k}</dt><dd className="mt-0.5 text-sm font-medium">{v}</dd></div>)}
          </dl>
          <div>
            <h3 className="mb-2 font-semibold">Licence, in plain words</h3>
            <p className="text-sm text-slate-600">{LICENCE[r.lic_class]?.hint}{r.lic_note ? `. ${r.lic_note}` : ''}</p>
            <table className="mt-3 w-full text-sm">
              <tbody className="divide-y divide-slate-100">
                {[['Use it in a commercial product', r.lic_commercial], ['Host it for other people', r.lic_host_clients], ['Sell a closed-source version', r.lic_resell_closed]].map(([k, v]) => (
                  <tr key={k}><td className="py-2 text-slate-600">{k}</td><td className={`py-2 text-right font-medium ${yes(v)}`}>{v}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-slate-500">This is a reading of the licence, not legal advice.</p>
          </div>
          {r.topics?.length > 0 && <div className="flex flex-wrap gap-1.5">{r.topics.slice(0, 14).map((t) => <span key={t} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{t}</span>)}</div>}
        </div>
      </aside>
    </div>
  )
}
