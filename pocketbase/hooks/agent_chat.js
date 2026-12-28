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

      // Modo dedicado "framework": usa o MESMO agente nativo (tess-re-expert),
      // com o papel de "Engenheiro de Prompts" e o padrão de framework do
      // documento institucional (etapas W0-W7/F0-F7, critérios de aceite e a
      // regra de ouro) entregues como enriquecimento da mensagem.
      const isFrameworkMode = body.mode === 'framework'
      let finalMessage = message
      if (isFrameworkMode) {
        finalMessage =
          'MODO FRAMEWORK — papel: ENGENHEIRO DE PROMPTS do Grupo TESS.\n' +
          'Gere um FRAMEWORK COMPLETO DE PROMPTS, pronto para execução por um analista, ' +
          'no padrão do documento institucional TESS REA (etapas, gates e critérios de aceite).\n\n' +
          'REGRAS DO FRAMEWORK:\n' +
          '- Regra de Ouro: NUNCA editar o alvo original. Todo teste é passivo ou em sandbox/espelho, preservando evidências.\n' +
          '- Estruture por ETAPAS do pipeline: ENTRADA -> ANALISE_SUPERFICIAL -> DESCONSTRUCAO -> MAPEAMENTO_ARQUITETURA -> RECONSTRUCAO -> VALIDACAO_PARIDADE -> ENTREGA.\n' +
          '- Para cada etapa inclua: objetivo, comandos/ferramentas sugeridos (ex.: mitmproxy, Ghidra, JADX, Frida), evidência a registrar e o PROMPT pronto em bloco de código citável.\n' +
          '- Inclua os GATES aplicáveis com critérios de aceite verificáveis — escolha a esteira pelo tipo de alvo:\n' +
          '  * Esteira W (Web/Full-stack): W0 Escopo/Isolamento, W1 Superfície HTTP/DOM, W2 Bundles/Estado, W3 Arquitetura/Contratos, W4 Reconstrução Limpa, W5 Paridade Funcional, W6 Testes E2E, W7 Artefato/Documentação.\n' +
          '  * Esteira F (Firmware/Binários): F0 Extração/Hash, F1 Triage/Strings, F2 Descompilação/CFG, F3 I/O e Protocolos, F4 Emulação, F5 Paridade de Protocolos, F6 Fuzzing, F7 Assinatura/Liberação.\n' +
          '- Feche com um CHECKLIST DE ACEITE final no padrão TESS.\n' +
          '- Formate em Markdown com títulos, listas e blocos de código.\n\n' +
          'CONTEXTO DO ALVO FORNECIDO PELO ANALISTA:\n' +
          message
      }

      const conversationTitle =
        isFrameworkMode && !body.title
          ? '[FRAMEWORK] ' + message.slice(0, 30)
          : body.title || message.slice(0, 40)

      const conv = $ai.agent('tess-re-expert').getOrCreateConversation({
        user_id: userId,
        id: body.conversation_id || null,
        title: conversationTitle,
      })

      const isStream = body.stream === true

      if (isStream) {
        const iter = $ai.agent('tess-re-expert').chat({
          user_id: userId,
          conversation_id: conv.id,
          message: finalMessage,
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
        message: finalMessage,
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
