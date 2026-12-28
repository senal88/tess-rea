import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  casesService,
  CASE_STATES,
  type CaseRecord,
  type CaseState,
  type EvidenceRecord,
  type GateRecord,
  type CaseReferenceRecord,
  type ReferenceCategory,
} from '@/services/cases'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Circle,
  Plus,
  ExternalLink,
  Trash2,
  FileText,
  BookmarkCheck,
  Link as LinkIcon,
  Loader2,
  Terminal,
  Bot,
  Wrench,
  Globe,
  Youtube,
  Layers,
  Code2,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import { Wand2 } from 'lucide-react'
import { CaseFrameworks } from '@/components/CaseFrameworks'
import type { FrameworkRecord } from '@/services/frameworks'

export default function CaseDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [caseItem, setCaseItem] = useState<CaseRecord | null>(null)
  const [evidences, setEvidences] = useState<EvidenceRecord[]>([])
  const [gates, setGates] = useState<GateRecord[]>([])
  const [references, setReferences] = useState<CaseReferenceRecord[]>([])
  const [frameworks, setFrameworks] = useState<FrameworkRecord[]>([])
  const [loading, setLoading] = useState(true)

  // Dialogs
  const [openEvidenceDialog, setOpenEvidenceDialog] = useState(false)
  const [openRefDialog, setOpenRefDialog] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Evidence Form
  const [evidenceStage, setEvidenceStage] = useState('')
  const [evidenceDesc, setEvidenceDesc] = useState('')
  const [evidenceRef, setEvidenceRef] = useState('')
  const [evidenceResult, setEvidenceResult] = useState('')
  const [evidenceTool, setEvidenceTool] = useState('')

  // Reference Form
  const [refCategory, setRefCategory] = useState<ReferenceCategory>('frontend')
  const [refTitle, setRefTitle] = useState('')
  const [refUrl, setRefUrl] = useState('')
  const [refNotes, setRefNotes] = useState('')

  useEffect(() => {
    if (id) {
      loadCaseData(id)
    }
  }, [id])

  async function loadCaseData(caseId: string) {
    setLoading(true)
    try {
      const c = await casesService.getCaseById(caseId)
      setCaseItem(c)
      document.title = `Caso: ${c.slug} | Grupo TESS REA`

      const [evList, gList, refList] = await Promise.all([
        casesService.listEvidences(caseId),
        casesService.listGates(caseId),
        casesService.listReferences(caseId),
      ])

      setEvidences(evList)
      setGates(gList)
      setReferences(refList)
    } catch (err) {
      console.error('Erro ao carregar dados do caso:', err)
      toast.error('Não foi possível carregar os detalhes do caso')
    } finally {
      setLoading(false)
    }
  }

  async function handleAdvanceState(newState: CaseState) {
    if (!caseItem) return
    try {
      const updated = await casesService.updateState(
        caseItem.id,
        newState,
        `Etapa avançada para: ${newState}`,
      )
      setCaseItem(updated)
      toast.success(`Estado do caso avançado para: ${newState}`)
    } catch (err) {
      toast.error('Falha ao atualizar estado do caso')
    }
  }

  async function handleAddEvidence(e: React.FormEvent) {
    e.preventDefault()
    if (!caseItem || !evidenceStage || !evidenceDesc) {
      toast.error('Preencha a etapa e a descrição da evidência')
      return
    }

    setSubmitting(true)
    try {
      const newEv = await casesService.addEvidence({
        case_id: caseItem.id,
        stage: evidenceStage,
        description: evidenceDesc,
        reference: evidenceRef,
        result: evidenceResult,
        tool_used: evidenceTool,
      })

      setEvidences([newEv, ...evidences])
      toast.success('Evidência registrada com sucesso no dossiê!')
      setOpenEvidenceDialog(false)
      setEvidenceStage('')
      setEvidenceDesc('')
      setEvidenceRef('')
      setEvidenceResult('')
      setEvidenceTool('')
    } catch (err) {
      toast.error('Erro ao registrar evidência')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAddReference(e: React.FormEvent) {
    e.preventDefault()
    if (!caseItem || !refUrl) {
      toast.error('Informe a URL de referência')
      return
    }

    setSubmitting(true)
    try {
      const newRef = await casesService.addReference({
        case_id: caseItem.id,
        category: refCategory,
        title: refTitle || refCategory,
        url: refUrl,
        notes: refNotes,
      })

      setReferences([newRef, ...references])
      toast.success('URL de referência salva na categoria!')
      setOpenRefDialog(false)
      setRefTitle('')
      setRefUrl('')
      setRefNotes('')
    } catch (err) {
      toast.error('Erro ao salvar URL de referência')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDeleteReference(refId: string) {
    try {
      await casesService.deleteReference(refId)
      setReferences(references.filter((r) => r.id !== refId))
      toast.success('Referência removida')
    } catch {
      toast.error('Falha ao excluir referência')
    }
  }

  async function handleToggleGate(gate: GateRecord) {
    try {
      const updated = await casesService.toggleGate(gate.id, !gate.completed)
      setGates(gates.map((g) => (g.id === gate.id ? updated : g)))
      toast.success(
        `Gate ${gate.gate_code} marcado como ${!gate.completed ? 'concluído' : 'pendente'}`,
      )
    } catch {
      toast.error('Erro ao atualizar status do gate')
    }
  }

  const categoryLabels: Record<ReferenceCategory, { label: string; icon: typeof Globe }> = {
    frontend: { label: 'Frontend & Web', icon: Globe },
    ui_ux: { label: 'UI/UX & Design Tokens', icon: Layers },
    backend: { label: 'Backend & Arquitetura', icon: Terminal },
    apis_externas: { label: 'APIs Externas & Contratos', icon: Code2 },
    skills: { label: 'Skills & Metodologias', icon: Wrench },
    features: { label: 'Features & Requisitos', icon: Sparkles },
    youtube: { label: 'Vídeos do YouTube', icon: Youtube },
    outras_fontes: { label: 'Outras Fontes de RE', icon: LinkIcon },
  }

  const currentStateIndex = caseItem ? CASE_STATES.indexOf(caseItem.state) : 0

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Carregando caso..." />
      </div>
    )
  }

  if (!caseItem) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <h2 className="text-xl font-bold">Caso não encontrado</h2>
        <Button asChild>
          <Link to="/casos-ativos">Voltar para Casos Ativos</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Bar com Navegação */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link
              to="/casos-ativos"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Voltar aos Casos</span>
            </Link>
          </Button>
          <span className="text-muted-foreground">/</span>
          <span className="font-mono text-sm font-bold text-foreground">{caseItem.slug}</span>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link
              to={`/chat-agente?ask=Estou%20no%20caso%20${caseItem.slug}%20em%20estado%20${caseItem.state}.%20Quais%20são%20as%20recomendações%20e%20próximos%20passos?`}
              className="flex items-center gap-1.5 text-xs"
            >
              <Bot className="h-3.5 w-3.5 text-primary" />
              <span>Orientar com Agente IA</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Cabeçalho do Caso e Regra de Ouro */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="font-mono text-xs uppercase font-bold text-primary border-primary/30"
              >
                {caseItem.state}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Tipo: {caseItem.type.toUpperCase()}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Modalidade: {caseItem.modality.replace('_', ' ')}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono text-foreground mt-2">
              {caseItem.slug}
            </h1>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              {caseItem.objective}
            </p>
          </div>

          {/* Seletor de Estado (Pipeline) */}
          <div className="flex flex-col items-end gap-2">
            <Label htmlFor="advance-state" className="text-xs text-muted-foreground">
              Avançar Estado do Pipeline:
            </Label>
            <div className="flex items-center gap-2">
              <Select
                value={caseItem.state}
                onValueChange={(val) => handleAdvanceState(val as CaseState)}
              >
                <SelectTrigger
                  id="advance-state"
                  className="w-[210px] text-xs font-mono font-semibold"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CASE_STATES.map((st) => (
                    <SelectItem key={st} value={st} className="font-mono text-xs">
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Régua Visual do Pipeline de Estados */}
        <div className="pt-4 border-t space-y-2">
          <span className="text-xs font-semibold text-muted-foreground">
            Pipeline de Estados REA:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {CASE_STATES.map((st, idx) => {
              const isCurrent = st === caseItem.state
              const isPassed = idx < currentStateIndex
              return (
                <button
                  type="button"
                  key={st}
                  onClick={() => handleAdvanceState(st)}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    isCurrent
                      ? 'border-primary bg-primary/10 text-primary font-bold shadow-xs'
                      : isPassed
                        ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300'
                        : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span>E{idx + 1}</span>
                    {isPassed && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                  </div>
                  <span className="text-[11px] font-mono block truncate">{st}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Tabs: Evidências, Gates W/F, e URLs de Referência */}
      <Tabs defaultValue="evidencias" className="w-full space-y-6">
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
          <TabsTrigger value="evidencias" className="text-xs sm:text-sm flex items-center gap-1.5">
            <FileText className="h-4 w-4" />
            <span>Evidências ({evidences.length})</span>
          </TabsTrigger>
          <TabsTrigger value="gates" className="text-xs sm:text-sm flex items-center gap-1.5">
            <BookmarkCheck className="h-4 w-4" />
            <span>
              Gates W & F ({gates.filter((g) => g.completed).length}/{gates.length})
            </span>
          </TabsTrigger>
          <TabsTrigger value="referencias" className="text-xs sm:text-sm flex items-center gap-1.5">
            <LinkIcon className="h-4 w-4" />
            <span>URLs de Ref. ({references.length})</span>
          </TabsTrigger>
          <TabsTrigger value="frameworks" className="text-xs sm:text-sm flex items-center gap-1.5">
            <Wand2 className="h-4 w-4" />
            <span>Frameworks ({frameworks.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* ABA 4: FRAMEWORKS GERADOS PELO AGENTE */}
        <TabsContent value="frameworks" className="space-y-4">
          <CaseFrameworks caseId={id!} onCountChange={setFrameworks} />
        </TabsContent>

        {/* ABA 1: EVIDÊNCIAS E EVENTOS */}
        <TabsContent value="evidencias" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Registro de Evidências e Eventos
              </h2>
              <p className="text-xs text-muted-foreground">
                Documente cada passo do processo com ferramenta utilizada, referência e resultado.
              </p>
            </div>

            <Dialog open={openEvidenceDialog} onOpenChange={setOpenEvidenceDialog}>
              <DialogTrigger asChild>
                <Button size="sm" className="flex items-center gap-1.5">
                  <Plus className="h-4 w-4" />
                  <span>Registrar Evidência</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <form onSubmit={handleAddEvidence}>
                  <DialogHeader>
                    <DialogTitle>Registrar Nova Evidência</DialogTitle>
                    <DialogDescription>
                      Adicione um artefato, captura ou log com método e resultado obtido.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-3 py-3 text-xs sm:text-sm">
                    <div className="space-y-1">
                      <Label htmlFor="ev-stage">Etapa / Fase *</Label>
                      <Input
                        id="ev-stage"
                        placeholder="Ex: W1 - Análise de Tráfego HTTP"
                        value={evidenceStage}
                        onChange={(e) => setEvidenceStage(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="ev-desc">Descrição do Evento ou Evidência *</Label>
                      <Textarea
                        id="ev-desc"
                        placeholder="Descreva o que foi descoberto, interceptado ou descompilado..."
                        value={evidenceDesc}
                        onChange={(e) => setEvidenceDesc(e.target.value)}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label htmlFor="ev-tool">Ferramenta Utilizada</Label>
                        <Input
                          id="ev-tool"
                          placeholder="Ex: mitmproxy / Ghidra"
                          value={evidenceTool}
                          onChange={(e) => setEvidenceTool(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="ev-ref">Identificador de Ref / Hash</Label>
                        <Input
                          id="ev-ref"
                          placeholder="Ex: EVID-002.har / SHA256"
                          value={evidenceRef}
                          onChange={(e) => setEvidenceRef(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="ev-result">Resultado / Conclusão Técnica</Label>
                      <Input
                        id="ev-result"
                        placeholder="Ex: Mapeados 12 endpoints REST com sucesso"
                        value={evidenceResult}
                        onChange={(e) => setEvidenceResult(e.target.value)}
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setOpenEvidenceDialog(false)}
                      disabled={submitting}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? 'Salvando…' : 'Salvar Evidência'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {evidences.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              Nenhuma evidência registrada para este caso. Clique em &ldquo;Registrar
              Evidência&rdquo; para adicionar o primeiro registro do dossiê.
            </div>
          ) : (
            <div className="space-y-3">
              {evidences.map((ev) => (
                <Card key={ev.id} className="border-border">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="font-mono text-xs">
                        {ev.stage}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(ev.created).toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <CardTitle className="text-sm font-semibold mt-1">{ev.description}</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 text-xs space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-muted-foreground">
                      {ev.tool_used && (
                        <div>
                          <strong className="text-foreground">Ferramenta: </strong>
                          <span>{ev.tool_used}</span>
                        </div>
                      )}
                      {ev.reference && (
                        <div>
                          <strong className="text-foreground">Referência: </strong>
                          <span className="font-mono">{ev.reference}</span>
                        </div>
                      )}
                      {ev.result && (
                        <div>
                          <strong className="text-foreground">Resultado: </strong>
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            {ev.result}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ABA 2: GATES W0-W7 E F0-F7 */}
        <TabsContent value="gates" className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">Marcação de Gates de Aceite</h2>
            <p className="text-xs text-muted-foreground">
              Marque os gates W (Web) e F (Firmware) conforme os critérios forem validados.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gates.map((g) => (
              <Card
                key={g.id}
                className={`border transition-colors ${
                  g.completed ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-border bg-card'
                }`}
              >
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                        {g.gate_code}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        Esteira {g.track}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      variant={g.completed ? 'default' : 'outline'}
                      size="sm"
                      className={`h-7 text-xs ${g.completed ? 'bg-emerald-600 hover:bg-emerald-700' : ''}`}
                      onClick={() => handleToggleGate(g)}
                      aria-label={`Marcar gate ${g.gate_code}`}
                    >
                      {g.completed ? (
                        <span className="flex items-center gap-1 text-white">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Concluído
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Circle className="h-3.5 w-3.5" /> Pendente
                        </span>
                      )}
                    </Button>
                  </div>
                  <CardTitle className="text-sm font-bold mt-1.5">{g.name}</CardTitle>
                </CardHeader>

                <CardContent className="p-4 pt-0 text-xs space-y-2">
                  <div className="rounded-md bg-secondary/50 p-2.5">
                    <span className="font-semibold text-foreground block mb-0.5">
                      Critério de Aceite:
                    </span>
                    <p className="text-muted-foreground">{g.acceptance_criteria}</p>
                  </div>

                  {g.completed && g.completed_at && (
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                      ✓ Aprovado em {new Date(g.completed_at).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ABA 3: URLs DE REFERÊNCIA NAS 8 CATEGORIAS */}
        <TabsContent value="referencias" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                URLs de Referência (8 Categorias Obrigatórias)
              </h2>
              <p className="text-xs text-muted-foreground">
                Frontend, UI/UX, Backend, APIs Externas, Skills, Features, Vídeos do YouTube e
                Outras Fontes.
              </p>
            </div>

            <Dialog open={openRefDialog} onOpenChange={setOpenRefDialog}>
              <DialogTrigger asChild>
                <Button size="sm" className="flex items-center gap-1.5">
                  <Plus className="h-4 w-4" />
                  <span>Adicionar URL</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <form onSubmit={handleAddReference}>
                  <DialogHeader>
                    <DialogTitle>Adicionar URL de Referência</DialogTitle>
                    <DialogDescription>
                      Classifique a fonte de referência em uma das 8 categorias técnicas.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-3 py-3 text-xs sm:text-sm">
                    <div className="space-y-1">
                      <Label htmlFor="ref-category">Categoria *</Label>
                      <Select
                        value={refCategory}
                        onValueChange={(val) => setRefCategory(val as ReferenceCategory)}
                      >
                        <SelectTrigger id="ref-category">
                          <SelectValue placeholder="Selecione a categoria" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="frontend">1. Frontend & Web</SelectItem>
                          <SelectItem value="ui_ux">2. UI/UX & Design Tokens</SelectItem>
                          <SelectItem value="backend">3. Backend & Arquitetura</SelectItem>
                          <SelectItem value="apis_externas">
                            4. APIs Externas & Contratos
                          </SelectItem>
                          <SelectItem value="skills">5. Skills & Metodologias</SelectItem>
                          <SelectItem value="features">6. Features & Requisitos</SelectItem>
                          <SelectItem value="youtube">7. Vídeos do YouTube</SelectItem>
                          <SelectItem value="outras_fontes">8. Outras Fontes de RE</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="ref-title">Título / Nome da Referência</Label>
                      <Input
                        id="ref-title"
                        placeholder="Ex: Documentação de AST e Bundles"
                        value={refTitle}
                        onChange={(e) => setRefTitle(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="ref-url">URL Completa *</Label>
                      <Input
                        id="ref-url"
                        type="url"
                        placeholder="https://..."
                        value={refUrl}
                        onChange={(e) => setRefUrl(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="ref-notes">Observações e Contexto</Label>
                      <Textarea
                        id="ref-notes"
                        placeholder="Como esta referência apoia a reconstrução do caso..."
                        value={refNotes}
                        onChange={(e) => setRefNotes(e.target.value)}
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setOpenRefDialog(false)}
                      disabled={submitting}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? 'Salvando…' : 'Salvar Referência'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Grid das 8 Categorias */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(Object.keys(categoryLabels) as ReferenceCategory[]).map((catKey) => {
              const catInfo = categoryLabels[catKey]
              const Icon = catInfo.icon
              const catRefs = references.filter((r) => r.category === catKey)

              return (
                <Card key={catKey} className="border-border flex flex-col justify-between">
                  <CardHeader className="p-3 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <CardTitle className="text-xs font-bold leading-tight">
                        {catInfo.label}
                      </CardTitle>
                    </div>
                  </CardHeader>

                  <CardContent className="p-3 pt-0 text-xs flex-1 flex flex-col justify-between space-y-2">
                    {catRefs.length === 0 ? (
                      <p className="text-[11px] text-muted-foreground italic py-2">
                        Nenhuma URL cadastrada.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {catRefs.map((r) => (
                          <div
                            key={r.id}
                            className="p-2 rounded bg-secondary/40 border border-border/50 space-y-1"
                          >
                            <div className="flex items-start justify-between gap-1">
                              <a
                                href={r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-primary hover:underline flex items-center gap-1 truncate text-xs"
                              >
                                <span>{r.title || r.url}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-5 w-5 text-muted-foreground hover:text-destructive"
                                onClick={() => handleDeleteReference(r.id)}
                                aria-label="Remover referência"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                            {r.notes && (
                              <p className="text-[11px] text-muted-foreground line-clamp-2">
                                {r.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-full text-[11px] h-7 text-primary"
                      onClick={() => {
                        setRefCategory(catKey)
                        setOpenRefDialog(true)
                      }}
                    >
                      <Plus className="mr-1 h-3 w-3" /> Adicionar nesta categoria
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
