import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  casesService,
  type CaseRecord,
  type GateRecord,
  type ChecklistItemRecord,
} from '@/services/cases'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Layers,
  Terminal,
  Copy,
  Check,
  ShieldCheck,
  FolderKanban,
  FileCheck2,
  Loader2,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'
import { toast } from 'sonner'

export default function Dashboard() {
  const [cases, setCases] = useState<CaseRecord[]>([])
  const [gates, setGates] = useState<GateRecord[]>([])
  const [checklist, setChecklist] = useState<ChecklistItemRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  useEffect(() => {
    document.title = 'Dashboard & Cheat-Sheet | Grupo TESS REA'
    loadDashboardData()
  }, [])

  async function loadDashboardData() {
    setLoading(true)
    try {
      const [casesList, gatesList, checkList] = await Promise.all([
        casesService.listCases(),
        casesService.listGates(),
        casesService.listChecklist(),
      ])

      setCases(casesList)
      setGates(gatesList)
      setChecklist(checkList)
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err)
      toast.error('Erro ao carregar dados do dashboard')
    } finally {
      setLoading(false)
    }
  }

  async function handleToggleChecklistItem(item: ChecklistItemRecord) {
    try {
      const updated = await casesService.toggleChecklistItem(item.id, !item.completed)
      setChecklist(checklist.map((c) => (c.id === item.id ? updated : c)))
      toast.success(
        `Item ${item.item_code} marcado como ${!item.completed ? 'concluído' : 'pendente'}`,
      )
    } catch {
      toast.error('Erro ao atualizar item de checklist')
    }
  }

  function handleCopyCheat(command: string, idx: number) {
    navigator.clipboard.writeText(command)
    setCopiedIndex(idx)
    toast.success('Comando copiado para a área de transferência!')
    setTimeout(() => {
      setCopiedIndex(null)
    }, 2000)
  }

  // Estatísticas de Casos por Estado
  const stateCounts: Record<string, number> = {
    ENTRADA: 0,
    ANALISE_SUPERFICIAL: 0,
    DESCONSTRUCAO: 0,
    MAPEAMENTO_ARQUITETURA: 0,
    RECONSTRUCAO: 0,
    VALIDACAO_PARIDADE: 0,
    ENTREGA: 0,
  }

  cases.forEach((c) => {
    if (stateCounts[c.state] !== undefined) {
      stateCounts[c.state]++
    }
  })

  const completedGatesCount = gates.filter((g) => g.completed).length
  const totalGatesCount = gates.length
  const gatePercentage =
    totalGatesCount > 0 ? Math.round((completedGatesCount / totalGatesCount) * 100) : 0

  const completedChecklistCount = checklist.filter((c) => c.completed).length
  const totalChecklistCount = checklist.length
  const checklistPercentage =
    totalChecklistCount > 0 ? Math.round((completedChecklistCount / totalChecklistCount) * 100) : 0

  const cheatSheetCommands = [
    {
      category: '1. Integridade & Hash',
      title: 'Gerar Hash SHA-256 de Alvo Imutável',
      cmd: 'sha256sum target_bundle.js > SHA256SUMS.txt && chmod 444 target_bundle.js',
      desc: 'Garante o carimbo de integridade e congela permissão em modo de leitura estrita.',
    },
    {
      category: '2. Extração de Sourcemaps',
      title: 'Desempacotar Árvore de Módulos SPA',
      cmd: 'npx source-map-explorer main.bundle.js --json ast_tree.json',
      desc: 'Mapeia componentes e stores originais sem alterar o bundle do alvo.',
    },
    {
      category: '3. Interceptação HTTP',
      title: 'Subir Proxy Silencioso para Captura de HAR',
      cmd: 'mitmproxy -p 8080 --set block_global=false -w session_capture.mitm',
      desc: 'Grava tráfego bidirecional completo em ambiente controlado de homologação.',
    },
    {
      category: '4. Triage de Binários',
      title: 'Extração de Strings e Cabeçalhos ELF/PE',
      cmd: 'rabin2 -I target.bin && rabin2 -zz target.bin | grep -E "http|api|token"',
      desc: 'Identifica endpoints e chaves estáticas usando Radare2.',
    },
    {
      category: '5. Descompilação Headless',
      title: 'Análise Automatizada no Ghidra',
      cmd: 'analyzeHeadless /tmp/ghidra_proj ProjectName -import target.bin -postScript DecompileAll.java',
      desc: 'Gera pseudocódigo C estruturado em lote sem carregar interface pesada.',
    },
    {
      category: '6. Validação de Paridade',
      title: 'Diff de Payloads JSON com Tolerância Zero',
      cmd: 'diff -u <(jq -S . expected_resp.json) <(jq -S . clean_room_resp.json)',
      desc: 'Verifica equivalência exata de atributos e regras de cálculo.',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
            <BarChart3 className="h-4 w-4" />
            <span>Visão Consolidada de Operações TESS</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Dashboard Operacional & Checklist de Aceite
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl">
            Métricas de casos por estado, progresso de gates W/F, cheat-sheet de comandos frequentes
            e checklist institucional final de aceite TESS.
          </p>
        </div>

        <Button asChild>
          <Link to="/casos-ativos" className="flex items-center gap-1.5">
            <FolderKanban className="h-4 w-4" />
            <span>Ver Todos os Casos ({cases.length})</span>
          </Link>
        </Button>
      </div>

      {/* Cards de Métricas Principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-xs">Casos Registrados</CardDescription>
            <CardTitle className="text-2xl font-extrabold">{cases.length}</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 text-xs text-muted-foreground">
            <span>Operações ativas de engenharia reversa</span>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-xs">Gates W & F Concluídos</CardDescription>
            <CardTitle className="text-2xl font-extrabold text-primary">
              {completedGatesCount} / {totalGatesCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 text-xs text-muted-foreground flex items-center justify-between">
            <span>Progresso global de validação</span>
            <span className="font-bold text-foreground">{gatePercentage}%</span>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-xs">Checklist de Aceite TESS</CardDescription>
            <CardTitle className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {completedChecklistCount} / {totalChecklistCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 text-xs text-muted-foreground flex items-center justify-between">
            <span>Itens formais homologados</span>
            <span className="font-bold text-foreground">{checklistPercentage}%</span>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="p-4 pb-2">
            <CardDescription className="text-xs">Regra de Ouro TESS</CardDescription>
            <CardTitle className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <ShieldCheck className="h-6 w-6" />
              <span>100%</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 text-xs text-muted-foreground">
            <span>Alvos intocados em isolamento forense</span>
          </CardContent>
        </Card>
      </div>

      {/* Distribuição por Estado do Pipeline */}
      <Card className="border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            <span>Casos Ativos por Estado no Pipeline REA</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Distribuição do portfólio de engenharia reversa nas 7 fases metodológicas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {Object.entries(stateCounts).map(([state, count], idx) => (
              <div
                key={state}
                className="p-3 rounded-lg border border-border bg-secondary/30 text-center space-y-1"
              >
                <div className="flex items-center justify-between text-[10px] text-muted-foreground font-mono">
                  <span>E{idx + 1}</span>
                  <span className="font-bold text-foreground">{count}</span>
                </div>
                <div className="text-xs font-mono font-bold text-primary truncate" title={state}>
                  {state}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Grid: Checklist Final de Aceite e Cheat-Sheet Operacional */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* CHECKLIST FINAL DE ACEITE TESS */}
        <Card className="border-border flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Checklist Final de Aceite TESS</span>
              </CardTitle>
              <Badge variant="outline" className="text-xs">
                {completedChecklistCount}/{totalChecklistCount} Aprovados
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Critérios obrigatórios para assinatura do termo de entrega técnica. Clique para
              marcar/desmarcar.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3 pt-0 flex-1">
            {checklist.map((chk) => (
              <div
                key={chk.id}
                className={`p-3 rounded-lg border transition-all flex items-start gap-3 ${
                  chk.completed ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-border bg-card'
                }`}
              >
                <Checkbox
                  id={`chk-${chk.id}`}
                  checked={chk.completed}
                  onCheckedChange={() => handleToggleChecklistItem(chk)}
                  className="mt-1"
                />
                <div className="space-y-0.5 text-xs flex-1">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`chk-${chk.id}`}
                      className="font-bold text-foreground cursor-pointer flex items-center gap-1.5"
                    >
                      <span className="font-mono text-primary text-[11px]">{chk.item_code}</span>
                      <span>{chk.title}</span>
                    </label>
                    <Badge variant="secondary" className="text-[10px]">
                      {chk.category}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{chk.requirement}</p>
                  {chk.completed && chk.verified_by && (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium block pt-1">
                      ✓ Verificado por {chk.verified_by} em{' '}
                      {chk.completed_at
                        ? new Date(chk.completed_at).toLocaleDateString('pt-BR')
                        : 'hoje'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* CHEAT-SHEET OPERACIONAL */}
        <Card className="border-border flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Terminal className="h-4 w-4 text-primary" />
                <span>Cheat-Sheet Operacional de Engenharia Reversa</span>
              </CardTitle>
              <Badge variant="secondary" className="text-xs">
                Copiar com 1 Clique
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Comandos padronizados TESS para isolamento, desempacotamento, proxy e diff zero.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3 pt-0 flex-1">
            {cheatSheetCommands.map((cs, idx) => (
              <div
                key={cs.title}
                className="p-3 rounded-lg border border-border bg-secondary/30 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">{cs.title}</span>
                  <span className="text-[10px] text-muted-foreground font-mono">{cs.category}</span>
                </div>

                <div className="flex items-center justify-between gap-2 p-2 rounded bg-background border font-mono text-[11px] overflow-x-auto">
                  <code className="text-primary truncate">{cs.cmd}</code>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0"
                    onClick={() => handleCopyCheat(cs.cmd, idx)}
                    aria-label={`Copiar comando: ${cs.title}`}
                  >
                    {copiedIndex === idx ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>

                <p className="text-[11px] text-muted-foreground">{cs.desc}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
