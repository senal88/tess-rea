/// <reference path="../pb_data/types.d.ts" />

routerAdd(
  'POST',
  '/backend/v1/agent/chat',
  (e) => {
    try {
      const userId = e.auth?.id
      if (!userId) {
        return e.unauthorizedError('Autenticação necessária para conversar com o agente TESS')
      }

      const body = e.requestInfo().body || {}
      const message = (body.message || '').trim()
      if (!message) {
        return e.badRequestError('A mensagem é obrigatória')
      }

      const conv = $ai.agent('tess-re-expert').getOrCreateConversation({
        user_id: userId,
        id: body.conversation_id || null,
        title: body.title || message.slice(0, 40),
      })

      const isStream = body.stream === true

      if (isStream) {
        const iter = $ai.agent('tess-re-expert').chat({
          user_id: userId,
          conversation_id: conv.id,
          message: message,
          stream: true,
        })

        e.response.header().set('Content-Type', 'text/event-stream')
        e.response.header().set('Cache-Control', 'no-cache')
        e.response.header().set('X-Conversation-Id', conv.id)
        return $response.stream(e, iter)
      }

      // Chamada síncrona
      const result = $ai.agent('tess-re-expert').chat({
        user_id: userId,
        conversation_id: conv.id,
        message: message,
      })

      return e.json(200, {
        conversation_id: result.conversation_id,
        content: result.content,
        citations: result.citations || [],
        message_id: result.message_id,
      })
    } catch (err) {
      if (err instanceof SkipAiConfigError) {
        return e.json(503, { error: 'Serviço de IA temporariamente indisponível' })
      }
      if (err instanceof SkipAiAgentsError) {
        const status = err.status || 500
        return e.json(status, {
          error: status >= 500 ? 'Falha na requisição do agente TESS' : err.message,
        })
      }
      if (err instanceof SkipAiError) {
        const status = err.status || 502
        return e.json(status, {
          error: status >= 500 ? 'IA temporariamente indisponível' : err.message,
        })
      }
      throw err
    }
  },
  $apis.requireAuth(),
)

routerAdd(
  'GET',
  '/backend/v1/agent/conversations',
  (e) => {
    const userId = e.auth?.id
    if (!userId) return e.unauthorizedError('Autenticação necessária')
    const limit = parseInt(e.requestInfo().query?.limit || '20', 10) || 20
    const list = $ai.agent('tess-re-expert').listConversations({ user_id: userId, limit })
    return e.json(200, list)
  },
  $apis.requireAuth(),
)

routerAdd(
  'GET',
  '/backend/v1/agent/conversations/{conversationId}/messages',
  (e) => {
    try {
      const userId = e.auth?.id
      if (!userId) return e.unauthorizedError('Autenticação necessária')
      const conversationId = e.request.pathValue('conversationId')
      const messages = $ai.agent('tess-re-expert').listMessages({
        conversation_id: conversationId,
        user_id: userId,
      })
      return e.json(200, messages)
    } catch (err) {
      if (err instanceof SkipAiAgentsError) {
        const status = err.status || 500
        return e.json(status, { error: status >= 500 ? 'Falha ao buscar mensagens' : err.message })
      }
      throw err
    }
  },
  $apis.requireAuth(),
)
