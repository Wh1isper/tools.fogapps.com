import type { GuideMessages } from './types';

export default {
  workflowTitle: 'Depura capturas de API de LLM en local',
  referenceTitle: 'Guía de la herramienta',
  sampleInput: 'Ejemplo sintético de entrada',
  visibleOutput: 'Resultado visible (extracto)',
  scopeTitle: 'Alcance y privacidad',
  nextTools: 'Continúa con',
  local: 'Gratis y sin cuenta. El procesamiento se realiza en el navegador.',
  offline: 'Para volver a abrir la aplicación sin conexión, instálala y ábrela una vez en línea para que prepare sus recursos. Una primera visita normal no registra ningún Service Worker.',
  countTokens: 'Contar tokens BPE (A/B Δ)',
  countSizeLimit: 'Cada lado admite hasta 128 KiB de texto UTF-8.',
  inspectTokens: 'Inspeccionar fragmentos de tokens e identificadores',
  tools: {
    messages: {
      title: 'Conversor de solicitudes LLM: OpenAI, Anthropic y Gemini',
      task: 'Convierte solicitudes JSON entre OpenAI Chat Completions, OpenAI Responses, Anthropic Messages y el SDK Gemini generateContent, con validación de campos y avisos de proveedor.',
      scope: 'Convierte mensajes de texto y llamadas de función del cliente ya completadas. El ejemplo convierte Chat Completions a Gemini y avisa de que se descarta la opción stream. Usa el tokenizador para contar BPE de OpenAI sobre texto plano, no para calcular la facturación del proveedor.',
    },
    sse: {
      title: 'Visor SSE y reproducción de texto de OpenAI y Anthropic',
      task: 'Reproduce tramas data de capturas de Server-Sent Events (SSE) según WHATWG y une los deltas de texto reconocidos de OpenAI o Anthropic.',
      scope: 'Trabaja con capturas guardadas: no se conecta a ningún endpoint ni reconstruye el JSON estructurado completo de tool_calls. Termina cada evento con una línea en blanco para que se emita.',
    },
    trace: {
      title: 'Visor de trazas LLM para registros JSON y JSONL',
      task: 'Inspecciona turnos de chat, llamadas a herramientas, uso y spans con tiempos registrados en JSON o JSONL mediante una lista filtrable.',
      scope: 'El modo árbol solo sangra los registros secundarios cuando hay identificadores de span y de padre coincidentes. Para mostrar la duración hace falta un valor explícito o marcas válidas de inicio y fin.',
    },
    mcp: {
      title: 'Inspector sin conexión de registros MCP JSON-RPC',
      task: 'Inspecciona capturas MCP de stdio en JSON o JSONL: consulta esquemas de tools/list y argumentos de tools/call, empareja llamadas por ID JSON-RPC y distingue errores de protocolo de errores de herramienta.',
      scope: 'Lee capturas existentes. A diferencia de MCP Inspector ejecutado con npx, no arranca servidores, invoca herramientas ni abre conexiones en directo.',
    },
    'prompt-diff': {
      title: 'Comparador de prompts en paralelo y diferencia exacta de tokens BPE',
      task: 'Compara revisiones de prompts en paralelo por línea o palabra. Bajo demanda, cuenta los tokens BPE exactos de OpenAI cl100k_base y o200k_base en ambos lados y muestra con signo las diferencias de tokens y bytes UTF-8.',
      scope: 'Cuenta texto plano con OpenAI cl100k_base y o200k_base en un worker del navegador. Los recuentos no equivalen a la facturación exacta de Claude ni de Gemini.',
    },
    tokenizer: {
      title: 'Contador exacto de tokens BPE de OpenAI con identificadores',
      task: 'Pega texto plano para comparar recuentos exactos, límites de fragmentos e ID de tokens según OpenAI cl100k_base y o200k_base.',
      scope: 'Cuenta todo el texto hasta 128 KiB y muestra los primeros 300 fragmentos por codificación. No incluye el empaquetado de solicitudes ni las reglas de facturación del proveedor.',
    },
    jwt: {
      title: 'Descodificador JWT local y banco de trabajo JOSE',
      task: 'Descodifica JWT, verifica y firma JWS, cifra y descifra JWE compacto, convierte material de claves PEM/X.509 y JWK/JWKS y calcula huellas JWK SHA-256 según RFC 7638.',
      scope: 'Descodificar no verifica la firma. Las operaciones JOSE usan Web Crypto local. Solo el botón para obtener la URL JWKS contacta con un servidor remoto y la respuesta nunca se guarda en caché. El token y el secreto del ejemplo son solo de prueba.',
    },
  },
} satisfies GuideMessages;
