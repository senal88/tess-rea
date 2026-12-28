import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { casesService, type CaseRecord, type CaseType, type CaseModality } from '@/services/cases'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  FolderKanban,
  Plus,
  ArrowRight,
  Loader2,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'sonner'

export default function ActiveCases() {
  const navigate = useNavigate()
  const [cases, setCases] = useState<CaseRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [openModal, setOpenModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Form states
  const [slug, setSlug] = useState('')
  const [type, setType] = useState<CaseType>('web')
  const [modality, setModality] = useState<CaseModality>('reconstrucao_limpa')
  const [objective, setObjective] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    document.title = 'Casos Ativos | Grupo TESS REA'
    loadCases()
  }, [])

  async function loadCases() {
    setLoading(true)
    try {
      const data = await casesService.listCases()
      setCases(data)
    } catch (err) {
      console.error('Erro ao listar casos:', err)
      toast.error('Não foi possível carregar os casos')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateCase(e: React.FormEvent) {
    e.preventDefault()
    if (!slug.trim() || !objective.trim()) {
      toast.error('Informe o identificador (slug) e o objetivo do caso')
      return
    }

    setSubmitting(true)
    try {
      const formattedSlug = slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9_-]/g, '-')

      const created = await casesService.createCase({
        slug: formattedSlug,
        type,
        modality,
        objective,
        notes,
      })

      toast.success(`Caso ${created.slug} criado com sucesso no estado ENTRADA!`)
      setOpenModal(false)
      // Limpa formulário
      setSlug('')
      setObjective('')
      setNotes('')
      // Recarrega e redireciona
      await loadCases()
      navigate(`/casos/${created.id}`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao criar caso'
      toast.error(`Falha: ${msg}`)
    } finally {
      setSubmitting(false)
    }
  }

  const stateColors: Record<string, string> = {
    ENTRADA: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/30',
    ANALISE_SUPERFICIAL: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
    DESCONSTRUCAO: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/30',
    MAPEAMENTO_ARQUITETURA:
      'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
    RECONSTRUCAO: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    VALIDACAO_PARIDADE: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/30',
    ENTREGA: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  }

  const modalityNames: Record<string, string> = {
    reconstrucao_limpa: 'Reconstrução Limpa (Clean Room)',
    extensao_compativel: 'Extensão Compatível',
    auditoria_seguranca: 'Auditoria de Segurança',
    migracao_legado: 'Migração de Legado',
  }

  const typeLabels: Record<string, string> = {
    web: 'Web / SPA',
    binario: 'Binário Nativo',
    dados: 'Protocolos & Dados',
    mobile: 'Mobile App',
    api: 'API / Gateway',
    offline: 'Offline / Hardware',
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
            <FolderKanban className="h-4 w-4" />
            <span>Gestão Operacional de Engenharia Reversa</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Casos Ativos de Engenharia Reversa (REA)
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl">
            Acompanhamento de casos em andamento: pipeline de estados, registro de evidências, gates
            W0–W7 / F0–F7 e repositório de URLs em 8 categorias.
          </p>
        </div>

        {/* Modal de Criação de Caso */}
        <Dialog open={openModal} onOpenChange={setOpenModal}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2 shadow-sm">
              <Plus className="h-4 w-4" />
              <span>Criar Novo Caso REA</span>
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-lg">
            <form onSubmit={handleCreateCase}>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span>Novo Caso de Engenharia Reversa</span>
                </DialogTitle>
                <DialogDescription>
                  Inicia um novo caso no estado inicial{' '}
                  <strong className="text-foreground">ENTRADA</strong> com a esteira de gates W e F
                  provisionada.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-4 text-xs sm:text-sm">
                <div className="space-y-1.5">
                  <Label htmlFor="case-slug">Identificador Único (Slug) *</Label>
                  <Input
                    id="case-slug"
                    placeholder="ex: rea-gateway-auth-2025"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    required
                  />
                  <span className="text-[11px] text-muted-foreground">
                    Apenas letras minúsculas, números e hífens.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="case-type">Tipo de Alvo *</Label>
                    <Select value={type} onValueChange={(val) => setType(val as CaseType)}>
                      <SelectTrigger id="case-type">
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="web">Web / SPA</SelectItem>
                        <SelectItem value="api">API / Gateway</SelectItem>
                        <SelectItem value="binario">Binário Nativo</SelectItem>
                        <SelectItem value="dados">Dados & Protocolo</SelectItem>
                        <SelectItem value="mobile">Mobile App</SelectItem>
                        <SelectItem value="offline">Offline / Firmware</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="case-modality">Modalidade Operacional *</Label>
                    <Select
                      value={modality}
                      onValueChange={(val) => setModality(val as CaseModality)}
                    >
                      <SelectTrigger id="case-modality">
                        <SelectValue placeholder="Selecione a modalidade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reconstrucao_limpa">Reconstrução Limpa</SelectItem>
                        <SelectItem value="extensao_compativel">Extensão Compatível</SelectItem>
                        <SelectItem value="auditoria_seguranca">Auditoria de Segurança</SelectItem>
                        <SelectItem value="migracao_legado">Migração de Legado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="case-objective">Objetivo Técnico do Caso *</Label>
                  <Textarea
                    id="case-objective"
                    placeholder="Descreva o que deve ser descoberto ou reconstruído (ex: Mapear contratos de autenticação e reconstruir endpoints com paridade)..."
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    className="min-h-[80px]"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="case-notes">Anotações Iniciais e Escopo (Opcional)</Label>
                  <Textarea
                    id="case-notes"
                    placeholder="Informações sobre ambiente de sandbox, hashes preliminares..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="min-h-[60px]"
                  />
                </div>

                <div className="rounded-md bg-emerald-500/10 p-2.5 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    Regra de Ouro ativada: O alvo permanecerá intocado em isolamento forense.
                  </span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpenModal(false)}
                  disabled={submitting}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {submitting ? 'Criando Caso…' : 'Criar Caso em ENTRADA'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Lista de Casos */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Carregando casos..." />
        </div>
      ) : cases.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold">Nenhum caso operacional registrado</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Crie seu primeiro caso de engenharia reversa para iniciar o pipeline de estados,
            registrar evidências e validar os gates W0–W7 / F0–F7.
          </p>
          <Button onClick={() => setOpenModal(true)} className="mt-2">
            <Plus className="mr-2 h-4 w-4" />
            <span>Criar Primeiro Caso</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {cases.map((c) => (
            <Card
              key={c.id}
              className="flex flex-col border-border hover:border-primary/50 transition-all shadow-xs"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <Badge
                    variant="outline"
                    className={`font-mono text-xs font-bold uppercase tracking-wider ${
                      stateColors[c.state] || ''
                    }`}
                  >
                    {c.state}
                  </Badge>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {typeLabels[c.type] || c.type}
                  </span>
                </div>

                <CardTitle className="text-lg font-bold font-mono tracking-tight text-foreground truncate">
                  {c.slug}
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground line-clamp-2 mt-1">
                  {c.objective}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3 text-xs flex-1 flex flex-col justify-between pt-0">
                <div className="space-y-2.5">
                  <div className="rounded-md bg-secondary/40 p-2.5 text-muted-foreground space-y-1">
                    <div>
                      <strong className="text-foreground">Modalidade: </strong>
                      <span>{modalityNames[c.modality] || c.modality}</span>
                    </div>
                    {c.current_stage && (
                      <div>
                        <strong className="text-foreground">Etapa Atual: </strong>
                        <span className="text-primary font-medium">{c.current_stage}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(c.created).toLocaleDateString('pt-BR')}</span>
                    </span>
                    <span className="font-mono text-[10px]">ID: {c.id.slice(0, 8)}...</span>
                  </div>
                </div>

                <div className="pt-3 border-t mt-2">
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link to={`/casos/${c.id}`} className="flex items-center justify-between">
                      <span>Abrir Detalhe & Pipeline</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
