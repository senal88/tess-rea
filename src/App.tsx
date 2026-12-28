import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/context/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import Layout from './components/Layout'

// Páginas
import Index from './pages/Index'
import Architecture from './pages/Architecture'
import UseCases from './pages/UseCases'
import StagesAndGates from './pages/StagesAndGates'
import ActiveCases from './pages/ActiveCases'
import CaseDetail from './pages/CaseDetail'
import Dashboard from './pages/Dashboard'
import AgentChat from './pages/AgentChat'
import Frameworks from './pages/Frameworks'
import Login from './pages/Login'
import NotFound from './pages/NotFound'

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner richColors position="top-right" />
        <Routes>
          <Route element={<Layout />}>
            {/* Rotas Públicas / Institucionais */}
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/arquitetura" element={<Architecture />} />
            <Route path="/casos-de-uso" element={<UseCases />} />
            <Route path="/etapas-gates" element={<StagesAndGates />} />

            {/* Rotas Operacionais Protegidas (Exigem Login do Analista TESS) */}
            <Route
              path="/casos-ativos"
              element={
                <ProtectedRoute>
                  <ActiveCases />
                </ProtectedRoute>
              }
            />
            <Route
              path="/casos/:id"
              element={
                <ProtectedRoute>
                  <CaseDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat-agente"
              element={
                <ProtectedRoute>
                  <AgentChat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/frameworks"
              element={
                <ProtectedRoute>
                  <Frameworks />
                </ProtectedRoute>
              }
            />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
