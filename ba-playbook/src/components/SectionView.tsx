import { getSectionById } from '../data/playbook'
import { ContentRenderer } from './ContentRenderer'
import { Checklist } from './Checklist'
import { Templates } from './Templates'

interface SectionViewProps {
  sectionId: string
}

export function SectionView({ sectionId }: SectionViewProps) {
  const section = getSectionById(sectionId)
  if (!section) {
    return (
      <div className="text-center py-20 text-slate-500">
        Section not found.
      </div>
    )
  }

  return (
    <article>
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">{section.icon}</span>
          <h1 className="text-2xl font-bold text-slate-900">{section.title}</h1>
        </div>
        <p className="text-slate-500 leading-relaxed">{section.description}</p>
      </header>

      <ContentRenderer blocks={section.blocks} />

      {section.checklist && section.checklist.length > 0 && (
        <div className="mt-10">
          <Checklist items={section.checklist} title={`${section.title} Checklist`} />
        </div>
      )}

      {section.templates && section.templates.length > 0 && (
        <div className="mt-10">
          <Templates templates={section.templates} />
        </div>
      )}
    </article>
  )
}
