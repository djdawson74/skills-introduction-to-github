import type { ContentBlock } from '../types'

function TipBlock({ text }: { text: string }) {
  return (
    <div className="flex gap-3 rounded-lg border border-brand-200 bg-brand-50 p-4 my-4">
      <span className="text-xl shrink-0">💡</span>
      <div>
        <p className="font-semibold text-brand-800 text-sm mb-1">Pro Tip</p>
        <p className="text-brand-700 text-sm leading-relaxed">{text}</p>
      </div>
    </div>
  )
}

function WarningBlock({ text }: { text: string }) {
  return (
    <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 my-4">
      <span className="text-xl shrink-0">⚠️</span>
      <div>
        <p className="font-semibold text-amber-800 text-sm mb-1">Watch Out</p>
        <p className="text-amber-700 text-sm leading-relaxed">{text}</p>
      </div>
    </div>
  )
}

function TableBlock({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto my-4 rounded-lg border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="bg-slate-100 text-left px-4 py-2.5 font-semibold text-slate-700 border-b border-slate-200">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} className="hover:bg-slate-50 transition-colors">
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-2.5 border-b border-slate-100 text-slate-600">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    return part
  })
}

export function ContentRenderer({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="prose-content">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'heading':
            return <h3 key={i}>{block.text}</h3>
          case 'paragraph':
            return <p key={i}>{renderInlineMarkdown(block.text ?? '')}</p>
          case 'list':
            return (
              <ul key={i}>
                {block.items?.map((item, j) => (
                  <li key={j}>{renderInlineMarkdown(item)}</li>
                ))}
              </ul>
            )
          case 'ordered-list':
            return (
              <ol key={i}>
                {block.items?.map((item, j) => (
                  <li key={j}>{renderInlineMarkdown(item)}</li>
                ))}
              </ol>
            )
          case 'steps':
            return (
              <ol key={i} className="space-y-2">
                {block.items?.map((item, j) => (
                  <li key={j} className="flex gap-3 items-start">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center mt-0.5">
                      {j + 1}
                    </span>
                    <span className="text-slate-600 leading-relaxed">{renderInlineMarkdown(item)}</span>
                  </li>
                ))}
              </ol>
            )
          case 'tip':
            return <TipBlock key={i} text={block.text ?? ''} />
          case 'warning':
            return <WarningBlock key={i} text={block.text ?? ''} />
          case 'table':
            return <TableBlock key={i} headers={block.headers ?? []} rows={block.rows ?? []} />
          default:
            return null
        }
      })}
    </div>
  )
}
