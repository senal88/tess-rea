import pb from '@/lib/pocketbase/client'
import {
  streamAgentChat,
  displayableMessages,
  type AgentMessage,
  type DisplayMessage,
  type StreamAgentChatHandlers,
  type StreamAgentChatResult,
} from '@/lib/skipAi'

export interface AgentConversation {
  id: string
  title: string
  created: string
  updated: string
}

export type AgentChatMode = 'chat' | 'framework'

export const agentChatService = {
  async sendMessageStream(
    message: string,
    conversationId: string | null,
    handlers: StreamAgentChatHandlers = {},
    mode: AgentChatMode = 'chat',
  ): Promise<StreamAgentChatResult> {
    const url = `${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/agent/chat`
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: pb.authStore.token,
      },
      body: JSON.stringify({
        message,
        conversation_id: conversationId,
        stream: true,
        mode,
      }),
      signal: handlers.signal,
    })

    return await streamAgentChat(res, handlers)
  },

  async sendMessageSync(
    message: string,
    conversationId: string | null,
    mode: AgentChatMode = 'chat',
  ) {
    const url = `${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/agent/chat`
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: pb.authStore.token,
      },
      body: JSON.stringify({
        message,
        conversation_id: conversationId,
        stream: false,
        mode,
      }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || `Erro na comunicação com o agente: ${res.status}`)
    }

    return await res.json()
  },

  async listConversations(): Promise<AgentConversation[]> {
    const url = `${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/agent/conversations`
    const res = await fetch(url, {
      headers: {
        Authorization: pb.authStore.token,
      },
    })
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data) ? data : data.conversations || []
  },

  async loadHistory(conversationId: string): Promise<DisplayMessage[]> {
    const url = `${import.meta.env.VITE_POCKETBASE_URL}/backend/v1/agent/conversations/${conversationId}/messages`
    const res = await fetch(url, {
      headers: {
        Authorization: pb.authStore.token,
      },
    })
    const payload = await res.json()
    if (!res.ok) throw new Error(payload?.error || 'Falha ao carregar histórico')
    const messages = (payload?.messages || payload || []) as AgentMessage[]
    return displayableMessages(messages)
  },
}
