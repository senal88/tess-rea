migrate(
  (app) => {
    // 1. Seed admin user se não existir
    const users = app.findCollectionByNameOrId('_pb_users_auth_')
    let adminUserId = ''
    try {
      const existing = app.findAuthRecordByEmail(
        '_pb_users_auth_',
        'luizfernandomoreirasena@gmail.com',
      )
      adminUserId = existing.id
    } catch (_) {
      const admin = new Record(users)
      admin.setEmail('luizfernandomoreirasena@gmail.com')
      admin.setPassword($security.randomString(32))
      admin.setVerified(true)
      admin.set('name', 'Analista TESS')
      app.save(admin)
      adminUserId = admin.id
    }

    // 2. Seed use_cases UC-01 a UC-11
    const useCasesCol = app.findCollectionByNameOrId('use_cases')
    const useCasesData = [
      {
        code: 'UC-01',
        title: 'Desofuscação e Mapeamento de Bundle Web SPA',
        category: 'web',
        description:
          'Desconstrução de artefatos web minificados (Webpack, Vite, Rollup) recuperando árvore de módulos, AST e contratos de componentes.',
        flow: 'Captura de assets -> Extração de Sourcemaps (quando disponíveis) ou AST Parsing -> Reconstituição de rotas e stores de estado -> Mapeamento de componentes.',
        status: 'ativo',
        rule: 'NUNCA injetar scripts no servidor alvo; toda análise deve ocorrer no espelho local com mock de assets.',
        tools: 'Chrome DevTools, Source-map-explorer, Webpack-unpack, shuji, Babel parser',
      },
      {
        code: 'UC-02',
        title: 'Mapeamento de APIs Ocultas e Endpoints Privados',
        category: 'web',
        description:
          'Interceptação sistemática de requisições HTTP/WebSocket para inferência de esquemas OpenAPI e parâmetros de query/payload.',
        flow: 'Navegação automatizada com HAR recorder -> Clusterização de endpoints -> Inferência de schema JSON/GraphQL -> Documentação OpenAPI v3.',
        status: 'ativo',
        rule: 'Limitar requisições de sonda para não gerar sobrecarga ou negação de serviço no ambiente de homologação.',
        tools: 'mitmproxy, Charles, Burp Suite, Postman, Prism mock',
      },
      {
        code: 'UC-03',
        title: 'Auditoria de Fluxo de Autenticação e Tokens de Sessão',
        category: 'web',
        description:
          'Rastreamento do ciclo de vida de credenciais, handshake OAuth2/OIDC, renovação de tokens JWT e mecanismos de CSRF.',
        flow: 'Login interceptado -> Identificação de cookies SameSite e headers Authorization -> Verificação de assinatura e claims de JWT -> Teste de expiração.',
        status: 'ativo',
        rule: 'Usar estritamente credenciais de teste fornecidas pelo cliente institucional.',
        tools: 'jwt.io, Burp Sequencer, curl, jq',
      },
      {
        code: 'UC-04',
        title: 'Descompilação e Análise Estática de Binários Nativos',
        category: 'binario',
        description:
          'Extração de símbolos, fluxo de execução (CFG) e lógica de proteção contra engenharia reversa em executáveis x86_64 e ARM.',
        flow: 'Hashing SHA-256 e verificação de Packer -> Carregamento em descompilador -> Identificação de chamadas de sistema (syscalls) -> Reconstituição de pseudocódigo C/Rust.',
        status: 'ativo',
        rule: 'Executar exclusivamente em sandbox desprovida de conexão com rede corporativa.',
        tools: 'Ghidra, IDA Free, Radare2, Binary Ninja, objdump, ldd',
      },
      {
        code: 'UC-05',
        title: 'Engenharia Reversa de Protocolo de Rede Proprietário',
        category: 'dados',
        description:
          'Decodificação de protocolos binários sobre TCP/UDP e WebSocket para construção de parsers e geradores de pacotes.',
        flow: 'Captura de PCAP com tráfego bidirecional -> Identificação de delimitadores de frame, magic bytes e checksums -> Especificação de gramática de pacotes.',
        status: 'ativo',
        rule: 'Preservar integridade dos dumps de tráfego com carimbo de tempo e hash das capturas.',
        tools: 'Wireshark, Scapy, Kaitai Struct, tshark',
      },
      {
        code: 'UC-06',
        title: 'Esquematização e Migração de Armazenamento Local',
        category: 'dados',
        description:
          'Inspeção e extração de esquemas de dados persistidos em IndexedDB, SQLite, LevelDB e LocalStorage de aplicações clientes.',
        flow: 'Cópia forense do diretório de dados -> Leitura de headers de tabelas -> Dump de registros e inferência de relacionamentos -> Criação de DDL compatível.',
        status: 'ativo',
        rule: 'Anonimizar dados sensíveis e pessoais (LGPD) antes de registrar esquemas nas evidências.',
        tools: 'sqlite3, sqlitebrowser, leveldb-dump, IndexedDB Inspector',
      },
      {
        code: 'UC-07',
        title: 'Identificação de Algoritmos Criptográficos e Ofuscação',
        category: 'binario',
        description:
          'Detecção de rotinas de criptografia customizadas, vetores de inicialização estáticos e chaves incorporadas em binários e scripts.',
        flow: 'Busca de constantes criptográficas conhecidas (S-boxes, magic numbers) -> Rastreio de entrada/saída de buffers -> Verificação de entropia.',
        status: 'ativo',
        rule: 'Não divulgar chaves ou vetores sensíveis fora do relatório confidencial do cliente.',
        tools: 'YARA, Capa, PEiD, FindCrypt, CyberChef',
      },
      {
        code: 'UC-08',
        title: 'Reconstrução Limpa de Design System e UI/UX',
        category: 'web',
        description:
          'Extração de tokens de design (cores, tipografia, espaçamentos) e árvore de componentes para reimplementação em React moderno.',
        flow: 'Inspeção de CSSOM e variáveis computadas -> Mapeamento de estados (hover, active, disabled) -> Construção de biblioteca shadcn/Tailwind com paridade visual.',
        status: 'ativo',
        rule: 'Código fonte do frontend reconstruído deve ser 100% autoral, sem reaproveitamento de código-fonte proprietário do alvo.',
        tools: 'Chrome Styles Inspector, Figma, Storybook, TailwindCSS',
      },
      {
        code: 'UC-09',
        title: 'Isolamento e Formalização de Regras de Negócio',
        category: 'dados',
        description:
          'Extração de tabelas de decisão, fórmulas de precificação e validações contábeis dispersas no código legado.',
        flow: 'Rastreio de entradas e saídas de funções críticas -> Construção de matriz de casos de teste com valores limite -> Documentação de especificação matemática.',
        status: 'ativo',
        rule: 'Validar paridade de cálculo com precisão de centavos e arredondamentos idênticos.',
        tools: 'Vitest, Zod, Jest, Planilhas de Paridade',
      },
      {
        code: 'UC-10',
        title: 'Auditoria de Dependências e SBOM Reversa',
        category: 'offline',
        description:
          'Identificação de bibliotecas de terceiros, frameworks e licenças embutidas no artefato analisado para compor o SBOM.',
        flow: 'Análise de strings e assinaturas de pacotes -> Cruzamento com bases NVD/OSV -> Geração de arquivo CycloneDX/SPDX.',
        status: 'ativo',
        rule: 'Sinalizar imediatamente violações de licença incompatíveis (ex: GPL em projetos fechados).',
        tools: 'Syft, Grype, RetireJS, OSV-Scanner',
      },
      {
        code: 'UC-11',
        title: 'Ambiente Simulado e Mock de Infraestrutura Offline',
        category: 'offline',
        description:
          'Construção de harness de testes e emuladores de serviços externos para reprodução autônoma do sistema alvo.',
        flow: 'Gravação de respostas reais das APIs -> Criação de servidor de mocks determinístico -> Configuração de DNS/Hosts para redirecionamento transparente.',
        status: 'ativo',
        rule: 'Garantir que o harness possa rodar 100% desconectado da internet (air-gapped).',
        tools: 'Mockoon, WireMock, Docker, dnsmasq',
      },
    ]

    for (const uc of useCasesData) {
      try {
        app.findFirstRecordByData('use_cases', 'code', uc.code)
      } catch (_) {
        const rec = new Record(useCasesCol)
        rec.set('code', uc.code)
        rec.set('title', uc.title)
        rec.set('category', uc.category)
        rec.set('description', uc.description)
        rec.set('flow', uc.flow)
        rec.set('status', uc.status)
        rec.set('rule', uc.rule)
        rec.set('tools', uc.tools)
        app.save(rec)
      }
    }

    // 3. Seed caso exemplar de demonstração REA
    const casesCol = app.findCollectionByNameOrId('cases')
    let sampleCaseId = ''
    try {
      const existingCase = app.findFirstRecordByData('cases', 'slug', 'rea-core-gateway-2025')
      sampleCaseId = existingCase.id
    } catch (_) {
      const sampleCase = new Record(casesCol)
      sampleCase.set('slug', 'rea-core-gateway-2025')
      sampleCase.set('type', 'api')
      sampleCase.set('modality', 'reconstrucao_limpa')
      sampleCase.set(
        'objective',
        'Reconstrução limpa do gateway legado de processamento de pedidos com paridade OpenAPI e paridade de regras de cálculo.',
      )
      sampleCase.set('state', 'MAPEAMENTO_ARQUITETURA')
      sampleCase.set('current_stage', 'W3 - Contratos e Diagrama de Arquitetura')
      sampleCase.set('notes', 'Alvo isolado em sandbox. Regra de ouro seguida rigorosamente.')
      if (adminUserId) sampleCase.set('created_by', adminUserId)
      app.save(sampleCase)
      sampleCaseId = sampleCase.id
    }

    // 4. Seed Gates W0 a W7 e F0 a F7 (catálogo padrão e gates vinculados ao caso de exemplo)
    const gatesCol = app.findCollectionByNameOrId('gates')
    const gatesCatalog = [
      {
        track: 'W',
        gate_code: 'W0',
        name: 'Escopo e Isolamento do Alvo',
        acceptance_criteria:
          'Alvo espelhado em ambiente sandbox isolado; hash SHA-256 de todos os artefatos coletados gerado.',
        verification_method: 'Conferência de hashes e teste de isolamento de rede.',
      },
      {
        track: 'W',
        gate_code: 'W1',
        name: 'Superfície HTTP e Árvore DOM',
        acceptance_criteria:
          'Inventário completo de rotas navegadas, endpoints acionados e formulários mapeados.',
        verification_method: 'Relatório de arquivo HAR e sitemap gerado.',
      },
      {
        track: 'W',
        gate_code: 'W2',
        name: 'Desempacotamento de Bundles e Estado',
        acceptance_criteria:
          'Estrutura de pastas, componentes principais e stores de estado mapeadas.',
        verification_method: 'Árvore de módulos extraída e inspecionada.',
      },
      {
        track: 'W',
        gate_code: 'W3',
        name: 'Arquitetura e Contratos OpenAPI',
        acceptance_criteria:
          'Especificação OpenAPI v3 completa com schemas de request/response para 100% dos endpoints.',
        verification_method: 'Validação Swagger/Spectral sem erros críticos.',
      },
      {
        track: 'W',
        gate_code: 'W4',
        name: 'Reconstrução Limpa em Código Autoral',
        acceptance_criteria:
          'Código reconstruído do zero em stack moderna sem cópia de código proprietário.',
        verification_method: 'Auditoria de similaridade e revisão de clean-room.',
      },
      {
        track: 'W',
        gate_code: 'W5',
        name: 'Paridade Funcional e Respostas de API',
        acceptance_criteria: '99%+ de paridade em payloads e fluxos críticos de negócio.',
        verification_method: 'Bateria de testes comparativos de payload (diff test).',
      },
      {
        track: 'W',
        gate_code: 'W6',
        name: 'Testes Automatizados e Regressão E2E',
        acceptance_criteria:
          'Suite de testes E2E cobrindo caminhos felizes e de erro com dados de mock.',
        verification_method: 'Execução automatizada em CI com 100% de aprovação.',
      },
      {
        track: 'W',
        gate_code: 'W7',
        name: 'Artefato Homologado e Documentação',
        acceptance_criteria:
          'Documento de entrega TESS emitido com matriz de paridade e manual de operação.',
        verification_method: 'Assinatura do relatório pelo líder técnico de engenharia reversa.',
      },

      {
        track: 'F',
        gate_code: 'F0',
        name: 'Extração de Imagem e Hash Forense',
        acceptance_criteria:
          'Dump da imagem de firmware/binário com hash SHA-256 e cópia inalterada preservada.',
        verification_method: 'Comparação binária de integridade bit-a-bit.',
      },
      {
        track: 'F',
        gate_code: 'F1',
        name: 'Triage de Arquitetura e Strings',
        acceptance_criteria:
          'Identificação do conjunto de instruções, SO de destino, bibliotecas dinâmicas e strings chave.',
        verification_method: 'Relatório de cabeçalho ELF/PE/Mach-O e strings extraídas.',
      },
      {
        track: 'F',
        gate_code: 'F2',
        name: 'Descompilação e Grafo de Fluxo (CFG)',
        acceptance_criteria:
          'Grafo de fluxo de controle mapeado para as principais rotinas e manipuladores de evento.',
        verification_method: 'Projeto de descompilação estruturado no Ghidra/IDA.',
      },
      {
        track: 'F',
        gate_code: 'F3',
        name: 'Mapeamento de I/O e Protocolos',
        acceptance_criteria:
          'Definição de pinouts, barramentos (UART/SPI/I2C) ou sockets de comunicação.',
        verification_method: 'Especificação de frames de protocolo documentada.',
      },
      {
        track: 'F',
        gate_code: 'F4',
        name: 'Re-implementação / Emulação',
        acceptance_criteria:
          'Harness capaz de executar ou emular o código em ambiente controlado x86/ARM.',
        verification_method: 'Execução sem crashes no emulador QEMU/Unicorn.',
      },
      {
        track: 'F',
        gate_code: 'F5',
        name: 'Paridade de Protocolos e Mensagens',
        acceptance_criteria:
          'Respostas do emulador idênticas às do dispositivo físico para sequências gravadas.',
        verification_method: 'Teste de replay de pacotes com diff de resposta nulo.',
      },
      {
        track: 'F',
        gate_code: 'F6',
        name: 'Auditoria de Segurança e Fuzzing',
        acceptance_criteria:
          'Bateria de testes de robustez contra entradas malformadas e buffer overflows.',
        verification_method: 'AFL++/Radamsa sem descoberta de falhas críticas.',
      },
      {
        track: 'F',
        gate_code: 'F7',
        name: 'Assinatura e Liberação Técnica',
        acceptance_criteria:
          'Artefato limpo compilado, assinado e entregue com checklist de segurança.',
        verification_method: 'Aprovação final do comitê técnico TESS.',
      },
    ]

    for (const g of gatesCatalog) {
      try {
        app.findFirstRecordByFilter(
          'gates',
          `case_id = '${sampleCaseId}' && gate_code = '${g.gate_code}'`,
        )
      } catch (_) {
        const rec = new Record(gatesCol)
        rec.set('case_id', sampleCaseId)
        rec.set('track', g.track)
        rec.set('gate_code', g.gate_code)
        rec.set('name', g.name)
        rec.set('acceptance_criteria', g.acceptance_criteria)
        rec.set('verification_method', g.verification_method)
        // Gates W0, W1 e W2 concluídos no caso de exemplo
        const isCompleted = g.track === 'W' && ['W0', 'W1', 'W2'].includes(g.gate_code)
        rec.set('completed', isCompleted)
        if (isCompleted) {
          rec.set('completed_at', new Date().toISOString().split('T')[0])
          rec.set('notes', 'Aprovado na sessão de homologação preliminar TESS.')
        }
        app.save(rec)
      }
    }

    // 5. Seed Evidências do caso de exemplo
    const evidencesCol = app.findCollectionByNameOrId('evidences')
    const sampleEvidences = [
      {
        stage: 'W0 - Escopo e Isolamento',
        description:
          'Coleta de bundle e dump de pacotes HTTP. Hash SHA-256 do arquivo principal: a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890.',
        reference: 'EVID-001-HASH-SHA256.txt',
        result: 'Integridade confirmada. Artefato intocado em sandbox.',
        tool_used: 'sha256sum',
      },
      {
        stage: 'W1 - Superfície HTTP',
        description:
          'Captura de 42 endpoints REST com métodos GET/POST e estruturas de cabeçalho Bearer.',
        reference: 'HAR-CAPTURE-SESSION-20250110.har',
        result: 'Superfície catalogada em matriz de contratos.',
        tool_used: 'mitmproxy v10.4',
      },
      {
        stage: 'W2 - Desempacotamento de Bundles',
        description:
          'Extração de sourcemaps de homologação revelando 18 módulos de cálculo de tributos e taxas.',
        reference: 'AST-TAX-MODULES-DUMP.json',
        result: 'Algoritmos de cálculo isolados para reconstrução limpa.',
        tool_used: 'source-map-explorer + Babel AST',
      },
    ]

    for (const ev of sampleEvidences) {
      try {
        app.findFirstRecordByFilter(
          'evidences',
          `case_id = '${sampleCaseId}' && reference = '${ev.reference}'`,
        )
      } catch (_) {
        const rec = new Record(evidencesCol)
        rec.set('case_id', sampleCaseId)
        rec.set('stage', ev.stage)
        rec.set('description', ev.description)
        rec.set('reference', ev.reference)
        rec.set('result', ev.result)
        rec.set('tool_used', ev.tool_used)
        app.save(rec)
      }
    }

    // 6. Seed Case References nas 8 categorias exigidas
    const refsCol = app.findCollectionByNameOrId('case_references')
    const sampleRefs = [
      {
        category: 'frontend',
        title: 'Repositório de Interface Limpa',
        url: 'https://github.com/shadcn-ui/ui',
        notes: 'Biblioteca base para paridade visual dos componentes de formulário.',
      },
      {
        category: 'ui_ux',
        title: 'Guia de Estilos e Design Tokens',
        url: 'https://tailwindcss.com/docs',
        notes: 'Mapeamento de paleta de cores e tipografia da interface alvo.',
      },
      {
        category: 'backend',
        title: 'Documentação de Arquitetura Limpa',
        url: 'https://pocketbase.io/docs',
        notes: 'Padrão de persistência e regras de acesso RLS para a reconstrução.',
      },
      {
        category: 'apis_externas',
        title: 'Especificação OpenAPI v3',
        url: 'https://spec.openapis.org/oas/v3.1.0',
        notes: 'Padrão canônico de documentação dos contratos mapeados.',
      },
      {
        category: 'skills',
        title: 'Metodologia de Engenharia Reversa Clean-Room',
        url: 'https://en.wikipedia.org/wiki/Clean_room_design',
        notes: 'Garantia de conformidade legal e isolamento de autoria.',
      },
      {
        category: 'features',
        title: 'Catálogo de Ferramentas de Proxy e Análise',
        url: 'https://mitmproxy.org',
        notes: 'Instrumentação de tráfego HTTP/HTTPS em ambiente de laboratório.',
      },
      {
        category: 'youtube',
        title: 'Vídeo Técnico: Engenharia Reversa de Web Bundles',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        notes: 'Tutorial metodológico de extração de AST e reconstrução de rotas.',
      },
      {
        category: 'outras_fontes',
        title: 'Awesome Reverse Engineering Hub',
        url: 'https://github.com/mytechnotalent/Reverse-Engineering',
        notes: 'Repositório de referências comunitárias abertas para consulta.',
      },
    ]

    for (const ref of sampleRefs) {
      try {
        app.findFirstRecordByFilter(
          'case_references',
          `case_id = '${sampleCaseId}' && category = '${ref.category}'`,
        )
      } catch (_) {
        const rec = new Record(refsCol)
        rec.set('case_id', sampleCaseId)
        rec.set('category', ref.category)
        rec.set('title', ref.title)
        rec.set('url', ref.url)
        rec.set('notes', ref.notes)
        app.save(rec)
      }
    }

    // 7. Seed Checklist Final de Aceite TESS
    const checklistCol = app.findCollectionByNameOrId('checklist_items')
    const checklistData = [
      {
        item_code: 'CHK-01',
        category: 'Integridade do Alvo',
        title: 'Preservação da Regra de Ouro',
        requirement: 'Confirmação de que o alvo nunca foi editado ou corrompido durante a análise.',
        completed: true,
      },
      {
        item_code: 'CHK-02',
        category: 'Rastreabilidade',
        title: 'Logs e Hashes das Evidências',
        requirement:
          'Todas as capturas e dumps possuem carimbo de data, ferramenta utilizada e hash criptográfico.',
        completed: true,
      },
      {
        item_code: 'CHK-03',
        category: 'Contratos de Interface',
        title: 'Validação OpenAPI / Schemas',
        requirement: '100% dos endpoints identificados possuem schemas de entrada e saída tipados.',
        completed: false,
      },
      {
        item_code: 'CHK-04',
        category: 'Clean-Room Design',
        title: 'Autoria Limpa do Código Novo',
        requirement:
          'Declaração de autoria limpa garantindo ausência de cópia direta de código proprietário.',
        completed: false,
      },
      {
        item_code: 'CHK-05',
        category: 'Paridade de Resultados',
        title: 'Homologação de Diff Zero',
        requirement:
          'Execução de baterias de testes comparativos comprovando equivalência de cálculos e respostas.',
        completed: false,
      },
      {
        item_code: 'CHK-06',
        category: 'Segurança e Conformidade',
        title: 'Expurgo de Credenciais e PII',
        requirement:
          'Nenhum dado pessoal (LGPD) ou chave de produção mantido no repositório final de artefatos.',
        completed: true,
      },
      {
        item_code: 'CHK-07',
        category: 'Documentação de Entrega',
        title: 'Dossiê Técnico TESS',
        requirement:
          'Emissão do relatório final com sumário executivo, matriz de paridade e instruções de deploy.',
        completed: false,
      },
    ]

    for (const chk of checklistData) {
      try {
        app.findFirstRecordByFilter(
          'checklist_items',
          `case_id = '${sampleCaseId}' && item_code = '${chk.item_code}'`,
        )
      } catch (_) {
        const rec = new Record(checklistCol)
        rec.set('case_id', sampleCaseId)
        rec.set('item_code', chk.item_code)
        rec.set('category', chk.category)
        rec.set('title', chk.title)
        rec.set('requirement', chk.requirement)
        rec.set('completed', chk.completed)
        if (chk.completed) {
          rec.set('completed_at', new Date().toISOString().split('T')[0])
          rec.set('verified_by', 'Analista TESS')
        }
        app.save(rec)
      }
    }
  },
  (app) => {
    // down migration
  },
)
