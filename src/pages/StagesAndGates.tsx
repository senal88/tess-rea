import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  CheckSquare,
  Copy,
  Check,
  Globe,
  Cpu,
  ArrowRight,
  ShieldCheck,
  ClipboardList,
} from 'lucide-react'
import { toast } from 'sonner'

export default function StagesAndGates() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    document.title = 'Etapas e Gates W0-W7 / F0-F7 | Grupo TESS'
  }, [])

  function handleCopy(text: string, code: string) {
    navigator.clipboard.writeText(text)
    setCopiedCode(code)
    toast.success(`Critério do Gate ${code} copiado para a área de transferência!`)
    setTimeout(() => {
      setCopiedCode(null)
    }, 2000)
  }

  const webGates = [
    {
      code: 'W0',
      title: 'Escopo e Isolamento do Alvo',
      phase: 'Entrada & Ingestão',
      criteria:
        'Alvo espelhado em ambiente sandbox isolado; hash SHA-256 de todos os artefatos coletados gerado.',
      verification: 'Conferência de hashes e teste de isolamento de rede.',
      deliverable: 'Dossiê SHA-256 e espelho de ambiente local.',
    },
    {
      code: 'W1',
      title: 'Superfície HTTP e Árvore DOM',
      phase: 'Análise Superficial',
      criteria:
        'Inventário completo de rotas navegadas, endpoints acionados e formulários mapeados.',
      verification: 'Relatório de arquivo HAR e sitemap de rotas gerado.',
      deliverable: 'Matriz de endpoints e árvore de navegação.',
    },
    {
      code: 'W2',
      title: 'Desempacotamento de Bundles e Estado',
      phase: 'Desconstrução',
      criteria:
        'Estrutura de pastas, componentes principais e stores de estado mapeadas via sourcemaps ou AST.',
      verification: 'Árvore de módulos extraída e inspecionada.',
      deliverable: 'Esquema de estado cliente e módulos identificados.',
    },
    {
      code: 'W3',
      title: 'Arquitetura e Contratos OpenAPI',
      phase: 'Mapeamento de Arquitetura',
      criteria:
        'Especificação OpenAPI v3 completa com schemas de request/response para 100% dos endpoints.',
      verification: 'Validação Swagger/Spectral sem erros críticos.',
      deliverable: 'Arquivo openapi.yaml e schemas Zod de validação.',
    },
    {
      code: 'W4',
      title: 'Reconstrução Limpa em Código Autoral',
      phase: 'Reconstrução Limpa',
      criteria:
        'Código reconstruído do zero em stack moderna sem cópia de código proprietário do alvo.',
      verification: 'Auditoria de similaridade e revisão de clean-room.',
      deliverable: 'Repositório de código autoral com pipeline CI.',
    },
    {
      code: 'W5',
      title: 'Paridade Funcional e Respostas de API',
      phase: 'Validação de Paridade',
      criteria:
        '99%+ de paridade em payloads e fluxos críticos de negócio com dados de homologação.',
      verification: 'Bateria de testes comparativos de payload (diff test).',
      deliverable: 'Relatório de Diff Zero e matriz de paridade.',
    },
    {
      code: 'W6',
      title: 'Testes Automatizados e Regressão E2E',
      phase: 'Validação de Paridade',
      criteria:
        'Suite de testes E2E cobrindo caminhos felizes e de erro com dados de mock determinísticos.',
      verification: 'Execução automatizada em CI com 100% de aprovação.',
      deliverable: 'Suite Vitest/Playwright e relatório de cobertura.',
    },
    {
      code: 'W7',
      title: 'Artefato Homologado e Documentação',
      phase: 'Entrega Homologada',
      criteria:
        'Documento de entrega TESS emitido com matriz de paridade, changelog e manual de operação.',
      verification: 'Assinatura do relatório pelo líder técnico de engenharia reversa.',
      deliverable: 'Dossiê final assinado e artefatos empacotados.',
    },
  ]

  const firmwareGates = [
    {
      code: 'F0',
      title: 'Extração de Imagem e Hash Forense',
      phase: 'Entrada & Ingestão',
      criteria:
        'Dump da imagem de firmware/binário com hash SHA-256 e cópia inalterada preservada.',
      verification: 'Comparação binária de integridade bit-a-bit.',
      deliverable: 'Imagem bruta congelada e checksum forense.',
    },
    {
      code: 'F1',
      title: 'Triage de Arquitetura e Strings',
      phase: 'Análise Superficial',
      criteria:
        'Identificação do conjunto de instruções, SO de destino, bibliotecas dinâmicas e strings chave.',
      verification: 'Relatório de cabeçalho ELF/PE/Mach-O e strings extraídas.',
      deliverable: 'Tabela de símbolos e mapa de memória estático.',
    },
    {
      code: 'F2',
      title: 'Descompilação e Grafo de Fluxo (CFG)',
      phase: 'Desconstrução',
      criteria:
        'Grafo de fluxo de controle mapeado para as principais rotinas e manipuladores de evento.',
      verification: 'Projeto de descompilação estruturado no Ghidra/IDA.',
      deliverable: 'Pseudocódigo C/Rust anotado e fluxo de chamadas.',
    },
    {
      code: 'F3',
      title: 'Mapeamento de I/O e Protocolos',
      phase: 'Mapeamento de Arquitetura',
      criteria:
        'Definição de pinouts, barramentos (UART/SPI/I2C) ou sockets e frames de comunicação.',
      verification: 'Especificação de frames de protocolo documentada.',
      deliverable: 'Gramática formal de pacotes (Kaitai Struct / Scapy).',
    },
    {
      code: 'F4',
      title: 'Re-implementação / Emulação',
      phase: 'Reconstrução Limpa',
      criteria: 'Harness capaz de executar ou emular o código em ambiente controlado x86/ARM.',
      verification: 'Execução sem crashes no emulador QEMU/Unicorn.',
      deliverable: 'Ambiente de emulação com scripts de inicialização.',
    },
    {
      code: 'F5',
      title: 'Paridade de Protocolos e Mensagens',
      phase: 'Validação de Paridade',
      criteria:
        'Respostas do emulador idênticas às do dispositivo físico para sequências gravadas.',
      verification: 'Teste de replay de pacotes com diff de resposta nulo.',
      deliverable: 'Bateria de testes de replay e conformidade.',
    },
    {
      code: 'F6',
      title: 'Auditoria de Segurança e Fuzzing',
      phase: 'Validação de Paridade',
      criteria: 'Bateria de testes de robustez contra entradas malformadas e buffer overflows.',
      verification: 'AFL++/Radamsa sem descoberta de falhas críticas.',
      deliverable: 'Relatório de robustez e ausência de vulnerabilidades.',
    },
    {
      code: 'F7',
      title: 'Assinatura e Liberação Técnica',
      phase: 'Entrega Homologada',
      criteria:
        'Artefato limpo compilado, assinado e entregue com checklist de segurança aprovado.',
      verification: 'Aprovação final do comitê técnico TESS.',
      deliverable: 'Binário homologado, documentação e certificado TESS.',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
            <CheckSquare className="h-4 w-4" />
            <span>Critérios Formais de Aceite</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            Etapas e Gates W0–W7 e F0–F7
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl">
            Critérios de avanço e validação de qualidade para as esteiras Web (W) e
            Firmware/Binários (F). Use o botão de cópia para transferir os critérios ao seu dossiê.
          </p>
        </div>

        <Button asChild>
          <Link to="/casos-ativos" className="flex items-center gap-1.5">
            <ClipboardList className="h-4 w-4" />
            <span>Marcar Gates em Casos Ativos</span>
          </Link>
        </Button>
      </div>

      {/* Tabs Esteira W vs Esteira F */}
      <Tabs defaultValue="web" className="w-full space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="web" className="flex items-center gap-2 text-sm">
            <Globe className="h-4 w-4" />
            <span>Esteira W (Web / APIs)</span>
          </TabsTrigger>
          <TabsTrigger value="firmware" className="flex items-center gap-2 text-sm">
            <Cpu className="h-4 w-4" />
            <span>Esteira F (Firmware / Binários)</span>
          </TabsTrigger>
        </TabsList>

        {/* Conteúdo Esteira W */}
        <TabsContent value="web" className="space-y-4">
          <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-4 text-xs sm:text-sm text-blue-900 dark:text-blue-200 flex items-center justify-between">
            <div>
              <strong>Esteira W:</strong> Aplicável a sistemas web, portais SPA, APIs REST/GraphQL e
              aplicações móveis baseadas em WebView.
            </div>
            <Badge variant="outline" className="border-blue-500/30">
              8 Gates (W0 a W7)
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {webGates.map((gate) => (
              <Card key={gate.code} className="border-border flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base font-extrabold text-primary px-2.5 py-0.5 rounded bg-primary/10">
                      {gate.code}
                    </span>
                    <Badge variant="secondary" className="text-[11px]">
                      {gate.phase}
                    </Badge>
                  </div>
                  <CardTitle className="text-base font-bold mt-2">{gate.title}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-3 text-xs flex-1 flex flex-col justify-between pt-0">
                  <div className="space-y-2">
                    <div className="rounded-md bg-secondary/50 p-2.5">
                      <span className="font-semibold text-foreground block mb-1">
                        Critério de Aceite:
                      </span>
                      <p className="text-muted-foreground leading-relaxed">{gate.criteria}</p>
                    </div>

                    <div className="text-muted-foreground space-y-1">
                      <p>
                        <strong className="text-foreground">Método de Verificação: </strong>
                        <span>{gate.verification}</span>
                      </p>
                      <p>
                        <strong className="text-foreground">Entregável Obrigatório: </strong>
                        <span>{gate.deliverable}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">
                      Padrão de Qualidade TESS
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs flex items-center gap-1.5"
                      onClick={() =>
                        handleCopy(
                          `${gate.code} - ${gate.title}\nCritério: ${gate.criteria}\nMétodo: ${gate.verification}\nEntregável: ${gate.deliverable}`,
                          gate.code,
                        )
                      }
                      aria-label={`Copiar critérios do Gate ${gate.code}`}
                    >
                      {copiedCode === gate.code ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="text-emerald-500 font-medium">Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar Critério</span>
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Conteúdo Esteira F */}
        <TabsContent value="firmware" className="space-y-4">
          <div className="rounded-lg bg-purple-500/10 border border-purple-500/20 p-4 text-xs sm:text-sm text-purple-900 dark:text-purple-200 flex items-center justify-between">
            <div>
              <strong>Esteira F:</strong> Aplicável a firmwares embarcados, drivers, binários
              compilados nativos (C/C++/Rust) e protocolos de hardware.
            </div>
            <Badge variant="outline" className="border-purple-500/30">
              8 Gates (F0 a F7)
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {firmwareGates.map((gate) => (
              <Card key={gate.code} className="border-border flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-base font-extrabold text-primary px-2.5 py-0.5 rounded bg-primary/10">
                      {gate.code}
                    </span>
                    <Badge variant="secondary" className="text-[11px]">
                      {gate.phase}
                    </Badge>
                  </div>
                  <CardTitle className="text-base font-bold mt-2">{gate.title}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-3 text-xs flex-1 flex flex-col justify-between pt-0">
                  <div className="space-y-2">
                    <div className="rounded-md bg-secondary/50 p-2.5">
                      <span className="font-semibold text-foreground block mb-1">
                        Critério de Aceite:
                      </span>
                      <p className="text-muted-foreground leading-relaxed">{gate.criteria}</p>
                    </div>

                    <div className="text-muted-foreground space-y-1">
                      <p>
                        <strong className="text-foreground">Método de Verificação: </strong>
                        <span>{gate.verification}</span>
                      </p>
                      <p>
                        <strong className="text-foreground">Entregável Obrigatório: </strong>
                        <span>{gate.deliverable}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">
                      Padrão de Qualidade TESS
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs flex items-center gap-1.5"
                      onClick={() =>
                        handleCopy(
                          `${gate.code} - ${gate.title}\nCritério: ${gate.criteria}\nMétodo: ${gate.verification}\nEntregável: ${gate.deliverable}`,
                          gate.code,
                        )
                      }
                      aria-label={`Copiar critérios do Gate ${gate.code}`}
                    >
                      {copiedCode === gate.code ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="text-emerald-500 font-medium">Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar Critério</span>
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
