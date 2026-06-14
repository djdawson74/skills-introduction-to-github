import { useState } from 'react'
import type { Template } from '../types'

function TemplateCard({ template }: { template: Template }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(template.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50">
        <h4 className="font-semibold text-slate-800 text-sm">{template.title}</h4>
        <button
          onClick={handleCopy}
          className="text-xs font-medium px-3 py-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-5 text-xs font-mono text-slate-600 overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
        {template.content}
      </pre>
    </div>
  )
}

export function Templates({ templates }: { templates: Template[] }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Templates</h3>
      {templates.map((t) => (
        <TemplateCard key={t.id} template={t} />
      ))}
    </div>
  )
}
