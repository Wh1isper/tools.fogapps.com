import ai from '../workbenches/ai/es';
import core from '../workbenches/core/es';
import crypto from '../workbenches/crypto/es';
import type { AppMessages } from './en';

const es: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Herramientas locales para desarrolladores',
    siteDescription:
      'Utilidades locales en el navegador para Base64, JWT y JOSE, flujos SSE, comparación de prompts, JSON/YAML/TOML, marcas de tiempo y cron, IDs, Pydantic/JSON Schema, trazas de agentes, registros MCP, tokens BPE y conversión de solicitudes LLM.',
    ogTitle: 'tools.fogapps.com — Herramientas locales para desarrolladores',
    ogDescription:
      'Entornos locales rápidos en el navegador con Web APIs nativas y Web Crypto. Tus datos permanecen en tu dispositivo.',
    twitterDescription:
      'Herramientas locales por Wh1isper: Base64, JWT/JOSE, formatos de datos, cron, tokens y protocolos LLM.',
  },
  nav: {
    skipToContent: 'Saltar al contenido principal',
    allTools: 'Todas las herramientas',
    chooseTool: 'Elegir una herramienta',
    toolNavigation: 'Navegación de herramientas',
    localOnly: 'Solo local',
    localOnlyTitle:
      'Procesa las entradas localmente con Web APIs y Web Crypto (solo solicitar una URL JWKS en JWT realiza una petición remota explícita)',
    languageLabel: 'Cambiar idioma',
    followBrowser: 'Seguir navegador ({language})',
    loadError: 'No se pudo cargar el idioma. Inténtalo de nuevo.',
    retry: 'Reintentar',
    loading: 'Cargando…',
  },
  hub: {
    headline: 'Herramientas de desarrollo en tu navegador',
    description:
      'Compara configuraciones, reproduce flujos e inspecciona tokens o llamadas de herramientas en local. Tus entradas no salen del dispositivo.',
    filterPlaceholder: 'Buscar herramienta: JSON, Cron, Gemini…',
    filterClear: 'Limpiar',
    noMatches: 'Ninguna herramienta coincide con ese filtro.',
    countLabel: '{shown} de {total} herramientas',
    quickAccess: 'Acceso rápido',
    favorites: 'Favoritos',
    recent: 'Recientes',
    availableTools: 'Herramientas disponibles',
    addFavorite: 'Añadir {tool} a favoritos',
    removeFavorite: 'Quitar {tool} de favoritos',
    openTool: 'Abrir {tool}',
    staticRuntimeNote:
      'Funciona localmente en tu navegador mediante Web APIs nativas y Web Crypto. Activa JavaScript para usar la herramienta interactiva.',
    staticJwtRuntimeNote:
      'Funciona localmente con Web Crypto. Solo pulsar «Obtener URL JWKS» realiza una solicitud remota directa desde tu navegador y nunca se almacena en caché.',
  },
  categories: {
    encoding: 'Codificación y tokens',
    data: 'Datos y esquemas',
    time: 'Tiempo e IDs',
    streaming: 'Flujos y trazas',
    ai: 'Herramientas de IA',
  },
  tools: {
    base64: {
      title: 'Banco Base64',
      navLabel: 'Base64',
      shortDescription:
        'Codifica o decodifica texto, hexadecimal, archivos y Data URLs. Alterna entre Base64 estándar y Base64URL.',
      metaTitle: 'Banco Base64 — tools.fogapps.com',
      metaDescription:
        'Herramienta local RFC 4648 Base64 y Base64URL para texto UTF-8, bytes hexadecimales, archivos y Data URLs.',
      highlights: ['Estándar y URL-Safe', 'UTF-8 y Hex', 'Archivos y Data URL'],
      capabilities: [
        'Codificación y decodificación RFC 4648 estándar (+ / =) y Base64URL (- _)',
        'Conversión bidireccional entre texto UTF-8 y bytes hexadecimales con ajuste de línea PEM (64) o MIME (76)',
        'Decodificación tolerante con relleno automático más validación estricta de bits finales RFC 4648',
        'Codificación local de archivos a Base64 / Data URL con vista previa de imagen y detección MIME por bytes mágicos',
      ],
      searchTerms: ['codificar', 'decodificar', 'archivo', 'imagen'],
    },
    jwt: {
      title: 'Banco JWT y JOSE',
      navLabel: 'JWT',
      shortDescription:
        'Inspecciona, firma y verifica JWS, cifra o descifra JWE y convierte claves entre PEM y JWK.',
      metaTitle: 'Banco JWT y JOSE — tools.fogapps.com',
      metaDescription:
        'Entorno local compatible con RFC para JWT, JWS, JWE y JWK mediante Web Crypto, con obtención opcional y explícita de JWKS.',
      highlights: ['Verificar y firmar JWS', 'Cifrar y descifrar JWE', 'Estudio de claves y JWK'],
      capabilities: [
        'Inspecciona y verifica tokens JWS compactos (HS*, RS*, PS*, ES*, EdDSA) con claves PEM, X.509, JWK o JWKS',
        'Tabla anotada de claims RFC 7519 y OIDC con aserciones independientes de firma y claims',
        'Firma JWS y cifra o descifra tokens JWE compactos localmente mediante Web Crypto',
        'Estudio de claves y JWK para generación, conversión PEM/JWK y huellas SHA-256 RFC 7638',
        'Excepción remota explícita: solo pulsar «Obtener URL JWKS» contacta un servidor remoto directamente desde el navegador',
      ],
      searchTerms: ['firma', 'verificar', 'cifrar', 'clave'],
    },
    sse: {
      title: 'Visor de flujos SSE',
      navLabel: 'SSE',
      shortDescription:
        'Reproduce una captura SSE evento por evento y reconstruye texto transmitido de OpenAI o Anthropic.',
      metaTitle: 'Visor de flujos SSE — tools.fogapps.com',
      metaDescription:
        'Inspecciona y reproduce capturas de Server-Sent Events localmente en tu navegador.',
      highlights: ['Línea de tiempo', 'Reproducción local', 'Deltas de texto'],
      capabilities: [
        'Analiza capturas UTF-8 de Server-Sent Events pegadas o importadas según el formato WHATWG SSE',
        'Inspecciona eventos despachados y bloques de comentario o control sin abrir ninguna conexión en vivo',
        'Recorre o reproduce la línea de tiempo y reconstruye localmente los deltas de texto de OpenAI o Anthropic',
      ],
      searchTerms: ['eventos', 'reproducir', 'flujo'],
    },
    'prompt-diff': {
      title: 'Comparador de prompts',
      navLabel: 'Prompt Diff',
      shortDescription:
        'Compara prompts u otros textos por línea o palabra con resaltado local y control de espacios.',
      metaTitle: 'Comparador de prompts — tools.fogapps.com',
      metaDescription:
        'Compara cambios en prompts y textos por línea o palabra localmente en tu navegador.',
      highlights: ['Por línea y palabra', 'Control de espacios', 'Copiar resultado'],
      capabilities: [
        'Compara dos prompts o borradores localmente por línea o palabra con resaltado claro',
        'Activa o desactiva la omisión de espacios al borde o entre palabras y copia el resultado',
        'Presupuesto acotado en el navegador para que entradas grandes no bloqueen la pestaña',
      ],
      searchTerms: ['comparar', 'diferencias', 'espacios'],
    },
    data: {
      title: 'Conversor JSON, YAML y TOML',
      navLabel: 'Datos',
      shortDescription:
        'Convierte JSON, YAML y TOML, o compara dos documentos para ver exactamente qué valores cambiaron.',
      metaTitle: 'Conversor JSON, YAML y TOML — tools.fogapps.com',
      metaDescription:
        'Convierte configuraciones JSON, YAML y TOML y compara valores estructurados localmente en tu navegador.',
      highlights: ['Formatear', 'Minificar JSON', 'Comparar valores'],
      capabilities: [
        'Convierte entre JSON, YAML y TOML además de formatear o minificar JSON localmente',
        'Compara dos documentos estructurados por ruta de objeto e índice de arreglo para detectar cambios',
        'Todo corre en memoria sin subir archivos de configuración ni secretos',
      ],
      searchTerms: ['formato', 'minificar', 'conversor'],
    },
    time: {
      title: 'Marcas de tiempo y Cron',
      navLabel: 'Tiempo y Cron',
      shortDescription:
        'Convierte marcas Unix a hora local o comprueba cuándo se ejecutará un cron en cualquier zona IANA.',
      metaTitle: 'Marcas de tiempo y Cron — tools.fogapps.com',
      metaDescription:
        'Convierte segundos/milisegundos Unix y fechas ISO 8601, revisa cambios de horario de verano y previsualiza horarios cron.',
      highlights: ['Hora Unix', 'ISO 8601', 'Zonas horarias'],
      capabilities: [
        'Convierte segundos Unix, milisegundos Unix, ISO 8601 con desplazamiento y hora local entre zonas IANA',
        'Detecta con precisión saltos y solapamientos por cambio de horario de verano (DST)',
        'Muestra las próximas cinco ejecuciones de expresiones cron de cinco campos en la zona elegida',
      ],
      searchTerms: ['fecha', 'zona horaria', 'reloj'],
    },
    ids: {
      title: 'Generador e inspector de IDs',
      navLabel: 'IDs',
      shortDescription:
        'Genera lotes de UUID v4/v7, ULID o NanoID, verifica formatos y lee marcas de tiempo integradas.',
      metaTitle: 'Generador e inspector de IDs — tools.fogapps.com',
      metaDescription:
        'Genera lotes de UUID v4, UUID v7, ULID y NanoID e inspecciona marcas de tiempo locales en el navegador.',
      highlights: ['UUID v4 y v7', 'ULID', 'NanoID'],
      capabilities: [
        'Genera lotes de 1 a 1.000 UUID v4, UUID v7, ULID o NanoID de 21 caracteres con CSPRNG del navegador',
        'Inspecciona forma, bits de versión/variante y extrae marcas de tiempo de UUID v7 y ULID',
        'Sin peticiones al servidor ni registro de identificadores',
      ],
      searchTerms: ['aleatorio', 'identificador', 'lote'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Esquemas',
      shortDescription:
        'Convierte un JSON Schema en un modelo Pydantic v2 o extrae un esquema desde declaraciones Python estáticas.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Convierte localmente entre modelos JSON Schema y declaraciones estáticas de Pydantic v2 sin ejecutar Python.',
      highlights: ['Modelos anidados', 'Alias', 'Restricciones'],
      capabilities: [
        'Genera declaraciones Pydantic v2 BaseModel a partir de objetos JSON Schema y referencias $defs',
        'Extrae JSON Schema desde clases Python estáticas usando Lezer en el navegador sin ejecutar código',
        'Advierte sobre coerción de tipos, valores por defecto opcionales y campos extra',
      ],
      searchTerms: ['modelo', 'validación', 'esquema'],
    },
    trace: {
      title: 'Visor de trazas de agentes',
      navLabel: 'Trazas Agent',
      shortDescription:
        'Sigue una conversación por llamadas de herramientas, resultados y spans. Filtra errores y revisa el uso.',
      metaTitle: 'Visor de trazas de agentes — tools.fogapps.com',
      metaDescription:
        'Importa trazas de agentes en JSON o JSONL localmente para emparejar llamadas, revisar spans y filtrar errores.',
      highlights: ['Llamadas de herramientas', 'Spans', 'Uso'],
      capabilities: [
        'Importa mensajes de chat, llamadas y resultados de herramientas y spans en JSON o JSONL localmente',
        'Filtra por tipo, estado de error o texto y sangra spans anidados por padre',
        'Revisa cargas estructuradas completas y uso de tokens sin subir registros',
      ],
      searchTerms: ['agente', 'depurar', 'conversación'],
    },
    mcp: {
      title: 'Inspector de registros MCP',
      navLabel: 'Registros MCP',
      shortDescription:
        'Inspecciona tráfico MCP grabado, empareja solicitudes con respuestas y separa errores de herramienta y protocolo.',
      metaTitle: 'Inspector de registros MCP — tools.fogapps.com',
      metaDescription:
        'Analiza registros JSON-RPC de Model Context Protocol localmente, emparejando solicitudes, respuestas y esquemas.',
      highlights: ['tools/list', 'tools/call', 'Esquemas de entrada'],
      capabilities: [
        'Importa tráfico MCP grabado en JSON o JSONL sin conectarte a un servidor MCP en vivo',
        'Empareja solicitudes y respuestas JSON-RPC por ID diferenciando errores de protocolo y de herramienta',
        'Cruza invocaciones tools/call con los esquemas descubiertos en tools/list',
      ],
      searchTerms: ['protocolo', 'servidor', 'registros'],
    },
    tokenizer: {
      title: 'Contador de tokens',
      navLabel: 'Tokenizador',
      shortDescription:
        'Compara el conteo de cl100k_base y o200k_base y observa cómo divide cada codificación el mismo texto.',
      metaTitle: 'Contador de tokens — tools.fogapps.com',
      metaDescription:
        'Compara conteos BPE, fragmentos e IDs de tokens de cl100k_base y o200k_base localmente en un Web Worker.',
      highlights: ['IDs de tokens', 'Bytes UTF-8', 'Comparar'],
      capabilities: [
        'Ejecuta tokenización BPE cl100k_base y o200k_base localmente dentro de un Web Worker dedicado',
        'Compara totales de tokens, longitud en bytes UTF-8 y fragmentos con marcadores visibles de espacios',
        'Copia listas completas de IDs hasta 128 KiB UTF-8 sin llamar a ninguna API de modelos',
      ],
      searchTerms: ['contar', 'tokens', 'fragmentos'],
    },
    messages: {
      title: 'Conversor de solicitudes LLM',
      navLabel: 'Solicitudes LLM',
      shortDescription:
        'Convierte solicitudes entre OpenAI Chat Completions, Responses, Anthropic Messages y Gemini SDK.',
      metaTitle: 'Conversor de solicitudes LLM — tools.fogapps.com',
      metaDescription:
        'Convierte localmente JSON de solicitudes entre OpenAI Chat Completions, Responses, Anthropic Messages y Gemini SDK.',
      highlights: ['Texto', 'Llamadas de herramientas', 'Validación de campos'],
      capabilities: [
        'Convierte mensajes de texto y llamadas a funciones completadas en las 12 direcciones localmente',
        'Valida el emparejamiento de IDs de llamadas y resultados y rechaza campos no soportados',
        'Muestra avisos por proveedor sobre modelos, instrucciones de sistema, límites de tokens y streaming',
      ],
      searchTerms: ['protocolo', 'convertir', 'mensajes'],
    },
  },
  pwa: {
    install: 'Instalar',
    installIos: 'Instalar (iOS)',
    iosGuideRegion: 'Guía de instalación en iOS',
    iosGuideTitle: 'Instalar como aplicación independiente en iOS',
    iosGuideBody:
      'En Safari, toca Compartir → Añadir a pantalla de inicio. Después de instalarla, abre la app una vez con conexión para que todas las herramientas funcionen sin conexión.',
    close: 'Cerrar',
    updateReady:
      'Hay una nueva versión lista sin interrumpir tu trabajo. Guarda tus datos, cierra todas las pestañas o ventanas de tools.fogapps.com y vuelve a abrir para actualizar.',
  },
  errorBoundary: {
    badge: 'ERROR DE CARGA',
    offlineTitle: 'Estás sin conexión',
    onlineTitle: 'No se pudo cargar este módulo',
    offlineBody: 'Esta herramienta necesita conexión a la red para cargarse. Reconéctate e inténtalo de nuevo.',
    onlineBody:
      'La solicitud falló por un problema de red o una nueva versión desplegada. Reintenta cargar la herramienta o recarga la página.',
    retry: 'Reintentar',
    reload: 'Recargar página',
    backToAll: 'Volver a todas las herramientas',
  },
  notFound: {
    metaTitle: '404 — Herramienta no encontrada | tools.fogapps.com',
    title: 'Herramienta no encontrada',
    description:
      'No hay ninguna utilidad en esta ruta. Vuelve al inicio para elegir una herramienta disponible.',
    backButton: 'Volver a todas las herramientas',
  },
  footer: {
    note: 'Procesamiento local · Sin cuenta',
    blogLink: 'Blog',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default es;
