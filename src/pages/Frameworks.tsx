import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { casesService, type CaseRecord } from '@/services/cases'
import {
  frameworksService,
  type FrameworkRecord,
  type FrameworkTargetType,
  type FrameworkModality,
} from '@/services/frameworks'
import { agentChatService } from '@/services/agentChat'
import { useAuth } from '@/context/AuthContext'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Sparkles,
  Loader2,
  Copy,
  Save,
  Trash2,
  FileText,
  Wand2,
  ExternalLink,
  Layers,
  ShieldCheck,
  Terminal,
  CheckCircle2,
  History,
  Link as LinkIcon,
  MessageSquare,
  Wrench,
  Globe,
  Code2,
  Youtube,
} from 'lucide-react'
import { toast } from 'sonner'

const MODALITY_VALUES: Record<string, true> = {
  reconstrucao_limpa: true,
  extensao_compativel: true,
  auditoria_seguranca: true,
  migracao_legado: true,
}

// Tipos de alvo que também existem como CaseType (para pré-preencher a partir do caso)
const CASE_TYPE_TARGET_VALUES: Record<string, true> = {
  web: true,
  binario: true,
  dados: true,
  offline: true,
}

const TARGET_TYPES: Array<{ value: FrameworkTargetType; label: string }> = [
  { value: 'web', label: 'Alvo Web / Full-stack (Esteira W)' },
  { value: 'binario', label: 'Binário / Firmware (Esteira F)' },
  { value: 'mobile', label: 'Aplicativo Mobile' },
  { value: 'api', label: 'API / Protocolo de Rede' },
  { value: 'dados', label: 'Base de Dados / Serialização' },
  { value: 'offline', label: 'Sistema Offline / Desktop' },
]

const MODALITIES: Array<{ value: FrameworkModality; label: string }> = [
  { value: 'reconstrucao_limpa', label: 'Reconstrução Limpa' },
  { value: 'extensao_compativel', label: 'Extensão Compatível' },
  { value: 'auditoria_seguranca', label: 'Auditoria de Segurança' },
  { value: 'migracao_legado', label: 'Migração de Legado' },
]

