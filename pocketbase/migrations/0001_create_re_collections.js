migrate(
  (app) => {
    // 1. use_cases (UC-01 a UC-11)
    const useCases = new Collection({
      name: 'use_cases',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'code', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        {
          name: 'category',
          type: 'select',
          required: true,
          values: ['web', 'binario', 'dados', 'offline'],
          maxSelect: 1,
        },
        { name: 'description', type: 'text' },
        { name: 'flow', type: 'text' },
        {
          name: 'status',
          type: 'select',
          values: ['ativo', 'em_revisao', 'concluido', 'planejado'],
          maxSelect: 1,
        },
        { name: 'rule', type: 'text' },
        { name: 'tools', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_use_cases_code ON use_cases (code)'],
    })
    app.save(useCases)

    // 2. cases (casos de engenharia reversa REA)
    const cases = new Collection({
      name: 'cases',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        { name: 'slug', type: 'text', required: true },
        {
          name: 'type',
          type: 'select',
          required: true,
          values: ['web', 'binario', 'dados', 'mobile', 'api', 'offline'],
          maxSelect: 1,
        },
        {
          name: 'modality',
          type: 'select',
          required: true,
          values: [
            'reconstrucao_limpa',
            'extensao_compativel',
            'auditoria_seguranca',
            'migracao_legado',
          ],
          maxSelect: 1,
        },
        { name: 'objective', type: 'text', required: true },
        {
          name: 'state',
          type: 'select',
          required: true,
          values: [
            'ENTRADA',
            'ANALISE_SUPERFICIAL',
            'DESCONSTRUCAO',
            'MAPEAMENTO_ARQUITETURA',
            'RECONSTRUCAO',
            'VALIDACAO_PARIDADE',
            'ENTREGA',
          ],
          maxSelect: 1,
        },
        { name: 'current_stage', type: 'text' },
        { name: 'notes', type: 'text' },
        {
          name: 'created_by',
          type: 'relation',
          collectionId: '_pb_users_auth_',
          cascadeDelete: false,
          maxSelect: 1,
        },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_cases_slug ON cases (slug)'],
    })
    app.save(cases)

    const casesId = app.findCollectionByNameOrId('cases').id

    // 3. evidences (evidências e eventos por caso)
    const evidences = new Collection({
      name: 'evidences',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'case_id',
          type: 'relation',
          required: true,
          collectionId: casesId,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'stage', type: 'text', required: true },
        { name: 'description', type: 'text', required: true },
        { name: 'reference', type: 'text' },
        { name: 'result', type: 'text' },
        { name: 'tool_used', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(evidences)

    // 4. gates (W0-W7 e F0-F7 por caso ou catálogo global de gates de verificação)
    const gates = new Collection({
      name: 'gates',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'case_id',
          type: 'relation',
          collectionId: casesId,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'track', type: 'select', required: true, values: ['W', 'F'], maxSelect: 1 },
        { name: 'gate_code', type: 'text', required: true },
        { name: 'name', type: 'text', required: true },
        { name: 'acceptance_criteria', type: 'text', required: true },
        { name: 'verification_method', type: 'text' },
        { name: 'completed', type: 'bool' },
        { name: 'completed_at', type: 'date' },
        { name: 'notes', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(gates)

    // 5. case_references (URLs de referência por caso nas 8 categorias)
    const caseReferences = new Collection({
      name: 'case_references',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'case_id',
          type: 'relation',
          required: true,
          collectionId: casesId,
          cascadeDelete: true,
          maxSelect: 1,
        },
        {
          name: 'category',
          type: 'select',
          required: true,
          values: [
            'frontend',
            'ui_ux',
            'backend',
            'apis_externas',
            'skills',
            'features',
            'youtube',
            'outras_fontes',
          ],
          maxSelect: 1,
        },
        { name: 'title', type: 'text' },
        { name: 'url', type: 'url', required: true },
        { name: 'notes', type: 'text' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(caseReferences)

    // 6. checklist_items (Checklist final de aceite TESS com itens marcados)
    const checklistItems = new Collection({
      name: 'checklist_items',
      type: 'base',
      listRule: "@request.auth.id != ''",
      viewRule: "@request.auth.id != ''",
      createRule: "@request.auth.id != ''",
      updateRule: "@request.auth.id != ''",
      deleteRule: "@request.auth.id != ''",
      fields: [
        {
          name: 'case_id',
          type: 'relation',
          collectionId: casesId,
          cascadeDelete: true,
          maxSelect: 1,
        },
        { name: 'item_code', type: 'text', required: true },
        { name: 'category', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'requirement', type: 'text', required: true },
        { name: 'completed', type: 'bool' },
        { name: 'verified_by', type: 'text' },
        { name: 'completed_at', type: 'date' },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
    })
    app.save(checklistItems)
  },
  (app) => {
    const collections = [
      'checklist_items',
      'case_references',
      'gates',
      'evidences',
      'cases',
      'use_cases',
    ]
    for (const name of collections) {
      try {
        const col = app.findCollectionByNameOrId(name)
        app.delete(col)
      } catch (_) {}
    }
  },
)
