import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Layers,
  ArrowDown,
  ArrowRight,
  Database,
  Terminal,
  Cpu,
  ShieldCheck,
  FileCheck2,
  Workflow,
  Code2,
} from 'lucide-react'

export default function Architecture() {
  useEffect(() => {
    document.title = 'Arquitetura | Grupo TESS — Seis Camadas REA'
  }, [])

  const layers = [
    {
      number: '1',
      title: 'Camada de Entrada & Ingestão de Artefatos',
      subtitle: 'Isolamento Físico e Forense',
      icon: Terminal,
      color: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      inputs:
        'Binários brutos, bundles JS, capturas de tráfego (PCAP/HAR), arquivos de firmware e dumps de banco.',
      actions: [
        'Geração imediata de checksum SHA-256 e SHA-512 de todos os arquivos recebidos.',
        'Preservação do artefato em repositório imutável protegido contra gravação.',
        'Provisionamento de sandbox isolada (sem acesso à rede de produção) para análise.',
      ],
      outputs: 'Cópia de trabalho espelhada e Dossiê de Integridade com hashes assinados.',
      goldenRuleNotice: 'Acesso unicamente em modo de leitura (Read-Only).',
    },
    {
      number: '2',
      title: 'Camada de Triage & Classificação Estática',
      subtitle: 'Inventário de Superfície e Símbolos',
      icon: Layers,
      color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
      inputs: 'Cópia de trabalho do artefato em ambiente sandbox.',
      actions: [
        'Identificação de arquitetura (x86_64, ARM, WebAssembly, SPA).',
        'Extração de strings, URIs embutidas, constantes criptográficas e cabeçalhos PE/ELF.',
        'Mapeamento de dependências públicas e criação de SBOM preliminar.',
      ],
      outputs: 'Relatório estático de superfície e lista de bibliotecas conhecidas.',
      goldenRuleNotice: 'Sem execução de código dinâmico nesta etapa.',
    },
    {
      number: '3',
      title: 'Camada de Extração Dinâmica & Rastreamento',
      subtitle: 'Comportamento em Tempo de Execução',
      icon: Cpu,
      color: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
      inputs: 'Artefato configurado para execução em espelho de laboratório.',
      actions: [
        'Interceptação e decodificação de tráfego HTTP/TLS e WebSockets via proxy reverso.',
        'Instrumentação de chamadas de sistema, I/O de arquivos e manipulação de memória.',
        'Desofuscação em tempo de execução e reconstrução de AST de scripts minificados.',
      ],
      outputs: 'Registros de fluxo de chamadas (trace logs) e sequências gravadas de pacotes.',
      goldenRuleNotice: 'Redirecionamento estrito de DNS para emuladores e mocks locais.',
    },
    {
      number: '4',
      title: 'Camada de Mapeamento de Contratos & Modelagem',
      subtitle: 'Formalização de Interfaces e Esquemas',
      icon: Code2,
      color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      inputs: 'Traces capturados, payloads JSON/XML e esquemas de armazenamento local.',
      actions: [
        'Formalização de especificações OpenAPI v3.1 para todos os endpoints mapeados.',
        'Reconstituição dos diagramas de entidade-relacionamento (DER) e contratos de dados.',
        'Especificação formal da máquina de estados e regras de negócio essenciais.',
      ],
      outputs: 'Dossiê OpenAPI / Schemas Zod e Diagrama Arquitetural de Contratos.',
      goldenRuleNotice: 'Abstração pura: nenhuma linha de código proprietário é copiada.',
    },
    {
      number: '5',
      title: 'Camada de Síntese & Reconstrução Limpa',
      subtitle: 'Clean-Room Engineering Autoral',
      icon: Workflow,
      color: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
      inputs: 'Contratos OpenAPI e cadernos de especificações da Camada 4.',
      actions: [
        'Programação do novo sistema em tecnologia moderna por equipe blindada (clean-room).',
        'Criação de mocks de infraestrutura offline para desenvolvimento desacoplado.',
        'Reconstrução fiel da interface do usuário (UI/UX) utilizando design tokens autorais.',
      ],
      outputs: 'Código-fonte do novo sistema 100% autoral e documentado.',
      goldenRuleNotice: 'A equipe de reconstrução não teve contato direto com o código alvo.',
    },
    {
      number: '6',
      title: 'Camada de Validação de Paridade & Homologação',
      subtitle: 'Equivalência Funcional e Gates Finais',
      icon: FileCheck2,
      color: 'bg-teal-500/10 text-teal-500 border-teal-500/20',
      inputs: 'Novo sistema reconstruído vs. respostas gravadas do sistema alvo.',
      actions: [
        'Execução de testes comparativos (Diff Testing) com centenas de cenários de entrada.',
        'Auditoria contra os Gates W0–W7 ou F0–F7 e preenchimento do checklist de aceite.',
        'Varredura de segurança, validação de performance e homologação pelo comitê TESS.',
      ],
      outputs:
        'Artefato validado, matriz de paridade com 100% de conformidade e termo de liberação.',
      goldenRuleNotice: 'Aprovação somente se nenhum desvio de cálculo ou contrato for detectado.',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header da Tela */}
      <div className="space-y-2 border-b pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
          <Layers className="h-4 w-4" />
          <span>Estrutura Canônica do Grupo TESS</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          As Seis Camadas da Arquitetura REA
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base max-w-3xl">
          Fluxo de dados unidirecional e auditável: da ingestão do artefato bruto à entrega do
          sistema limpo com paridade funcional comprovada.
        </p>
      </div>

      {/* Visão de Fluxo Unidirecional */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Workflow className="h-4 w-4 text-primary" />
            <span>Fluxo de Dados: Do Pedido ao Artefato Validado</span>
          </h2>
          <Badge variant="outline" className="text-xs">
            Isolamento de Contaminação
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center text-xs">
          {layers.map((l, idx) => (
            <div
              key={l.number}
              className="flex flex-col items-center justify-between p-3 rounded-lg border border-border bg-secondary/30 relative"
            >
              <div className="flex items-center justify-center h-7 w-7 rounded-full bg-primary/10 text-primary font-bold text-xs mb-1">
                C{l.number}
              </div>
              <span className="font-semibold text-foreground line-clamp-2">{l.subtitle}</span>
              {idx < 5 && (
                <div className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 text-muted-foreground z-10">
                  <ArrowRight className="h-3 w-3" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* As 6 Camadas em Detalhe */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Detalhamento Técnico das Camadas
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {layers.map((l) => {
            const Icon = l.icon
            return (
              <Card key={l.number} className="flex flex-col border-border">
                <CardHeader className="pb-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-lg border ${l.color}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <Badge variant="secondary" className="font-mono text-xs">
                      Camada {l.number}
                    </Badge>
                  </div>
                  <div>
                    <CardTitle className="text-base font-bold leading-snug">{l.title}</CardTitle>
                    <CardDescription className="text-xs font-medium text-primary mt-0.5">
                      {l.subtitle}
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 text-xs flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div>
                      <span className="font-semibold text-foreground">Entradas:</span>
                      <p className="text-muted-foreground mt-0.5">{l.inputs}</p>
                    </div>

                    <div>
                      <span className="font-semibold text-foreground">Ações Primárias:</span>
                      <ul
                        className="list-disc pl-4 mt-1 space-y-1 text-muted-foreground"
                        role="list"
                      >
                        {l.actions.map((act, i) => (
                          <li key={i}>{act}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <span className="font-semibold text-foreground">Saídas / Entregáveis:</span>
                      <p className="text-muted-foreground mt-0.5">{l.outputs}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t mt-3">
                    <div className="rounded bg-emerald-500/10 p-2 text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                      <strong>Diretriz:</strong> {l.goldenRuleNotice}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Ações de navegação */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t">
        <Button asChild variant="outline">
          <Link to="/">Voltar ao Início</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link to="/casos-de-uso">Ver Casos de Uso UC-01 a UC-11</Link>
          </Button>
          <Button asChild>
            <Link to="/casos-ativos">Gerenciar Casos Operacionais</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
