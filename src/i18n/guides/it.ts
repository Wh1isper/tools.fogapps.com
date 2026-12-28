import type { GuideMessages } from './types';

export default {
  workflowTitle: 'Esegui il debug locale delle catture API LLM',
  referenceTitle: 'Guida allo strumento',
  sampleInput: 'Esempio sintetico di input',
  visibleOutput: 'Output visibile (estratto)',
  scopeTitle: 'Ambito e riservatezza',
  nextTools: 'Continua con',
  local: 'Gratuito, senza account. L’elaborazione avviene nel browser.',
  offline: 'Per riaprire l’app senza connessione, installala e aprila una volta online per preparare le risorse. La prima visita normale non registra alcun Service Worker.',
  countTokens: 'Conta i token BPE (A/B Δ)',
  countSizeLimit: 'Ogni lato accetta fino a 128 KiB di testo UTF-8.',
  inspectTokens: 'Esamina frammenti e ID dei token',
  tools: {
    messages: {
      title: 'Convertitore di richieste LLM: OpenAI, Anthropic e Gemini',
      task: 'Converti richieste JSON tra OpenAI Chat Completions, OpenAI Responses, Anthropic Messages e l’SDK Gemini generateContent, con controllo dei campi e avvisi legati al fornitore.',
      scope: 'Converte messaggi di testo e chiamate di funzione lato client completate. L’esempio converte da Chat Completions a Gemini e avvisa che l’opzione stream viene scartata. Il tokenizer conta esattamente i token BPE OpenAI del testo grezzo, non quelli fatturati dal fornitore.',
    },
    sse: {
      title: 'Visualizzatore SSE e riproduzione del testo OpenAI e Anthropic',
      task: 'Riproduci i frame data catturati secondo Server-Sent Events (SSE) del WHATWG e riunisci i delta di testo riconosciuti di OpenAI o Anthropic.',
      scope: 'Elabora flussi registrati: non si connette a endpoint e non ricostruisce l’intero JSON strutturato di tool_calls. Per l’emissione, ogni evento va chiuso con una riga vuota.',
    },
    trace: {
      title: 'Visualizzatore tracce LLM per log JSON e JSONL',
      task: 'Esamina turni di conversazione, chiamate di strumenti, utilizzo e span temporizzati registrati in JSON o JSONL in un elenco filtrabile.',
      scope: 'La vista ad albero rientra i record figli solo in presenza di ID dello span e del genitore corrispondenti. La durata richiede un valore esplicito oppure orari validi di inizio e fine.',
    },
    mcp: {
      title: 'Ispettore offline di log MCP JSON-RPC',
      task: 'Esamina catture MCP da stdio in JSON o JSONL: leggi gli schemi di tools/list e gli argomenti di tools/call, associa le chiamate tramite ID JSON-RPC e distingui errori di protocollo ed errori di strumento.',
      scope: 'Legge catture già disponibili. A differenza di MCP Inspector avviato con npx, non avvia server, non chiama strumenti e non apre connessioni in tempo reale.',
    },
    'prompt-diff': {
      title: 'Confronto affiancato dei prompt e differenza esatta di token BPE',
      task: 'Confronta due revisioni affiancate per riga o parola. Su richiesta conta con precisione i token BPE OpenAI cl100k_base e o200k_base per entrambi i lati e mostra le differenze con segno in token e byte UTF-8.',
      scope: 'Conta il testo grezzo con OpenAI cl100k_base e o200k_base in un worker del browser. I conteggi non sono quelli esatti di fatturazione di Claude o Gemini.',
    },
    tokenizer: {
      title: 'Conteggio esatto di token BPE OpenAI e visualizzazione ID',
      task: 'Incolla del testo grezzo per confrontare conteggi esatti, confini dei frammenti e ID dei token per OpenAI cl100k_base e o200k_base.',
      scope: 'Conta l’intero testo fino a 128 KiB e mostra i primi 300 frammenti per codifica. Non include l’involucro della richiesta né le regole di fatturazione del fornitore.',
    },
    jwt: {
      title: 'Decodificatore JWT locale e banco di lavoro JOSE',
      task: 'Decodifica JWT, verifica e firma JWS, cifra e decifra JWE compatti, converti chiavi PEM/X.509 e JWK/JWKS e calcola impronte JWK SHA-256 secondo RFC 7638.',
      scope: 'La decodifica non verifica la firma. Le operazioni JOSE usano Web Crypto in locale; solo il pulsante di recupero dell’URL JWKS contatta un server remoto e le risposte non sono mai salvate in cache. Il token e il segreto sono esclusivamente di prova.',
    },
  },
} satisfies GuideMessages;
