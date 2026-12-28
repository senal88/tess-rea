import pb from '@/lib/pocketbase/client'

export type CaseState =
  | 'ENTRADA'
  | 'ANALISE_SUPERFICIAL'
  | 'DESCONSTRUCAO'
  | 'MAPEAMENTO_ARQUITETURA'
  | 'RECONSTRUCAO'
  | 'VALIDACAO_PARIDADE'
  | 'ENTREGA'

export type CaseType = 'web' | 'binario' | 'dados' | 'mobile' | 'api' | 'offline'

export type CaseModality =
  | 'reconstrucao_limpa'
  | 'extensao_compativel'
  | 'auditoria_seguranca'
  | 'migracao_legado'

export interface CaseRecord {
  id: string
  slug: string
  type: CaseType
  modality: CaseModality
  objective: string
  state: CaseState
  current_stage?: string
  notes?: string
  created_by?: string
  created: string
  updated: string
}

export interface EvidenceRecord {
  id: string
  case_id: string
  stage: string
  description: string
  reference?: string
  result?: string
  tool_used?: string
  created: string
  updated: string
}

export interface GateRecord {
  id: string
  case_id?: string
  track: 'W' | 'F'
  gate_code: string
  name: string
  acceptance_criteria: string
  verification_method?: string
  completed?: boolean
  completed_at?: string
  notes?: string
  created: string
  updated: string
}

export type ReferenceCategory =
  | 'frontend'
  | 'ui_ux'
  | 'backend'
  | 'apis_externas'
  | 'skills'
  | 'features'
  | 'youtube'
  | 'outras_fontes'

export interface CaseReferenceRecord {
  id: string
  case_id: string
  category: ReferenceCategory
  title?: string
  url: string
  notes?: string
  created: string
  updated: string
}

export interface ChecklistItemRecord {
  id: string
  case_id?: string
  item_code: string
  category: string
  title: string
  requirement: string
  completed?: boolean
  verified_by?: string
  completed_at?: string
  created: string
  updated: string
}

export const CASE_STATES: CaseState[] = [
  'ENTRADA',
  'ANALISE_SUPERFICIAL',
  'DESCONSTRUCAO',
  'MAPEAMENTO_ARQUITETURA',
  'RECONSTRUCAO',
  'VALIDACAO_PARIDADE',
  'ENTREGA',
]

