import { categories, playbookSections } from '../data/playbook'

interface HomeViewProps {
  onNavigate: (sectionId: string) => void
}

export function HomeView({ onNavigate }: HomeViewProps) {
  return (
    <div>
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          Business Analyst Playbook
        </h1>
        <p className="text-lg text-slate-500 leading-relaxed max-w-2xl">
          Your comprehensive guide to business analysis — from stakeholder discovery
          through requirements delivery. Methodologies, templates, and checklists
          for modern BAs.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
        {[
          { label: 'Topics', value: playbookSections.length, icon: '📚' },
          { label: 'Templates', value: playbookSections.reduce((n, s) => n + (s.templates?.length ?? 0), 0), icon: '📋' },
          { label: 'Checklists', value: playbookSections.filter((s) => s.checklist).length, icon: '✅' },
          { label: 'Categories', value: categories.length, icon: '🗂️' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-4 text-center">
            <span className="text-2xl">{stat.icon}</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
            <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {categories.map((cat) => {
        const sections = playbookSections.filter((s) => s.category === cat.id)
        return (
          <section key={cat.id} className="mb-10">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span>{cat.icon}</span> {cat.title}
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => onNavigate(section.id)}
                  className="text-left rounded-xl border border-slate-200 bg-white p-5 hover:border-brand-300 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{section.icon}</span>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-800 group-hover:text-brand-600 transition-colors">
                        {section.title}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{section.description}</p>
                      <div className="flex gap-2 mt-3">
                        {section.checklist && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-green-50 text-green-700">
                            Checklist
                          </span>
                        )}
                        {section.templates && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                            {section.templates.length} Template{section.templates.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
