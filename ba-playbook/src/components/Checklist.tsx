import { useState } from 'react'
import type { ChecklistItem } from '../types'

export function Checklist({ items, title }: { items: ChecklistItem[]; title?: string }) {
  const storageKey = `checklist-${items.map((i) => i.id).join('-')}`
  const [checked, setChecked] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      return saved ? new Set(JSON.parse(saved)) : new Set()
    } catch {
      return new Set()
    }
  })

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      localStorage.setItem(storageKey, JSON.stringify([...next]))
      return next
    })
  }

  const completed = checked.size
  const total = items.length
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">{title ?? 'Checklist'}</h3>
          <span className="text-sm text-slate-500">{completed}/{total} complete</span>
        </div>
        <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-500 rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <ul className="divide-y divide-slate-100">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex items-start gap-3 px-5 py-3 cursor-pointer hover:bg-slate-50 transition-colors">
              <input
                type="checkbox"
                checked={checked.has(item.id)}
                onChange={() => toggle(item.id)}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span className={`text-sm leading-relaxed ${checked.has(item.id) ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                {item.text}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}
