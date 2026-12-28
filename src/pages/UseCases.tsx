import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useCasesService, type UseCase } from '@/services/useCases'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  FileCode2,
  Globe,
  Binary,
  Database,
  WifiOff,
  Filter,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Wrench,
  Shield,
  ArrowRight,
} from 'lucide-react'

export default function UseCases() {
  const [useCases, setUseCases] = useState<UseCase[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>('todas')

  useEffect(() => {
    document.title = 'Casos de Uso UC-01 a UC-11 | Grupo TESS'
    loadUseCases('todas')
  }, [])

  async function loadUseCases(cat: string) {
    setLoading(true)
    try {
      const data = await useCasesService.filterByCategory(cat)
      setUseCases(data)
    } catch (err) {
      console.error('Erro ao carregar casos de uso:', err)
    } finally {
      setLoading(false)
    }
  }

  function handleCategoryChange(cat: string) {
    setSelectedCategory(cat)
    loadUseCases(cat)
  }

  const categoryIcons: Record<string, typeof Globe> = {
    web: Globe,
    binario: Binary,
    dados: Database,
    offline: WifiOff,
  }

  const categoryLabels: Record<string, string> = {
    web: 'Web / SPA / API',
    binario: 'Binários Nativos',
    dados: 'Protocolos & Dados',
    offline: 'Offline & Infra',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
            <FileCode2 className="h-4 w-4" />
            <span>Documento Institucional TESS</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Casos de Uso UC-01 a UC-11
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl">
            Catálogo completo de procedimentos técnicos de engenharia reversa com fluxo, ferramentas
            e regras específicas para cada categoria.
          </p>
        </div>

        <Button asChild>
          <Link to="/casos-ativos" className="flex items-center gap-1.5">
            <span>Iniciar Novo Caso REA</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Filtros de Categoria */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Filter className="h-3.5 w-3.5" />
          <span>Filtrar por Categoria:</span>
        </div>

        <Tabs value={selectedCategory} onValueChange={handleCategoryChange} className="w-full">
          <TabsList className="grid grid-cols-2 sm:grid-cols-5 w-full sm:w-auto h-auto p-1">
            <TabsTrigger value="todas" className="py-2 text-xs">
              Todas ({useCases.length > 0 && selectedCategory === 'todas' ? useCases.length : '11'})
            </TabsTrigger>
            <TabsTrigger value="web" className="py-2 text-xs flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              <span>Web</span>
            </TabsTrigger>
            <TabsTrigger value="binario" className="py-2 text-xs flex items-center gap-1.5">
              <Binary className="h-3.5 w-3.5" />
              <span>Binários</span>
            </TabsTrigger>
            <TabsTrigger value="dados" className="py-2 text-xs flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5" />
              <span>Dados & Rede</span>
            </TabsTrigger>
            <TabsTrigger value="offline" className="py-2 text-xs flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5" />
              <span>Offline & Mock</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Lista de Casos de Uso */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Loader2
            className="h-8 w-8 animate-spin text-primary"
            aria-label="Carregando casos de uso..."
          />
        </div>
      ) : useCases.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
          Nenhum caso de uso encontrado nesta categoria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {useCases.map((uc) => {
            const Icon = categoryIcons[uc.category] || FileCode2
            return (
              <Card
                key={uc.id || uc.code}
                className="flex flex-col border-border hover:border-primary/40 transition-colors"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-sm font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                      {uc.code}
                    </span>
                    <Badge variant="outline" className="text-xs flex items-center gap-1">
                      <Icon className="h-3 w-3" />
                      <span>{categoryLabels[uc.category] || uc.category}</span>
                    </Badge>
                  </div>
                  <CardTitle className="text-base font-bold leading-snug mt-1">
                    {uc.title}
                  </CardTitle>
                  <CardDescription className="text-xs leading-relaxed line-clamp-3">
                    {uc.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 text-xs flex-1 flex flex-col justify-between pt-0">
                  <div className="space-y-3">
                    {/* Fluxo */}
                    <div className="rounded-md bg-secondary/50 p-2.5">
                      <span className="font-semibold text-foreground block mb-1">
                        Fluxo Metodológico:
                      </span>
                      <p className="text-muted-foreground leading-relaxed">{uc.flow}</p>
                    </div>

                    {/* Ferramentas */}
                    {uc.tools && (
                      <div className="flex items-start gap-2 text-muted-foreground">
                        <Wrench className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-foreground">Ferramentas: </strong>
                          <span>{uc.tools}</span>
                        </div>
                      </div>
                    )}

                    {/* Regra Específica */}
                    {uc.rule && (
                      <div className="flex items-start gap-2 rounded-md bg-amber-500/10 p-2 text-amber-800 dark:text-amber-300">
                        <Shield className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="text-[11px] leading-tight">
                          <strong>Regra Restritiva: </strong>
                          <span>{uc.rule}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle className="h-3 w-3" />
                      <span>Ativo no Manual TESS</span>
                    </span>
                    <Button asChild variant="ghost" size="sm" className="h-7 text-xs px-2">
                      <Link
                        to={`/chat-agente?ask=Como%20aplicar%20o%20${uc.code}%20(${encodeURIComponent(uc.title)})%20no%20meu%20caso?`}
                      >
                        Pedir Orientação IA
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
