import pb from '@/lib/pocketbase/client'

export interface UseCase {
  id: string
  code: string
  title: string
  category: 'web' | 'binario' | 'dados' | 'offline'
  description: string
  flow: string
  status: 'ativo' | 'em_revisao' | 'concluido' | 'planejado'
  rule: string
  tools: string
  created: string
  updated: string
}

export const useCasesService = {
  async listAll(): Promise<UseCase[]> {
    const records = await pb.collection('use_cases').getFullList<UseCase>({
      sort: 'code',
    })
    return records
  },

  async getById(id: string): Promise<UseCase> {
    return await pb.collection('use_cases').getOne<UseCase>(id)
  },

  async filterByCategory(category: string): Promise<UseCase[]> {
    if (!category || category === 'todas') {
      return this.listAll()
    }
    return await pb.collection('use_cases').getFullList<UseCase>({
      filter: `category = "${category}"`,
      sort: 'code',
    })
  },
}
