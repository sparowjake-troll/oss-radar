export type Repo = {
  repo: string; url: string; description: string; category: string; category_label: string; language: string
  stars: number; forks_count: number; topics: string[]; homepage: string; pushed_at: string; health: string; archived: number
  lic_spdx: string; lic_class: string; lic_commercial: string; lic_host_clients: string; lic_resell_closed: string
  lic_risk: string; lic_note: string; ram_rec_mb: number; gpu_vram_gb: number; runs_on: string; difficulty_label: string
  est_setup: string; run_cost: string; what_you_learn: string
}

// repos.json is column-packed ({cols, rows}) to halve its size; rebuild objects here.
export async function loadRepos(): Promise<Repo[]> {
  const r = await fetch('repos.json')  // relative: same build serves at / and at /oss-radar/
  if (!r.ok) throw new Error(`Could not load the data (${r.status})`)
  const { cols, rows } = (await r.json()) as { cols: string[]; rows: unknown[][] }
  return rows.map((row) => Object.fromEntries(cols.map((c, i) => [c, row[i]])) as Repo)
}

export const LICENCE: Record<string, { label: string; tone: string; hint: string }> = {
  permissive: { label: 'Permissive', tone: 'bg-emerald-50 text-emerald-700 ring-emerald-200', hint: 'MIT, Apache, BSD: use it in anything' },
  'public-domain': { label: 'Public domain', tone: 'bg-emerald-50 text-emerald-700 ring-emerald-200', hint: 'No conditions' },
  'weak-copyleft': { label: 'Weak copyleft', tone: 'bg-sky-50 text-sky-700 ring-sky-200', hint: 'LGPL, MPL: share changes to the library itself' },
  'strong-copyleft': { label: 'Copyleft', tone: 'bg-amber-50 text-amber-800 ring-amber-200', hint: 'GPL: shipping it means sharing your source' },
  'network-copyleft': { label: 'Network copyleft', tone: 'bg-orange-50 text-orange-800 ring-orange-200', hint: 'AGPL: even hosting it means sharing your source' },
  unrecognised: { label: 'Custom licence', tone: 'bg-rose-50 text-rose-700 ring-rose-200', hint: 'Read the LICENSE file before relying on it' },
  none: { label: 'No licence', tone: 'bg-rose-50 text-rose-700 ring-rose-200', hint: 'All rights reserved by default' },
  other: { label: 'Other', tone: 'bg-slate-100 text-slate-700 ring-slate-200', hint: '' },
}

export const HEALTH_TONE: Record<string, string> = {
  Active: 'bg-emerald-500', Maintained: 'bg-sky-500', Slowing: 'bg-amber-500', Stale: 'bg-rose-400', Archived: 'bg-slate-400',
}

export const DIFFICULTY = ['Trivial', 'Easy', 'Moderate', 'Hard', 'Expert']

export const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n ?? 0))

export function ago(iso: string) {
  const d = Math.round((Date.now() - new Date(iso).getTime()) / 864e5)
  if (!iso || Number.isNaN(d)) return 'unknown'
  if (d < 1) return 'today'
  if (d < 31) return `${d}d ago`
  if (d < 365) return `${Math.round(d / 30)}mo ago`
  return `${(d / 365).toFixed(1)}y ago`
}
