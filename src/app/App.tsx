import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from '@/app/ThemeProvider'
import { AppLayout } from '@/components/layout/AppLayout'
import { CommandSearch } from '@/components/navigation/CommandSearch'
import { ApiPage } from '@/pages/api/ApiPage'
import { ArchitecturePage } from '@/pages/architecture/ArchitecturePage'
import { AuditPage } from '@/pages/audit/AuditPage'
import { DataFlowPage } from '@/pages/data-flow/DataFlowPage'
import { EvaluationPage } from '@/pages/evaluation/EvaluationPage'
import { ModulesPage } from '@/pages/modules/ModulesPage'
import { OverviewPage } from '@/pages/overview/OverviewPage'
import { ProvidersPage } from '@/pages/providers/ProvidersPage'
import { RoadmapPage } from '@/pages/roadmap/RoadmapPage'
import { SecurityPage } from '@/pages/security/SecurityPage'

function ExplorerRoutes() {
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <AppLayout onOpenSearch={() => setSearchOpen(true)}>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/data-flow" element={<DataFlowPage />} />
          <Route path="/modules" element={<ModulesPage />} />
          <Route path="/providers" element={<ProvidersPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/api" element={<ApiPage />} />
          <Route path="/evaluation" element={<EvaluationPage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <ExplorerRoutes />
      </BrowserRouter>
    </ThemeProvider>
  )
}
