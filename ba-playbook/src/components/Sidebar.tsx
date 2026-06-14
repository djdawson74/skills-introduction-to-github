import { categories, playbookSections } from '../data/playbook'

interface SidebarProps {
  activeSection: string | null
  onNavigate: (sectionId: string) => void
  onHome: () => void
  mobileOpen: boolean
  onClose: () => void
}

export function Sidebar({ activeSection, onNavigate, onHome, mobileOpen, onClose }: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside className={`fixed top-0 left-0 h-full w-72 bg-white border-r border-slate-200 z-50 flex flex-col transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5 border-b border-slate-100">
          <button onClick={onHome} className="flex items-center gap-3 w-full text-left group">
            <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm">
              BA
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-brand-600 transition-colors">
                Business Analyst
              </h1>
              <p className="text-xs text-slate-500">Playbook</p>
            </div>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {categories.map((cat) => {
            const sections = playbookSections.filter((s) => s.category === cat.id)
            return (
              <div key={cat.id} className="mb-5">
                <h2 className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {cat.icon} {cat.title}
                </h2>
                <ul className="space-y-0.5">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <button
                        onClick={() => { onNavigate(section.id); onClose() }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                          activeSection === section.id
                            ? 'bg-brand-50 text-brand-700 font-medium'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="text-base">{section.icon}</span>
                        <span className="truncate">{section.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 text-xs text-slate-400 text-center">
          {playbookSections.length} topics &middot; v1.0
        </div>
      </aside>
    </>
  )
}
