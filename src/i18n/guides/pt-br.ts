import type { GuideMessages } from './types';

export default {
  workflowTitle: 'Depure capturas de APIs de LLM localmente',
  referenceTitle: 'Guia da ferramenta',
  sampleInput: 'Entrada sintética de exemplo',
  visibleOutput: 'Saída visível (trecho)',
  scopeTitle: 'Escopo e privacidade',
  nextTools: 'Continue com',
  local: 'Gratuito, sem cadastro. O processamento é feito no navegador.',
  offline: 'Para reabrir sem conexão, instale o aplicativo e abra-o uma vez com internet para preparar os recursos. Uma primeira visita normal não registra um Service Worker.',
  countTokens: 'Contar tokens BPE (A/B Δ)',
  countSizeLimit: 'Cada lado aceita até 128 KiB de texto UTF-8.',
  inspectTokens: 'Inspecionar fragmentos e IDs de tokens',
  tools: {
    messages: {
      title: 'Conversor de solicitações LLM: OpenAI, Anthropic e Gemini',
      task: 'Converta solicitações JSON entre OpenAI Chat Completions, OpenAI Responses, Anthropic Messages e o SDK Gemini generateContent, com checagem de campos e avisos por provedor.',
      scope: 'Converte mensagens de texto e chamadas de função do cliente já concluídas. O exemplo converte Chat Completions para Gemini e sinaliza a remoção da opção stream. Use o tokenizador para BPE exato de OpenAI no texto puro, não para calcular cobranças do provedor.',
    },
    sse: {
      title: 'Visualizador SSE e reprodução de texto OpenAI e Anthropic',
      task: 'Reproduza quadros data capturados de Server-Sent Events (SSE) conforme o WHATWG e junte os deltas de texto reconhecidos da OpenAI ou da Anthropic.',
      scope: 'Trabalha com fluxos gravados, sem conectar a um endpoint nem reconstruir todo o JSON estruturado de tool_calls. Termine cada evento com uma linha em branco para que ele seja emitido.',
    },
    trace: {
      title: 'Visualizador de rastros de LLM para logs JSON e JSONL',
      task: 'Inspecione turnos de conversa, chamadas de ferramentas, uso e spans com tempos registrados em JSON ou JSONL por meio de uma lista filtrável.',
      scope: 'No modo árvore, os registros filhos só são recuados quando os IDs de span e pai correspondem. Para mostrar a duração, é necessário um valor explícito ou horários válidos de início e fim.',
    },
    mcp: {
      title: 'Inspetor offline de logs MCP JSON-RPC',
      task: 'Inspecione capturas MCP de stdio em JSON ou JSONL: consulte esquemas de tools/list e argumentos de tools/call, associe chamadas pelo ID JSON-RPC e separe erros de protocolo de erros da ferramenta.',
      scope: 'Lê capturas existentes. Ao contrário do MCP Inspector executado via npx, não inicia servidores, chama ferramentas nem abre conexões ao vivo.',
    },
    'prompt-diff': {
      title: 'Comparação de prompts lado a lado e diferença exata de tokens BPE',
      task: 'Compare revisões lado a lado por linha ou palavra. Sob demanda, conte os tokens BPE exatos de OpenAI cl100k_base e o200k_base em ambos os lados e veja as diferenças com sinal de tokens e bytes UTF-8.',
      scope: 'Conta texto puro com OpenAI cl100k_base e o200k_base em um worker do navegador. Os valores não representam a cobrança exata do Claude nem do Gemini.',
    },
    tokenizer: {
      title: 'Contador exato de tokens BPE da OpenAI com IDs',
      task: 'Cole texto puro para comparar a contagem exata, os limites dos fragmentos e os IDs dos tokens em OpenAI cl100k_base e o200k_base.',
      scope: 'Conta o texto inteiro até 128 KiB e exibe os primeiros 300 fragmentos por codificação. Não inclui o empacotamento da solicitação nem as regras de cobrança do provedor.',
    },
    jwt: {
      title: 'Decodificador JWT local e bancada JOSE',
      task: 'Decodifique JWT, verifique e assine JWS, criptografe e descriptografe JWE compacto, converta chaves PEM/X.509 e JWK/JWKS e calcule impressões digitais JWK SHA-256 conforme RFC 7638.',
      scope: 'Decodificar não verifica a assinatura. As operações JOSE usam Web Crypto local. Apenas o botão para buscar a URL JWKS contata um servidor remoto, e as respostas nunca são armazenadas em cache. O token e o segredo do exemplo servem só para testes.',
    },
  },
} satisfies GuideMessages;
