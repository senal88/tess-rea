import { useState, useRef, useEffect } from 'react'
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import {
  ShieldCheck,
  FolderKanban,
  Layers,
  FileCode2,
  CheckSquare,
  BarChart3,
  Bot,
  Wand2,
  LogOut,
  LogIn,
  Menu,
  X,
  Home,
  ChevronRight,
  ExternalLink,
} from 'lucide-react'

export default function Layout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const mainRef = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo({ top: 0, behavior: 'instant' })
    mainRef.current?.focus({ preventScroll: true })
    setMobileMenuOpen(false)
  }, [pathname])

  const navLinks = [
    { to: '/', label: 'Início', icon: Home, end: true },
    { to: '/arquitetura', label: 'Arquitetura', icon: Layers },
    { to: '/casos-de-uso', label: 'Casos de Uso', icon: FileCode2 },
    { to: '/etapas-gates', label: 'Etapas e Gates', icon: CheckSquare },
    { to: '/casos-ativos', label: 'Casos REA', icon: FolderKanban },
    { to: '/dashboard', label: 'Dashboard', icon: BarChart3 },
    { to: '/chat-agente', label: 'Agente TESS', icon: Bot, badge: 'IA' },
    { to: '/frameworks', label: 'Frameworks', icon: Wand2 },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:ring-2 focus:ring-ring"
      >
        Pular para o conteúdo principal
      </a>

      {/* Header institucional */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2.5 font-bold tracking-tight text-lg hover:opacity-90 transition-opacity"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col">
                <span className="leading-tight">TESS REA</span>
                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
                  Reverse Engineering
                </span>
              </div>
            </Link>

            <span className="hidden md:inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Regra de Ouro: Nunca editar o alvo
            </span>
          </div>

          {/* Nav Desktop */}
          <nav
            aria-label="Navegação Principal"
            className="hidden lg:flex items-center gap-1 text-sm font-medium"
          >
            {navLinks.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2 rounded-md transition-colors ${
                      isActive
                        ? 'bg-secondary text-foreground font-semibold border border-border shadow-xs'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded bg-primary/20 text-primary">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              )
            })}
          </nav>

          {/* User Auth controls */}
          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col text-right text-xs">
                  <span className="font-semibold text-foreground truncate max-w-[120px]">
                    {user.name || user.email}
                  </span>
                  <span className="text-[10px] text-muted-foreground">Analista TESS</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    logout()
                    navigate('/login')
                  }}
                  className="flex items-center gap-1 text-xs"
                  aria-label="Encerrar sessão"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Sair</span>
                </Button>
              </div>
            ) : (
              <Button asChild size="sm" variant="default" className="text-xs">
                <Link to="/login" className="flex items-center gap-1.5">
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Acessar TESS</span>
                </Link>
              </Button>
            )}

            {/* Mobile menu trigger */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-border bg-background px-4 py-3 space-y-1 shadow-md">
            <nav aria-label="Navegação Móvel" className="flex flex-col gap-1">
              {navLinks.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-md text-sm transition-colors ${
                        isActive
                          ? 'bg-secondary font-semibold text-foreground'
                          : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground'
                      }`
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/20 text-primary">
                        {item.badge}
                      </span>
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
                    )}
                  </NavLink>
                )
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Conteúdo principal */}
      <main id="main-content" ref={mainRef} tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      {/* Rodapé institucional */}
      <footer className="border-t border-border bg-secondary/30 py-6 px-4 sm:px-6 text-xs text-muted-foreground mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="font-semibold text-foreground">Grupo TESS</span>
            <span>—</span>
            <span>Manual Institucional & Gestão de Engenharia Reversa (REA)</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-muted-foreground">Versão do Sistema: v2.4 (REA Core)</span>
            <Link to="/etapas-gates" className="hover:text-foreground underline">
              Gates W0-W7 / F0-F7
            </Link>
            <Link to="/chat-agente" className="hover:text-foreground underline">
              Agente Especialista
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
