import { useState, useEffect, useCallback } from 'react'
import { Sidebar } from './components/Sidebar'
import { SearchBar } from './components/SearchBar'
import { HomeView } from './components/HomeView'
import { SectionView } from './components/SectionView'

function App() {
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const navigate = useCallback((sectionId: string) => {
    setActiveSection(sectionId)
    window.location.hash = sectionId
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const goHome = useCallback(() => {
    setActiveSection(null)
    window.location.hash = ''
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (hash) setActiveSection(hash)

    const onHashChange = () => {
      const h = window.location.hash.slice(1)
      setActiveSection(h || null)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        activeSection={activeSection}
        onNavigate={navigate}
        onHome={goHome}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="lg:ml-72">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
          <div className="flex items-center gap-4 px-4 sm:px-8 py-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="Open menu"
            >
              <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex-1 max-w-md">
              <SearchBar onSelect={navigate} />
            </div>
          </div>
        </header>

        <main className="px-4 sm:px-8 py-8 max-w-4xl">
          {activeSection ? (
            <SectionView sectionId={activeSection} />
          ) : (
            <HomeView onNavigate={navigate} />
          )}
        </main>

        <footer className="px-4 sm:px-8 py-6 border-t border-slate-200 text-center text-xs text-slate-400 lg:ml-0">
          Business Analyst Playbook &mdash; Built for practitioners, by practitioners.
        </footer>
      </div>
    </div>
  )
}

export default App
