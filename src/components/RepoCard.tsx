import { Star, GitFork, Cpu, Clock } from 'lucide-react'
import { type Repo, LICENCE, HEALTH_TONE, fmt, ago } from '../data'

export function LicenceBadge({ r }: { r: Repo }) {
  const l = LICENCE[r.lic_class] ?? LICENCE.other
  return (
    <span title={l.hint} className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${l.tone}`}>
      {r.lic_spdx && r.lic_spdx !== 'NOASSERTION' && r.lic_class !== 'unrecognised' ? r.lic_spdx : l.label}
    </span>
  )
}

export function HealthDot({ h }: { h: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
      <span className={`size-2 rounded-full ${HEALTH_TONE[h] ?? 'bg-slate-300'}`} />{h}
    </span>
  )
}

export function RepoCard({ r, onOpen }: { r: Repo; onOpen: () => void }) {
  const [owner, name] = r.repo.split('/')
  return (
    <button
      onClick={onOpen}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-sky-500"
    >
      <div className="flex items-start gap-3">
        <img src={`https://github.com/${owner}.png?size=64`} alt="" loading="lazy" className="size-9 shrink-0 rounded-lg bg-slate-100" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-slate-500">{owner}</p>
          <h3 className="truncate font-semibold text-slate-900 group-hover:text-sky-700">{name}</h3>
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700"><Star className="size-4 text-amber-500" />{fmt(r.stars)}</span>
      </div>
      <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">{r.description || 'No description.'}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-1">
        <LicenceBadge r={r} />
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{r.difficulty_label}</span>
        <HealthDot h={r.health} />
        {r.gpu_vram_gb > 0 && <span className="inline-flex items-center gap-1 text-xs text-violet-700"><Cpu className="size-3.5" />{r.gpu_vram_gb} GB GPU</span>}
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500"><Clock className="size-3.5" />{ago(r.pushed_at)}</span>
      </div>
      <span className="sr-only"><GitFork /> {r.forks_count} forks</span>
    </button>
  )
}
