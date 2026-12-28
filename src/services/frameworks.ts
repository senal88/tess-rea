import pb from '@/lib/pocketbase/client'
import type { CaseRecord } from '@/services/cases'

// Frameworks de prompts gerados pelo agente TESS (coleção "frameworks").
export type FrameworkTargetType = 'web' | 'binario' | 'dados' | 'mobile' | 'api' | 'offline'
export type FrameworkModality =
  | 'reconstrucao_limpa'
  | 'extensao_compativel'
  | 'auditoria_seguranca'
  | 'migracao_legado'

export interface FrameworkRecord {
  id: string
  title: string
  target_type: FrameworkTargetType
  modality: FrameworkModality
  trigger: string
  objective: string
  content: string
  case_id: string
  created_by: string
  created: string
  updated: string
  expand?: { case_id?: CaseRecord }
}

export const frameworksService = {
  async listAll(): Promise<FrameworkRecord[]> {
    return pb.collection('frameworks').getFullList<FrameworkRecord>({
      sort: '-created',
      expand: 'case_id',
    })
  },

  async listByCase(caseId: string): Promise<FrameworkRecord[]> {
    return pb.collection('frameworks').getFullList<FrameworkRecord>({
      filter: `case_id = "${caseId}"`,
      sort: '-created',
    })
  },

  async create(data: {
    title: string
    target_type: FrameworkTargetType
    modality: FrameworkModality
    trigger: string
    objective: string
    content: string
    case_id: string
    created_by: string
  }): Promise<FrameworkRecord> {
    return pb.collection('frameworks').create<FrameworkRecord>(data)
  },

  async remove(id: string): Promise<void> {
    await pb.collection('frameworks').delete(id)
  },
}
