import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ShieldAlert,
  ArrowRight,
  Layers,
  FileCode2,
  CheckCircle2,
  FolderKanban,
  Bot,
  Zap,
  Lock,
  GitBranch,
  Terminal,
  Workflow,
} from 'lucide-react'

export default function Index() {
  useEffect(() => {
    document.title = 'Início | Grupo TESS — Engenharia Reversa'
  }, [])

  const macroStages = [
    {
      step: '1',
      title: 'Entrada & Ingestão',
      desc: 'Isolamento de artefato, hash SHA-256 e espelhamento em sandbox.',
      state: 'ENTRADA',
    },
    {
      step: '2',
      title: 'Análise Superficial',
      desc: 'Mapeamento de rotas HTTP, cabeçalhos, strings e árvore DOM.',
      state: 'ANALISE_SUPERFICIAL',
    },
    {
      step: '3',
      title: 'Desconstrução',
      desc: 'Desempacotamento de bundles, AST, descompilação e captura de tráfego.',
      state: 'DESCONSTRUCAO',
    },
    {
      step: '4',
      title: 'Mapeamento de Arquitetura',
      desc: 'Formalização de contratos OpenAPI, schemas de dados e diagramas.',
      state: 'MAPEAMENTO_ARQUITETURA',
    },
    {
      step: '5',
      title: 'Reconstrução Limpa',
      desc: 'Clean-room design, implementação autoral e mock de dependências.',
      state: 'RECONSTRUCAO',
    },
    {
      step: '6',
      title: 'Validação de Paridade',
      desc: 'Testes de diff zero, paridade de regras, regressão E2E e gates.',
      state: 'VALIDACAO_PARIDADE',
    },
    {
      step: '7',
      title: 'Entrega Homologada',
      desc: 'Checklist TESS 100% verificado, artefato assinado e documentação.',
      state: 'ENTREGA',
    },
  ]

  const modalities = [
    {
      title: 'Reconstrução Limpa (Clean Room)',
      badge: 'Modalidade 1',
      desc: 'Isolamento estrito entre quem especificou o alvo e quem codifica a nova solução, garantindo zero contaminação de código proprietário.',
      cases: 'Reconstrução de SPAs, gateways de pagamento e rotinas legadas.',
    },
    {
      title: 'Extensão Compatível',
      badge: 'Modalidade 2',
      desc: 'Desenvolvimento de plugins, adapters e conectores que operam em paridade com o protocolo original sem modificar o binário alvo.',
      cases: 'Integrações de hardware, middlewares e clientes de API proprietária.',
    },
    {
      title: 'Auditoria de Segurança',
      badge: 'Modalidade 3',
      desc: 'Inspeção profunda de vulnerabilidades, pontos de injeção, falhas em criptografia fraca, ofuscação e vazamento de chaves estáticas.',
      cases: 'Análise forense, pentest de aplicações desktop e auditoria de firmware.',
    },
    {
      title: 'Migração de Legado',
      badge: 'Modalidade 4',
      desc: 'Mapeamento das regras de negócio implícitas em sistemas sem documentação para transposição segura para arquiteturas cloud modernas.',
      cases: 'Migração de monolitos, rotinas em COBOL/C/VB6 e bases SQLite locais.',
    },
  ]

  const ruler = [
    {
      grade: 'Nível A',
      title: 'Introspecção Passiva',
      detail: 'Somente leitura de tráfego de rede e inspeção de DOM/código público.',
    },
    {
      grade: 'Nível B',
      title: 'Sondagem Estruturada',
      detail: 'Mocks locais e chamadas de teste com payload controlado em sandbox.',
    },
    {
      grade: 'Nível C',
      title: 'Descompilação & AST',
      detail: 'Extração de grafo de fluxo (CFG), sourcemaps e tabelas de símbolos.',
    },
    {
      grade: 'Nível D',
      title: 'Emulação & Instrumentação',
      detail: 'Execução instrumentada com Frida, GDB, QEMU e breakpoints dinâmicos.',
    },
    {
      grade: 'Nível E',
      title: 'Paridade Total Homologada',
      detail: 'Reimplementação autoral com equivalência funcional matemática comprovada.',
    },
  ]

  return (
    <div className="space-y-10 pb-16">
      {/* Banner Principal e Regra de Ouro */}
      <section className="bg-gradient-to-b from-primary/10 via-background to-background pt-10 pb-6 px-4 sm:px-6 border-b border-border">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold">
                <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Manual Operacional de Engenharia Reversa TESS</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
                Arquitetura e Gestão de Engenharia Reversa (REA)
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
                Transformação do documento institucional do Grupo TESS em plataforma navegável:
                fluxograma macro, 6 camadas, casos de uso UC-01 a UC-11, gates W0–W7 / F0–F7 e
                gestão operacional de casos com IA especialista.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild size="lg" className="shadow-md">
                <Link to="/casos-ativos" className="flex items-center gap-2">
                  <FolderKanban className="h-4 w-4" />
                  <span>Acessar Casos REA</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/chat-agente" className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-primary" />
                  <span>Consultar Agente TESS</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Destaque Regra de Ouro */}
          <div className="rounded-xl border-2 border-emerald-500/40 bg-emerald-500/5 p-4 sm:p-5 flex items-start gap-4 shadow-xs">
            <div className="rounded-lg bg-emerald-500/15 p-2.5 text-emerald-600 dark:text-emerald-400 shrink-0">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
                <span>A Regra de Ouro do Grupo TESS: NUNCA Editar o Alvo</span>
                <Badge
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                >
                  Inviolável
                </Badge>
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Nenhum byte, script, pacote ou arquivo do sistema original pode ser modificado. Todo
                teste ou reconstituição deve ocorrer em ambiente isolado (sandbox de espelho) com
                registro imutável de hashes SHA-256 e evidências com carimbo de tempo.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Seção 1: Fluxograma Macro (Pipeline) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b pb-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Workflow className="h-5 w-5 text-primary" aria-hidden="true" />
                <span>Fluxograma Macro da Metodologia REA</span>
              </h2>
              <p className="text-sm text-muted-foreground">
                Ciclo obrigatório de estados do artefato bruto até a entrega homologada.
              </p>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/etapas-gates" className="flex items-center gap-1 text-xs text-primary">
                <span>Ver Gates de Aceite</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
            {macroStages.map((stage, idx) => (
              <Card
                key={stage.step}
                className="relative overflow-hidden border border-border/80 bg-card hover:border-primary/50 transition-colors"
              >
                <div className="absolute top-0 right-0 bg-primary/10 text-primary font-bold text-xs px-2 py-0.5 rounded-bl">
                  E{stage.step}
                </div>
                <CardHeader className="p-3.5 pb-2">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                    {stage.state}
                  </span>
                  <CardTitle className="text-sm font-semibold leading-tight mt-1">
                    {stage.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3.5 pt-0 text-xs text-muted-foreground">
                  <p>{stage.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Seção 2: As Quatro Modalidades de Operação */}
        <section className="space-y-4">
          <div className="border-b pb-3">
            <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>As Quatro Modalidades Operacionais TESS</span>
            </h2>
            <p className="text-sm text-muted-foreground">
              Diretrizes de enquadramento contratual e técnico para cada tipo de caso.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {modalities.map((m) => (
              <Card key={m.title} className="border-border">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs font-semibold">
                      {m.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg font-bold mt-1.5">{m.title}</CardTitle>
                  <CardDescription className="text-xs text-muted-foreground">
                    {m.desc}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2 text-xs">
                  <div className="rounded-md bg-secondary/50 p-2.5">
                    <span className="font-semibold text-foreground">Aplicações típicas: </span>
                    <span className="text-muted-foreground">{m.cases}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Seção 3: Régua de Profundidade A–E */}
        <section className="space-y-4">
          <div className="border-b pb-3">
            <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>Régua de Níveis de Profundidade (A–E)</span>
            </h2>
            <p className="text-sm text-muted-foreground">
              Escala formal de intensidade investigativa aplicada conforme o objetivo do projeto.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {ruler.map((r, i) => (
              <div
                key={r.grade}
                className="rounded-lg border border-border bg-card p-4 space-y-2 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary uppercase">{r.grade}</span>
                  <span className="text-[10px] text-muted-foreground">Grau {i + 1}/5</span>
                </div>
                <h3 className="text-sm font-bold text-foreground">{r.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{r.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Seção 4: Atalhos Rápidos para o Sistema */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <Card className="border-border hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500 mb-2">
                <FileCode2 className="h-5 w-5" />
              </div>
              <CardTitle className="text-base font-bold">Casos de Uso UC-01 a UC-11</CardTitle>
              <CardDescription className="text-xs">
                Filtre por categoria: Web, Binários, Dados ou Offline com fluxos e regras.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to="/casos-de-uso" className="flex items-center justify-between">
                  <span>Ver Catálogo UC</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 mb-2">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <CardTitle className="text-base font-bold">Gates W0–W7 e F0–F7</CardTitle>
              <CardDescription className="text-xs">
                Critérios de aceite para esteira Web e Firmware com botão de cópia.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to="/etapas-gates" className="flex items-center justify-between">
                  <span>Inspecionar Gates</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="border-border hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500 mb-2">
                <Bot className="h-5 w-5" />
              </div>
              <CardTitle className="text-base font-bold">Agente Especialista TESS</CardTitle>
              <CardDescription className="text-xs">
                Tire dúvidas de RE, busque projetos similares e gere frameworks de prompts.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to="/chat-agente" className="flex items-center justify-between">
                  <span>Conversar com o Agente</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}