export default function Frameworks() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const caseParam = searchParams.get('case')

  const [cases, setCases] = useState<CaseRecord[]>([])
  const [selectedCaseId, setSelectedCaseId] = useState<string>(caseParam || '')
  const [title, setTitle] = useState('')
  const [targetType, setTargetType] = useState<FrameworkTargetType>('web')
  const [modality, setModality] = useState<FrameworkModality>('reconstrucao_limpa')
  const [trigger, setTrigger] = useState('')
  const [objective, setObjective] = useState('')
  const [extraContext, setExtraContext] = useState('')
  const [references, setReferences] = useState<string[]>([])
  const [loadingCases, setLoadingCases] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<string>('')
  const [resultTitle, setResultTitle] = useState('')
  const [savedId, setSavedId] = useState<string | null>(null)
  const [history, setHistory] = useState<FrameworkRecord[]>([])

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) || null,
    [cases, selectedCaseId],
  )

  useEffect(() => {
    document.title = 'Gerar Framework | Grupo TESS REA'
  }, [])

  useEffect(() => {
    loadCases()
    loadHistory()
  }, [])

  async function loadCases() {
    try {
      const list = await casesService.listCases()
      setCases(list)
    } catch (err) {
      console.error('Erro ao carregar casos:', err)
      toast.error('Falha ao carregar a lista de casos')
    } finally {
      setLoadingCases(false)
    }
  }

  async function loadHistory() {
    try {
      const list = await frameworksService.listAll()
      setHistory(list)
    } catch (err) {
      console.error('Erro ao carregar histórico de frameworks:', err)
    }
  }

  // Quando um caso é escolhido, pré-preenche o contexto com os dados do caso
  useEffect(() => {
    if (!selectedCase) return
    if (!title) setTitle(`Framework REA — ${selectedCase.slug}`)
    if (!objective) setObjective(selectedCase.objective || '')
    setTargetType(
      CASE_TYPE_TARGET_VALUES[selectedCase.type]
        ? (selectedCase.type as FrameworkTargetType)
        : 'web',
    )
    setModality(
      selectedCase.modality in MODALITY_VALUES
        ? (selectedCase.modality as FrameworkModality)
        : 'reconstrucao_limpa',
    )
  }, [selectedCase?.id])

  // Carrega as URLs de referência salvas no caso selecionado
  useEffect(() => {
    if (!selectedCaseId) {
      setReferences([])
      return
    }
    casesService
      .listReferences(selectedCaseId)
      .then((refs) => setReferences(refs.map((r) => `${r.title || r.url}: ${r.url}`)))
      .catch(() => setReferences([]))
  }, [selectedCaseId])

  function buildPrompt() {
    const parts: string[] = []
    parts.push(`Título desejado: ${title || 'Framework de Engenharia Reversa'}`)
    parts.push(`Tipo de alvo: ${TARGET_TYPES.find((t) => t.value === targetType)?.label}`)
    parts.push(`Modalidade: ${MODALITIES.find((m) => m.value === modality)?.label}`)
    if (trigger.trim()) parts.push(`Gatilho de quando usar: ${trigger.trim()}`)
    if (objective.trim()) parts.push(`Objetivo da engenharia reversa: ${objective.trim()}`)
    if (extraContext.trim()) parts.push(`Contexto adicional: ${extraContext.trim()}`)
    if (references.length > 0) {
      parts.push(`URLs de referência já salvas no caso:\n- ${references.join('\n- ')}`)
    }
    return parts.join('\n')
  }

  async function handleGenerate(e?: React.FormEvent) {
    e?.preventDefault()
    if (generating) return
    if (!objective.trim()) {
      toast.error('Descreva o objetivo do alvo da engenharia reversa antes de gerar')
      return
    }

    setGenerating(true)
    setResult('')
    setSavedId(null)
    setResultTitle(title || `Framework REA — ${new Date().toLocaleString('pt-BR')}`)

    try {
      const res = await agentChatService.sendMessageSync(buildPrompt(), null, 'framework')
      const content =
        (res as { content?: string })?.content || 'O agente não retornou conteúdo. Tente novamente.'
      setResult(content)
      await loadHistory()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Falha na geração'
      toast.error(`Erro ao gerar framework: ${msg}`)
    } finally {
      setGenerating(false)
    }
  }

  async function handleSave() {
    if (!result.trim() || saving) return
    if (!selectedCaseId) {
      toast.error('Selecione um caso para salvar o framework')
      return
    }
    setSaving(true)
    try {
      const record = await frameworksService.create({
        title: resultTitle || `Framework REA — ${new Date().toLocaleString('pt-BR')}`,
        target_type: targetType,
        modality,
        trigger: trigger.trim(),
        objective: objective.trim(),
        content: result,
        case_id: selectedCaseId,
        created_by: user?.id || '',
      })
      setSavedId(record.id)
      toast.success('Framework salvo no caso!')
      await loadHistory()
    } catch (err) {
      console.error('Erro ao salvar framework:', err)
      toast.error('Falha ao salvar o framework no caso')
    } finally {
      setSaving(false)
    }
  }

  async function handleCopy() {
    if (!result.trim()) return
    try {
      await navigator.clipboard.writeText(result)
      toast.success('Framework copiado para a área de transferência!')
    } catch {
      toast.error('Não foi possível copiar automaticamente')
    }
  }

  async function handleDelete(fwId: string) {
    try {
      await frameworksService.remove(fwId)
      setHistory((h) => h.filter((f) => f.id !== fwId))
      if (savedId === fwId) setSavedId(null)
      toast.success('Framework removido do histórico')
    } catch {
      toast.error('Falha ao remover framework')
    }
  }

  function handleOpenSaved(fw: FrameworkRecord) {
    setResult(fw.content)
    setResultTitle(fw.title)
    setSavedId(fw.id)
    if (fw.case_id) setSelectedCaseId(fw.case_id)
  }

  const activeCount = history.length

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Cabeçalho */}
      <div className="border-b pb-4 space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
          <Wand2 className="h-4 w-4" />
          <span>Modo Dedicado — Agente Engenheiro de Prompts TESS</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Gerar Framework
        </h1>
        <p className="text-muted-foreground text-xs sm:text-sm max-w-2xl">
          Descreva o alvo da engenharia reversa e o agente nativo TESS gera um framework completo no
          padrão do documento institucional: etapas, gates W0–W7 / F0–F7, critérios de aceite e a
          regra de ouro de nunca editar o alvo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna esquerda: Formulário de contexto */}
        <Card className="border-border lg:col-span-1">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              Contexto do Alvo
            </CardTitle>
            <CardDescription className="text-[11px]">
              Vincule a um caso existente para herdar tipo, modalidade e URLs de referência.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <form onSubmit={handleGenerate} className="space-y-3 text-xs sm:text-sm">
              <div className="space-y-1">
                <Label htmlFor="fw-case">Caso vinculado</Label>
                <Select
                  value={selectedCaseId || undefined}
                  onValueChange={(v) => setSelectedCaseId(v)}
                >
                  <SelectTrigger id="fw-case">
                    <SelectValue
                      placeholder={loadingCases ? 'Carregando casos…' : 'Nenhum (contexto novo)'}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Nenhum — contexto novo</SelectItem>
                    {cases.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.slug} ({c.state})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="fw-title">Título do framework</Label>
                <Input
                  id="fw-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Framework de RE de Bundle Web Minificado"
                  autoComplete="off"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="fw-target">Tipo de alvo</Label>
                <Select
                  value={targetType}
                  onValueChange={(v) => setTargetType(v as FrameworkTargetType)}
                >
                  <SelectTrigger id="fw-target">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TARGET_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="fw-modality">Modalidade</Label>
                <Select value={modality} onValueChange={(v) => setModality(v as FrameworkModality)}>
                  <SelectTrigger id="fw-modality">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MODALITIES.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="fw-trigger">Gatilho (quando usar)</Label>
                <Input
                  id="fw-trigger"
                  value={trigger}
                  onChange={(e) => setTrigger(e.target.value)}
                  placeholder="Ex: Cliente reporta app legado sem código-fonte"
                  autoComplete="off"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="fw-objective">Objetivo do alvo *</Label>
                <Textarea
                  id="fw-objective"
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="Descreva o que precisa ser descoberto, reconstruído ou verificado..."
                  className="min-h-[80px]"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="fw-context">Contexto adicional</Label>
                <Textarea
                  id="fw-context"
                  value={extraContext}
                  onChange={(e) => setExtraContext(e.target.value)}
                  placeholder="Limitações, ambiente, ferramentas disponíveis..."
                  className="min-h-[60px]"
                />
              </div>

              {references.length > 0 && (
                <div className="rounded-md border border-border bg-secondary/40 p-2.5 space-y-1">
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <LinkIcon className="h-3 w-3 text-primary" />
                    URLs do caso ({references.length})
                  </span>
                  <p className="text-[11px] text-muted-foreground line-clamp-3">
                    {references.slice(0, 3).join(' · ')}
                    {references.length > 3 ? ' …' : ''}
                  </p>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={generating}>
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Gerando framework…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Gerar Framework com o Agente
                  </>
                )}
              </Button>
              <p className="text-[11px] text-muted-foreground text-center">
                Usa o mesmo agente nativo do chat, em modo dedicado “engenheiro de prompts”.
              </p>
            </form>
          </CardContent>
        </Card>

        {/* Coluna central: Resultado */}
        <Card className="border-border lg:col-span-2 flex flex-col min-h-[500px]">
          <CardHeader className="p-4 border-b flex flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary shrink-0">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <CardTitle className="text-sm font-bold truncate">
                  {resultTitle || 'Framework gerado'}
                </CardTitle>
                <CardDescription className="text-[11px]">
                  Etapas · Gates W/F · Critérios · Comandos
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {savedId && (
                <Badge
                  variant="outline"
                  className="text-[10px] border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Salvo
                </Badge>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopy}
                disabled={!result}
                aria-label="Copiar framework completo"
              >
                <Copy className="h-3.5 w-3.5" />
                Copiar
              </Button>
              <Button
                type="button"
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={!result || saving || !selectedCaseId}
                aria-label="Salvar framework no caso"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Salvar no caso
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto p-4">
            {generating ? (
              <div className="flex flex-col h-full items-center justify-center gap-3 text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <p className="text-xs">
                  O engenheiro de prompts TESS está montando etapas, gates e critérios…
                </p>
              </div>
            ) : result ? (
              <pre className="whitespace-pre-wrap text-xs sm:text-sm leading-relaxed font-mono text-foreground">
                {result}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3 text-muted-foreground py-8">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                  <Wand2 className="h-8 w-8" />
                </div>
                <div className="space-y-1 max-w-md">
                  <h3 className="font-bold text-foreground text-sm">
                    Nenhum framework gerado ainda
                  </h3>
                  <p className="text-xs">
                    Preencha o contexto à esquerda e clique em “Gerar Framework”. O resultado sai no
                    padrão TESS: etapas do pipeline, gates com critérios de aceite e a regra de ouro
                    preservada.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Histórico */}
      <Card className="border-border">
        <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            Frameworks Salvos
          </CardTitle>
          <Badge variant="secondary" className="text-[10px]">
            {activeCount}
          </Badge>
        </CardHeader>
        <CardContent className="p-3">
          {history.length === 0 ? (
            <p className="text-xs text-muted-foreground italic py-3 text-center">
              Nenhum framework salvo ainda. Gere um framework e salve-o no caso para vê-lo aqui.
            </p>
          ) : (
            <div className="space-y-2">
              {history.map((fw) => (
                <div
                  key={fw.id}
                  className="rounded-lg border border-border p-3 flex flex-col sm:flex-row sm:items-center gap-2 justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">{fw.title}</p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <Badge variant="secondary" className="text-[10px] font-mono">
                        {fw.target_type}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        {fw.modality.replace('_', ' ')}
                      </Badge>
                      {fw.expand?.case_id && (
                        <Badge variant="outline" className="text-[10px] font-mono text-primary">
                          {fw.expand.case_id.slug}
                        </Badge>
                      )}
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(fw.created).toLocaleString('pt-BR')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleOpenSaved(fw)}
                    >
                      Abrir
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(fw.id)}
                      aria-label={`Remover framework ${fw.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rodapé com links úteis */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Quer conversar livremente sobre o framework?</span>
        <Button asChild variant="ghost" size="sm" className="h-7 text-xs">
          <Link to="/chat-agente" className="flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            Abrir chat geral
          </Link>
        </Button>
        {selectedCase && (
          <Button asChild variant="ghost" size="sm" className="h-7 text-xs">
            <Link to={`/casos/${selectedCase.id}`} className="flex items-center gap-1.5">
              <ExternalLink className="h-3.5 w-3.5" />
              Ver caso {selectedCase.slug}
            </Link>
          </Button>
        )}
      </div>
    </div>
  )
}