export const casesService = {
  async listCases(): Promise<CaseRecord[]> {
    return await pb.collection('cases').getFullList<CaseRecord>({
      sort: '-created',
    })
  },

  async getCaseById(id: string): Promise<CaseRecord> {
    return await pb.collection('cases').getOne<CaseRecord>(id)
  },

  async getCaseBySlug(slug: string): Promise<CaseRecord | null> {
    try {
      return await pb.collection('cases').getFirstListItem<CaseRecord>(`slug = "${slug}"`)
    } catch {
      return null
    }
  },

  async createCase(data: {
    slug: string
    type: CaseType
    modality: CaseModality
    objective: string
    notes?: string
  }): Promise<CaseRecord> {
    const userId = pb.authStore.record?.id
    const newCase = await pb.collection('cases').create<CaseRecord>({
      ...data,
      state: 'ENTRADA',
      current_stage: 'W0 / F0 - Entrada e Definição de Escopo',
      created_by: userId || null,
    })

    // Gera os gates iniciais para este caso (W0-W7 e F0-F7)
    await this.initializeGatesForCase(newCase.id)

    return newCase
  },

  async updateState(
    caseId: string,
    newState: CaseState,
    currentStage?: string,
  ): Promise<CaseRecord> {
    return await pb.collection('cases').update<CaseRecord>(caseId, {
      state: newState,
      ...(currentStage ? { current_stage: currentStage } : {}),
    })
  },

  async initializeGatesForCase(caseId: string): Promise<void> {
    const standardGates = [
      {
        track: 'W',
        gate_code: 'W0',
        name: 'Escopo e Isolamento do Alvo',
        acceptance_criteria:
          'Alvo espelhado em ambiente sandbox isolado; hash SHA-256 de todos os artefatos coletados gerado.',
      },
      {
        track: 'W',
        gate_code: 'W1',
        name: 'Superfície HTTP e Árvore DOM',
        acceptance_criteria:
          'Inventário completo de rotas navegadas, endpoints acionados e formulários mapeados.',
      },
      {
        track: 'W',
        gate_code: 'W2',
        name: 'Desempacotamento de Bundles e Estado',
        acceptance_criteria:
          'Estrutura de pastas, componentes principais e stores de estado mapeadas.',
      },
      {
        track: 'W',
        gate_code: 'W3',
        name: 'Arquitetura e Contratos OpenAPI',
        acceptance_criteria:
          'Especificação OpenAPI v3 completa com schemas de request/response para 100% dos endpoints.',
      },
      {
        track: 'W',
        gate_code: 'W4',
        name: 'Reconstrução Limpa em Código Autoral',
        acceptance_criteria:
          'Código reconstruído do zero em stack moderna sem cópia de código proprietário.',
      },
      {
        track: 'W',
        gate_code: 'W5',
        name: 'Paridade Funcional e Respostas de API',
        acceptance_criteria: '99%+ de paridade em payloads e fluxos críticos de negócio.',
      },
      {
        track: 'W',
        gate_code: 'W6',
        name: 'Testes Automatizados e Regressão E2E',
        acceptance_criteria:
          'Suite de testes E2E cobrindo caminhos felizes e de erro com dados de mock.',
      },
      {
        track: 'W',
        gate_code: 'W7',
        name: 'Artefato Homologado e Documentação',
        acceptance_criteria:
          'Documento de entrega TESS emitido com matriz de paridade e manual de operação.',
      },

      {
        track: 'F',
        gate_code: 'F0',
        name: 'Extração de Imagem e Hash Forense',
        acceptance_criteria:
          'Dump da imagem de firmware/binário com hash SHA-256 e cópia inalterada preservada.',
      },
      {
        track: 'F',
        gate_code: 'F1',
        name: 'Triage de Arquitetura e Strings',
        acceptance_criteria:
          'Identificação do conjunto de instruções, SO de destino, bibliotecas dinâmicas e strings chave.',
      },
      {
        track: 'F',
        gate_code: 'F2',
        name: 'Descompilação e Grafo de Fluxo (CFG)',
        acceptance_criteria:
          'Grafo de fluxo de controle mapeado para as principais rotinas e manipuladores de evento.',
      },
      {
        track: 'F',
        gate_code: 'F3',
        name: 'Mapeamento de I/O e Protocolos',
        acceptance_criteria:
          'Definição de pinouts, barramentos (UART/SPI/I2C) ou sockets de comunicação.',
      },
      {
        track: 'F',
        gate_code: 'F4',
        name: 'Re-implementação / Emulação',
        acceptance_criteria:
          'Harness capaz de executar ou emular o código em ambiente controlado x86/ARM.',
      },
      {
        track: 'F',
        gate_code: 'F5',
        name: 'Paridade de Protocolos e Mensagens',
        acceptance_criteria:
          'Respostas do emulador idênticas às do dispositivo físico para sequências gravadas.',
      },
      {
        track: 'F',
        gate_code: 'F6',
        name: 'Auditoria de Segurança e Fuzzing',
        acceptance_criteria:
          'Bateria de testes de robustez contra entradas malformadas e buffer overflows.',
      },
      {
        track: 'F',
        gate_code: 'F7',
        name: 'Assinatura e Liberação Técnica',
        acceptance_criteria:
          'Artefato limpo compilado, assinado e entregue com checklist de segurança.',
      },
    ]

    for (const g of standardGates) {
      try {
        await pb.collection('gates').create({
          case_id: caseId,
          track: g.track,
          gate_code: g.gate_code,
          name: g.name,
          acceptance_criteria: g.acceptance_criteria,
          completed: false,
        })
      } catch {
        // ignore duplicate
      }
    }
  },

  // Evidências
  async listEvidences(caseId: string): Promise<EvidenceRecord[]> {
    return await pb.collection('evidences').getFullList<EvidenceRecord>({
      filter: `case_id = "${caseId}"`,
      sort: '-created',
    })
  },

  async addEvidence(data: {
    case_id: string
    stage: string
    description: string
    reference?: string
    result?: string
    tool_used?: string
  }): Promise<EvidenceRecord> {
    return await pb.collection('evidences').create<EvidenceRecord>(data)
  },

  // Gates
  async listGates(caseId?: string): Promise<GateRecord[]> {
    const filter = caseId ? `case_id = "${caseId}"` : ''
    return await pb.collection('gates').getFullList<GateRecord>({
      filter,
      sort: 'gate_code',
    })
  },

  async toggleGate(gateId: string, completed: boolean, notes?: string): Promise<GateRecord> {
    return await pb.collection('gates').update<GateRecord>(gateId, {
      completed,
      completed_at: completed ? new Date().toISOString().split('T')[0] : null,
      ...(notes !== undefined ? { notes } : {}),
    })
  },

  // Referências
  async listReferences(caseId: string): Promise<CaseReferenceRecord[]> {
    return await pb.collection('case_references').getFullList<CaseReferenceRecord>({
      filter: `case_id = "${caseId}"`,
      sort: '-created',
    })
  },

  async addReference(data: {
    case_id: string
    category: ReferenceCategory
    url: string
    title?: string
    notes?: string
  }): Promise<CaseReferenceRecord> {
    return await pb.collection('case_references').create<CaseReferenceRecord>(data)
  },

  async deleteReference(id: string): Promise<void> {
    await pb.collection('case_references').delete(id)
  },

  // Checklist
  async listChecklist(caseId?: string): Promise<ChecklistItemRecord[]> {
    const filter = caseId ? `case_id = "${caseId}"` : ''
    return await pb.collection('checklist_items').getFullList<ChecklistItemRecord>({
      filter,
      sort: 'item_code',
    })
  },

  async toggleChecklistItem(
    itemId: string,
    completed: boolean,
    verifiedBy?: string,
  ): Promise<ChecklistItemRecord> {
    return await pb.collection('checklist_items').update<ChecklistItemRecord>(itemId, {
      completed,
      completed_at: completed ? new Date().toISOString().split('T')[0] : null,
      verified_by: completed ? verifiedBy || pb.authStore.record?.name || 'Analista TESS' : null,
    })
  },
}
