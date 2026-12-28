/// <reference path="../pb_data/types.d.ts" />

// Coleção "frameworks": frameworks de prompts gerados pelo agente TESS,
// salvos por caso (opcional) com conteúdo completo, tags e gatilho.
// Idempotente: se a coleção já existir, apenas garante os campos.
migrate(
  (app) => {
    let col
    try {
      col = app.findCollectionByNameOrId('frameworks')
    } catch (_) {
      col = null
    }

    if (!col) {
      col = new Collection({
        name: 'frameworks',
        type: 'base',
        listRule: "@request.auth.id != '' && created_by = @request.auth.id",
        viewRule: "@request.auth.id != '' && created_by = @request.auth.id",
        createRule: "@request.auth.id != '' && created_by = @request.auth.id",
        updateRule: "@request.auth.id != '' && created_by = @request.auth.id",
        deleteRule: "@request.auth.id != '' && created_by = @request.auth.id",
        fields: [
          { name: 'title', type: 'text', required: true },
          {
            name: 'target_type',
            type: 'select',
            values: ['web', 'binario', 'dados', 'mobile', 'api', 'offline'],
            maxSelect: 1,
          },
          {
            name: 'modality',
            type: 'select',
            values: [
              'reconstrucao_limpa',
              'extensao_compativel',
              'auditoria_seguranca',
              'migracao_legado',
            ],
            maxSelect: 1,
          },
          { name: 'trigger', type: 'text' },
          { name: 'objective', type: 'text' },
          { name: 'content', type: 'editor', maxSize: 10485760 },
          {
            name: 'case_id',
            type: 'relation',
            collectionId: app.findCollectionByNameOrId('cases').id,
            cascadeDelete: true,
            maxSelect: 1,
          },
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
        indexes: ['CREATE INDEX idx_frameworks_case ON frameworks (case_id, created DESC)'],
      })
      app.save(col)
    } else {
      // Garantia idempotente: campos que faltarem em instalações antigas
      const casesId = app.findCollectionByNameOrId('cases').id
      const wants = [
        'title',
        'target_type',
        'modality',
        'trigger',
        'objective',
        'content',
        'case_id',
        'created_by',
      ]
      for (const w of wants) {
        if (!col.fields.getByName(w)) {
          if (w === 'case_id') {
            col.fields.add(
              new RelationField({
                name: 'case_id',
                collectionId: casesId,
                cascadeDelete: true,
                maxSelect: 1,
              }),
            )
          } else if (w === 'created_by') {
            col.fields.add(
              new RelationField({
                name: 'created_by',
                collectionId: '_pb_users_auth_',
                cascadeDelete: false,
                maxSelect: 1,
              }),
            )
          } else if (w === 'content') {
            col.fields.add(new EditorField({ name: 'content', maxSize: 10485760 }))
          } else {
            col.fields.add(new TextField({ name: w }))
          }
        }
      }
      app.save(col)
    }
  },
  (app) => {
    try {
      const col = app.findCollectionByNameOrId('frameworks')
      app.delete(col)
    } catch (_) {}
  },
)
