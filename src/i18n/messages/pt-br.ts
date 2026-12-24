import ai from '../workbenches/ai/pt-br';
import core from '../workbenches/core/pt-br';
import crypto from '../workbenches/crypto/pt-br';
import type { AppMessages } from './en';

const ptBr: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Ferramentas locais para desenvolvedores',
    siteDescription:
      'Utilitários locais no navegador para desenvolvedores: Base64, JWT e JOSE, fluxos SSE, diff de prompts, JSON/YAML/TOML, timestamps/cron, IDs, Pydantic/JSON Schema, traces de agente, logs MCP, tokens BPE e conversão de requisições LLM.',
    ogTitle: 'tools.fogapps.com — Ferramentas locais para desenvolvedores',
    ogDescription:
      'Bancadas rápidas e locais no navegador com Web APIs nativas e Web Crypto. Seus dados permanecem no seu dispositivo.',
    twitterDescription:
      'Ferramentas locais para desenvolvedores por Wh1isper: Base64, JWT/JOSE, formatos de dados, cron, tokens e protocolos LLM.',
  },
  nav: {
    skipToContent: 'Ir para o conteúdo principal',
    allTools: 'Todas as ferramentas',
    chooseTool: 'Escolher uma ferramenta',
    toolNavigation: 'Navegação de ferramentas',
    localOnly: 'Somente local',
    localOnlyTitle:
      'Processa entradas localmente via Web APIs e Web Crypto (buscar explicitamente uma URL JWKS no JWT é a única requisição remota)',
    languageLabel: 'Alterar idioma',
    followBrowser: 'Seguir navegador ({language})',
    loadError: 'Não foi possível carregar o pacote de idioma. Tente novamente.',
    retry: 'Tentar novamente',
    loading: 'Carregando…',
  },
  hub: {
    headline: 'Ferramentas de desenvolvimento no seu navegador',
    description:
      'Compare configurações, reproduza streams e inspecione tokens ou chamadas de ferramentas localmente. Suas entradas ficam neste dispositivo.',
    filterPlaceholder: 'Buscar ferramenta: JSON, Cron, Gemini…',
    filterClear: 'Limpar',
    noMatches: 'Nenhuma ferramenta corresponde a este filtro.',
    countLabel: '{shown} de {total} ferramentas',
    quickAccess: 'Acesso rápido',
    favorites: 'Favoritos',
    recent: 'Recentes',
    availableTools: 'Ferramentas disponíveis',
    addFavorite: 'Adicionar {tool} aos favoritos',
    removeFavorite: 'Remover {tool} dos favoritos',
    openTool: 'Abrir {tool}',
    staticRuntimeNote:
      'Executa localmente no navegador usando Web APIs nativas e Web Crypto. Ative o JavaScript para usar a bancada interativa.',
    staticJwtRuntimeNote:
      'Executa localmente no navegador via Web Crypto. Apenas clicar em “Buscar URL JWKS” faz uma requisição de rede direta e explícita do seu navegador; as respostas nunca são armazenadas em cache.',
  },
  categories: {
    encoding: 'Codificação e tokens',
    data: 'Dados e esquemas',
    time: 'Tempo e IDs',
    streaming: 'Streams e traces',
    ai: 'Ferramentas de IA',
  },
  tools: {
    base64: {
      title: 'Bancada Base64',
      navLabel: 'Base64',
      shortDescription:
        'Codifique ou decodifique texto, hexadecimal, arquivos e Data URLs. Alterne entre Base64 padrão e Base64URL.',
      metaTitle: 'Bancada Base64 — tools.fogapps.com',
      metaDescription:
        'Bancada local RFC 4648 Base64 e Base64URL para texto UTF-8, bytes hexadecimais, arquivos e Data URLs.',
      highlights: ['Padrão e URL-Safe', 'UTF-8 e bytes hex', 'Arquivos e Data URL'],
      capabilities: [
        'Codificação e decodificação RFC 4648 Padrão (+ / =) e Base64URL (- _)',
        'Conversão bidirecional entre texto UTF-8 e bytes hexadecimais com quebra opcional de 64 caracteres PEM ou 76 caracteres MIME',
        'Decodificação tolerante com preenchimento automático e validação estrita de bits finais canônicos da RFC 4648',
        'Codificação local de arquivos para Base64 / Data URL com pré-visualização de imagem e detecção MIME por magic bytes',
      ],
      searchTerms: ['codificar', 'decodificar', 'arquivo', 'imagem'],
    },
    jwt: {
      title: 'Bancada JWT e JOSE',
      navLabel: 'JWT',
      shortDescription:
        'Inspecione, assine e verifique JWS, criptografe ou descriptografe JWE e converta chaves entre PEM e JWK.',
      metaTitle: 'Bancada JWT e JOSE — tools.fogapps.com',
      metaDescription:
        'Bancada local compatível com RFC para JWT, JWS, JWE e JWK usando Web Crypto, com busca explícita opcional de URL JWKS.',
      highlights: ['Verificar e assinar JWS', 'Criptografar JWE', 'Estúdio de chaves e JWK'],
      capabilities: [
        'Inspecionar e verificar tokens JWS compactos (HS*, RS*, PS*, ES*, EdDSA) com chaves PEM, X.509, JWK ou JWKS',
        'Tabela anotada de claims RFC 7519 e OIDC com verificações independentes de assinatura e claims',
        'Assinar JWS e criptografar/descriptografar tokens JWE compactos localmente via Web Crypto do navegador',
        'Estúdio de chaves e JWK para gerar chaves, converter PEM/JWK e calcular impressões digitais SHA-256 RFC 7638',
        'Exceção remota explícita: apenas clicar em “Buscar URL JWKS” acessa diretamente um servidor remoto pelo seu navegador',
      ],
      searchTerms: ['assinatura', 'verificar', 'criptografar', 'chave'],
    },
    sse: {
      title: 'Visualizador de fluxo SSE',
      navLabel: 'SSE',
      shortDescription:
        'Reproduza uma captura SSE evento por evento e reconstrua o texto em streaming da OpenAI ou Anthropic.',
      metaTitle: 'Visualizador de fluxo SSE — tools.fogapps.com',
      metaDescription:
        'Inspecione e reproduza capturas de Server-Sent Events localmente no seu navegador.',
      highlights: ['Linha do tempo', 'Reprodução local', 'Deltas de texto'],
      capabilities: [
        'Analisar capturas UTF-8 de Server-Sent Events coladas ou importadas seguindo o enquadramento WHATWG SSE',
        'Inspecionar eventos disparados e blocos de comentário/controle sem abrir conexão de rede ao vivo',
        'Avançar passo a passo ou reproduzir a linha do tempo e reconstruir deltas de texto da OpenAI ou Anthropic localmente',
      ],
      searchTerms: ['eventos', 'reprodução', 'linha do tempo'],
    },
    'prompt-diff': {
      title: 'Diff de prompts',
      navLabel: 'Diff de prompts',
      shortDescription:
        'Compare prompts ou outros textos por linha ou palavra com destaque local e controle de espaços em branco.',
      metaTitle: 'Diff de prompts — tools.fogapps.com',
      metaDescription:
        'Compare alterações em prompts e textos por linha ou palavra localmente no seu navegador.',
      highlights: ['Diff linha e palavra', 'Controle de espaços', 'Copiar resultado'],
      capabilities: [
        'Comparar dois prompts ou rascunhos de texto localmente por linha ou palavra com destaque colorido',
        'Alternar a opção de ignorar espaços nas bordas ou entre palavras e copiar o diff formatado',
        'Orçamento limitado de diff no navegador para que entradas grandes nunca travem a aba',
      ],
      searchTerms: ['diferença', 'comparar', 'espaços'],
    },
    data: {
      title: 'Conversor JSON, YAML e TOML',
      navLabel: 'Conversor',
      shortDescription:
        'Converta entre JSON, YAML e TOML, ou compare dois documentos para ver exatamente quais valores mudaram.',
      metaTitle: 'Conversor JSON, YAML e TOML — tools.fogapps.com',
      metaDescription:
        'Converta configurações JSON, YAML e TOML e compare valores estruturados localmente no navegador.',
      highlights: ['Formatar', 'Minificar JSON', 'Comparar valores'],
      capabilities: [
        'Converter com precisão entre JSON, YAML e TOML além de formatar ou minificar JSON localmente',
        'Comparar dois documentos estruturados por caminho de objeto e índice de array para identificar mudanças de valor ou ordem de chaves',
        'Executa inteiramente em memória sem enviar arquivos de configuração ou segredos',
      ],
      searchTerms: ['formatar', 'minificar', 'conversor'],
    },
    time: {
      title: 'Timestamps e Cron',
      navLabel: 'Tempo e Cron',
      shortDescription:
        'Converta timestamps Unix para hora local ou visualize quando uma tarefa cron será executada em qualquer fuso IANA.',
      metaTitle: 'Timestamps e Cron — tools.fogapps.com',
      metaDescription:
        'Converta segundos/milissegundos Unix e ISO 8601, verifique transições de horário de verão e visualize agendamentos cron localmente.',
      highlights: ['Tempo Unix', 'ISO 8601', 'Fusos horários'],
      capabilities: [
        'Converter segundos Unix, milissegundos Unix, ISO 8601 com deslocamento e data/hora local entre fusos IANA',
        'Detectar com precisão lacunas e sobreposições ambíguas de horário de verão',
        'Visualizar as próximas cinco execuções de qualquer expressão cron padrão de cinco campos no fuso escolhido',
      ],
      searchTerms: ['data', 'fuso horário', 'relógio'],
    },
    ids: {
      title: 'Gerador e inspetor de IDs',
      navLabel: 'IDs',
      shortDescription:
        'Gere lotes de UUID v4/v7, ULID ou NanoID. Inspecione formatos e leia timestamps embutidos.',
      metaTitle: 'Gerador e inspetor de IDs — tools.fogapps.com',
      metaDescription:
        'Gere lotes de UUID v4, UUID v7, ULID e NanoID e inspecione timestamps embutidos localmente no navegador.',
      highlights: ['UUID v4 e v7', 'ULID', 'NanoID'],
      capabilities: [
        'Gerar lotes de 1 a 1.000 UUID v4, UUID v7, ULID ou NanoID de 21 caracteres usando o CSPRNG do navegador',
        'Inspecionar formato, bits de versão/variante e extrair timestamps de criação embutidos de UUID v7 e ULID',
        'Zero requisições ao servidor e nenhum registro de identificadores',
      ],
      searchTerms: ['aleatório', 'identificador', 'lote'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Esquema',
      shortDescription:
        'Transforme um JSON Schema em modelo Pydantic v2 ou extraia um esquema de declarações Python estáticas.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Converta entre modelos JSON Schema e declarações estáticas Pydantic v2 em Python localmente sem executar Python.',
      highlights: ['Modelos aninhados', 'Aliases', 'Restrições de campo'],
      capabilities: [
        'Gerar declarações Pydantic v2 BaseModel a partir de definições JSON Schema e referências $defs',
        'Extrair JSON Schema de declarações de classe Python estáticas com parser Lezer local sem executar Python',
        'Sinalizar ressalvas semânticas sobre coerção, padrões opcionais e tratamento de campos extras',
      ],
      searchTerms: ['modelo', 'validação', 'esquema'],
    },
    trace: {
      title: 'Visualizador de traces de agente',
      navLabel: 'Traces de agente',
      shortDescription:
        'Acompanhe uma conversa por chamadas de ferramentas, resultados e spans. Filtre erros e inspecione o uso.',
      metaTitle: 'Visualizador de traces de agente — tools.fogapps.com',
      metaDescription:
        'Importe traces de agente em JSON ou JSONL localmente para parear chamadas de ferramentas, inspecionar spans, filtrar erros e checar uso.',
      highlights: ['Chamadas de ferramenta', 'Spans', 'Uso'],
      capabilities: [
        'Importar localmente mensagens, chamadas de ferramentas, resultados e logs de spans em JSON ou JSONL',
        'Filtrar por tipo de entrada, status de erro ou busca textual e indentar spans pai/filho aninhados',
        'Inspecionar cargas estruturadas completas e uso reportado de tokens sem enviar logs',
      ],
      searchTerms: ['agente', 'depuração', 'conversa'],
    },
    mcp: {
      title: 'Inspetor de logs MCP',
      navLabel: 'Logs MCP',
      shortDescription:
        'Inspecione tráfego MCP gravado. Associe requisições às respostas e separe erros de ferramenta de erros de protocolo.',
      metaTitle: 'Inspetor de logs MCP — tools.fogapps.com',
      metaDescription:
        'Inspecione logs JSON-RPC do Model Context Protocol localmente, pareando requisições, respostas e esquemas de ferramentas.',
      highlights: ['tools/list', 'tools/call', 'Esquemas de entrada'],
      capabilities: [
        'Importar tráfego MCP gravado em JSON ou JSONL localmente sem conectar a um servidor MCP ativo',
        'Parear requisições e respostas JSON-RPC por ID e distinguir erros de protocolo de erros de execução de ferramenta',
        'Cruzar invocações tools/call com os esquemas de entrada descobertos em tools/list',
      ],
      searchTerms: ['protocolo', 'servidor', 'chamadas'],
    },
    tokenizer: {
      title: 'Contador de tokens',
      navLabel: 'Tokenizador',
      shortDescription:
        'Compare contagens de tokens cl100k_base e o200k_base e veja como cada codificação divide o mesmo texto.',
      metaTitle: 'Contador de tokens — tools.fogapps.com',
      metaDescription:
        'Compare contagens, fragmentos e IDs de tokens BPE cl100k_base e o200k_base localmente em um Web Worker.',
      highlights: ['IDs de token', 'Bytes UTF-8', 'Comparar'],
      capabilities: [
        'Executar tokenização BPE cl100k_base e o200k_base localmente em um Web Worker dedicado',
        'Comparar contagens de tokens, tamanhos em bytes e limites de fragmentos com marcadores visíveis de espaços',
        'Copiar listas completas de IDs de tokens até o limite de 128 KiB UTF-8 sem chamar nenhuma API de modelo',
      ],
      searchTerms: ['contar', 'tokens', 'prompt'],
    },
    messages: {
      title: 'Conversor de requisições LLM',
      navLabel: 'Requisições LLM',
      shortDescription:
        'Converta requisições entre OpenAI Chat Completions, Responses, Anthropic Messages e o formato do SDK Gemini.',
      metaTitle: 'Conversor de requisições LLM — tools.fogapps.com',
      metaDescription:
        'Converta JSON de requisições LLM localmente entre OpenAI Chat Completions, Responses, Anthropic Messages e Gemini generateContent.',
      highlights: ['Texto', 'Chamadas de ferramenta', 'Checagem de campos'],
      capabilities: [
        'Converter mensagens de texto e chamadas de função concluídas localmente nas 12 direções de formato',
        'Validar o pareamento de IDs de chamada/resultado de ferramenta e rejeitar campos não suportados antes da conversão',
        'Exibir avisos por provedor sobre IDs de modelo, instruções de sistema, limites de tokens e flags de streaming',
      ],
      searchTerms: ['chat completions', 'protocolo', 'converter'],
    },
  },
  pwa: {
    install: 'Instalar',
    installIos: 'Instalar (iOS)',
    iosGuideRegion: 'Guia de instalação no iOS',
    iosGuideTitle: 'Instalar como aplicativo independente no iOS',
    iosGuideBody:
      'No Safari, toque em Compartilhar → Adicionar à Tela de Início. Após instalar, abra o app da Tela de Início uma vez online para que todas as ferramentas funcionem offline.',
    close: 'Fechar',
    updateReady:
      'Uma nova versão está pronta sem interromper seu trabalho. Salve o que estiver fazendo, feche todas as abas ou janelas de tools.fogapps.com e abra novamente para atualizar.',
  },
  errorBoundary: {
    badge: 'FALHA AO CARREGAR',
    offlineTitle: 'Você está offline no momento',
    onlineTitle: 'Não foi possível carregar este módulo',
    offlineBody: 'Esta ferramenta precisa de conexão de rede para carregar. Reconecte-se e tente novamente.',
    onlineBody:
      'A requisição falhou por um problema de rede ou por uma versão recém-publicada. Tente carregar a ferramenta novamente ou recarregue a página.',
    retry: 'Tentar novamente',
    reload: 'Recarregar página',
    backToAll: 'Voltar para todas as ferramentas',
  },
  notFound: {
    metaTitle: '404 — Ferramenta não encontrada | tools.fogapps.com',
    title: 'Ferramenta não encontrada',
    description:
      'Não há nenhum utilitário neste caminho. Volte à página inicial para escolher uma bancada disponível.',
    backButton: 'Voltar para todas as ferramentas',
  },
  footer: {
    note: 'Processamento local · Sem login',
    blogLink: 'Blog',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default ptBr;
