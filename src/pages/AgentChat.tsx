import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { agentChatService, type AgentConversation } from '@/services/agentChat'
import { type DisplayMessage, type AgentCitation } from '@/lib/skipAi'
import { useAuth } from '@/context/AuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Bot,
  Send,
  Loader2,
  Sparkles,
  BookOpen,
  FolderSearch,
  ExternalLink,
  MessageSquare,
  Plus,
  ShieldCheck,
  Search,
  Code2,
} from 'lucide-react'
import { toast } from 'sonner'

export default function AgentChat() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const initialAsk = searchParams.get('ask')

  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [conversations, setConversations] = useState<AgentConversation[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [loadingHistory, setLoadingHistory] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.title = 'Chat com Agente Especialista | Grupo TESS REA'
    loadRecentConversations()

    // Se veio com parâmetro ask na URL
    if (initialAsk) {
      setInputMessage(initialAsk)
    }
  }, [initialAsk])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isStreaming])

  async function loadRecentConversations() {
    try {
      const list = await agentChatService.listConversations()
      setConversations(list)
    } catch (err) {
      console.error('Erro ao listar conversas:', err)
    }
  }

  async function handleSelectConversation(convId: string) {
    if (isStreaming) return
    setLoadingHistory(true)
    setConversationId(convId)
    try {
      const history = await agentChatService.loadHistory(convId)
      setMessages(history)
    } catch (err) {
      toast.error('Não foi possível carregar a conversa selecionada')
    } finally {
      setLoadingHistory(false)
    }
  }

  function handleNewChat() {
    if (isStreaming) return
    setConversationId(null)
    setMessages([])
    setInputMessage('')
  }

  async function handleSendMessage(e?: React.FormEvent) {
    if (e) e.preventDefault()
    const text = inputMessage.trim()
    if (!text || isStreaming) return

    const userMsg: DisplayMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      created: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInputMessage('')
    setIsStreaming(true)

    const tempAssistantId = `assistant-${Date.now()}`
    let accumulatedContent = ''
    let receivedCitations: AgentCitation[] = []

    try {
      // Stream agent chat
      const result = await agentChatService.sendMessageStream(text, conversationId, {
        onChunk: (_delta, full) => {
          accumulatedContent = full
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === tempAssistantId)
            if (exists) {
              return prev.map((m) => (m.id === tempAssistantId ? { ...m, content: full } : m))
            } else {
              return [
                ...prev,
                {
                  id: tempAssistantId,
                  role: 'assistant',
                  content: full,
                  created: new Date().toISOString(),
                },
              ]
            }
          })
        },
        onCitations: (items) => {
          receivedCitations = items
          setMessages((prev) =>
            prev.map((m) => (m.id === tempAssistantId ? { ...m, citations: items } : m)),
          )
        },
      })

      if (result.conversation_id) {
        setConversationId(result.conversation_id)
      }

      await loadRecentConversations()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha na resposta do agente'
      toast.error(`Erro: ${msg}`)

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempAssistantId),
        {
          id: tempAssistantId,
          role: 'assistant',
          content: `Aviso do Sistema TESS: Não foi possível obter a resposta do especialista de engenharia reversa no momento. (${msg}). Verifique sua conexão.`,
          created: new Date().toISOString(),
        },
      ])
    } finally {
      setIsStreaming(false)
    }
  }

  const promptSuggestions = [
    {
      title: 'Regra de Ouro TESS',
      prompt:
        'Explique como isolar um alvo web sem violar a regra de ouro do Grupo TESS e quais evidências registrar.',
    },
    {
      title: 'Projetos Similares de RE',
      prompt:
        'Busque projetos abertos de engenharia reversa similares para descompilação de protocolos proprietários e cite as fontes.',
    },
    {
      title: 'Framework de Prompts',
      prompt:
        'Gere um framework completo de prompts para análise reversa de bundle Web minificado (UC-01) com foco em gates W0 a W3.',
    },
    {
      title: 'Auditoria de Gates W/F',
      prompt:
        'Quais são os critérios do Gate W5 (Paridade Funcional) e como estruturar uma bateria de testes de diff zero?',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
            <Bot className="h-4 w-4" />
            <span>Agente Nativo de Inteligência Artificial Skip Cloud</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Especialista em Engenharia Reversa TESS
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm max-w-2xl">
            Orienta etapas do pipeline REA, interpreta descompilações e pacotes, busca projetos
            similares com fontes citadas e gera frameworks padronizados.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleNewChat}
          className="flex items-center gap-1.5"
          disabled={isStreaming}
        >
          <Plus className="h-4 w-4" />
          <span>Nova Conversa</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar de Histórico de Conversas */}
        <Card className="border-border lg:col-span-1 hidden lg:flex flex-col h-[650px]">
          <CardHeader className="p-3 pb-2 border-b">
            <CardTitle className="text-xs font-bold flex items-center justify-between">
              <span>Histórico de Sessões</span>
              <Badge variant="secondary" className="text-[10px]">
                {conversations.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2 flex-1 overflow-y-auto space-y-1 text-xs">
            {conversations.length === 0 ? (
              <p className="p-3 text-center text-[11px] text-muted-foreground italic">
                Nenhuma sessão anterior. Inicie uma nova conversa.
              </p>
            ) : (
              conversations.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => handleSelectConversation(c.id)}
                  className={`w-full text-left p-2.5 rounded-md transition-colors flex items-start gap-2 ${
                    conversationId === c.id
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'hover:bg-secondary/60 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span className="truncate flex-1 text-xs">{c.title || 'Sessão TESS REA'}</span>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        {/* Área Principal de Chat */}
        <Card className="border-border lg:col-span-3 flex flex-col h-[650px]">
          <CardHeader className="p-3 border-b flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-sm font-bold">Sessão Ativa com Agente TESS</CardTitle>
                <CardDescription className="text-[10px]">
                  Memória RAG e ferramentas ligadas às coleções de Casos, Evidências e Gates.
                </CardDescription>
              </div>
            </div>

            <Badge
              variant="outline"
              className="text-[11px] border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
            >
              <ShieldCheck className="h-3 w-3 mr-1 inline" />
              Regra de Ouro Ativa
            </Badge>
          </CardHeader>

          {/* Mensagens */}
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 text-xs sm:text-sm">
            {loadingHistory ? (
              <div className="flex h-full items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto space-y-4 text-muted-foreground py-6">
                <div className="p-3 rounded-full bg-primary/10 text-primary">
                  <Sparkles className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-foreground text-base">
                    Como posso orientar sua investigação hoje?
                  </h3>
                  <p className="text-xs">
                    Pergunte sobre procedimentos, solicite buscas de projetos similares ou peça
                    frameworks estruturados de prompts para cada etapa.
                  </p>
                </div>

                {/* Sugestões Rápidas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full text-left pt-2">
                  {promptSuggestions.map((sug) => (
                    <button
                      type="button"
                      key={sug.title}
                      onClick={() => {
                        setInputMessage(sug.prompt)
                      }}
                      className="p-2.5 rounded-lg border border-border bg-card hover:border-primary/50 text-xs transition-colors"
                    >
                      <span className="font-semibold text-foreground block mb-0.5">
                        {sug.title}
                      </span>
                      <span className="text-[11px] text-muted-foreground line-clamp-2">
                        {sug.prompt}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 space-y-2 leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-primary text-primary-foreground font-medium'
                        : 'bg-secondary/70 border border-border text-foreground shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] opacity-75 font-mono mb-1">
                      {m.role === 'user' ? (
                        <span>Analista TESS ({user?.name || 'Você'})</span>
                      ) : (
                        <span className="flex items-center gap-1 font-bold text-primary">
                          <Bot className="h-3 w-3" /> Especialista TESS REA
                        </span>
                      )}
                    </div>

                    <div className="whitespace-pre-wrap text-xs sm:text-sm leading-relaxed">
                      {m.content}
                    </div>

                    {/* Exibição de Fontes Citadas / Citações RAG */}
                    {m.citations && m.citations.length > 0 && (
                      <div className="pt-2.5 border-t border-border/60 mt-2 space-y-1">
                        <span className="text-[10px] font-bold text-primary flex items-center gap-1">
                          <BookOpen className="h-3 w-3" /> Fontes e Referências Citadas:
                        </span>
                        <div className="space-y-1">
                          {m.citations.map((cit, idx) => (
                            <div
                              key={idx}
                              className="text-[11px] rounded bg-background/80 p-1.5 border border-border/40 text-muted-foreground"
                            >
                              <span className="font-bold text-foreground">[{cit.n}] </span>
                              <span>{cit.excerpt}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {isStreaming && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                <span>O especialista TESS está formulando a resposta com fontes…</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </CardContent>

          {/* Input de Mensagem */}
          <div className="p-3 border-t bg-card">
            <form onSubmit={handleSendMessage} className="space-y-2">
              <div className="relative flex items-end gap-2">
                <Textarea
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Pergunte ao especialista TESS ou peça para buscar projetos similares..."
                  className="min-h-[60px] max-h-32 text-xs sm:text-sm resize-none pr-12"
                  disabled={isStreaming}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSendMessage()
                    }
                  }}
                />
                <Button
                  type="submit"
                  size="icon"
                  className="absolute right-2 bottom-2 h-8 w-8"
                  disabled={isStreaming || !inputMessage.trim()}
                  aria-label="Enviar mensagem ao agente"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-muted-foreground px-1">
                <span>Pressione Enter para enviar, Shift+Enter para nova linha</span>
                <span className="text-[10px]">Agente com memória e busca de referências</span>
              </div>
            </form>
          </div>
        </Card>
      </div>
    </div>
  )
}
