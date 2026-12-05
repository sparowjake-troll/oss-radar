import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

type Props = { title: string; options: [string, number][]; picked: Set<string>; onToggle: (v: string) => void; label?: (v: string) => string; show?: number }

export function Facet({ title, options, picked, onToggle, label = (v) => v, show = 6 }: Props) {
  const [open, setOpen] = useState(false)
  const list = open ? options : options.slice(0, show)
  return (
    <fieldset className="border-t border-slate-200 pt-4">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</legend>
      <div className="space-y-0.5">
        {list.map(([v, n]) => (
          <label key={v} className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm hover:bg-slate-100">
            <input type="checkbox" checked={picked.has(v)} onChange={() => onToggle(v)} className="size-4 accent-sky-600" />
            <span className="flex-1 truncate text-slate-700">{label(v)}</span>
            <span className="text-xs tabular-nums text-slate-400">{n}</span>
          </label>
        ))}
      </div>
      {options.length > show && (
        <button onClick={() => setOpen(!open)} className="mt-1 inline-flex min-h-9 items-center gap-1 px-2 text-sm font-medium text-sky-700">
          {open ? 'Show less' : `Show all ${options.length}`}<ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
    </fieldset>
  )
}
