import ai from '../workbenches/ai/it';
import core from '../workbenches/core/it';
import crypto from '../workbenches/crypto/it';
import type { AppMessages } from './en';

const it: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Strumenti locali per sviluppatori',
    siteDescription:
      'Utilità locali nel browser per sviluppatori: Base64, JWT e JOSE, flussi SSE, diff di prompt, JSON/YAML/TOML, timestamp/cron, ID, Pydantic/JSON Schema, tracce agente, log MCP, token BPE e conversione richieste LLM.',
    ogTitle: 'tools.fogapps.com — Strumenti locali per sviluppatori',
    ogDescription:
      'Banchi di lavoro veloci e locali nel browser con Web API native e Web Crypto. I tuoi dati restano sul dispositivo.',
    twitterDescription:
      'Strumenti locali per sviluppatori di Wh1isper: Base64, JWT/JOSE, formati dati, cron, token e protocolli LLM.',
  },
  nav: {
    skipToContent: 'Vai al contenuto principale',
    allTools: 'Tutti gli strumenti',
    chooseTool: 'Scegli uno strumento',
    toolNavigation: 'Navigazione strumenti',
    localOnly: 'Solo locale',
    localOnlyTitle:
      'Elabora i dati localmente con Web API e Web Crypto (il recupero esplicito di un URL JWKS in JWT è l’unica richiesta remota)',
    languageLabel: 'Cambia lingua',
    followBrowser: 'Segui browser ({language})',
    loadError: 'Impossibile caricare il pacchetto lingua. Riprova.',
    retry: 'Riprova',
    loading: 'Caricamento…',
  },
  hub: {
    headline: 'Strumenti per sviluppatori nel browser',
    description:
      'Confronta configurazioni, riproduci flussi e ispeziona token o chiamate di strumenti in locale. I tuoi dati restano su questo dispositivo.',
    filterPlaceholder: 'Cerca uno strumento: JSON, Cron, Gemini…',
    filterClear: 'Cancella',
    noMatches: 'Nessuno strumento corrisponde a questo filtro.',
    countLabel: '{shown} di {total} strumenti',
    quickAccess: 'Accesso rapido',
    favorites: 'Preferiti',
    recent: 'Recenti',
    availableTools: 'Strumenti disponibili',
    addFavorite: 'Aggiungi {tool} ai preferiti',
    removeFavorite: 'Rimuovi {tool} dai preferiti',
    openTool: 'Apri {tool}',
    staticRuntimeNote:
      'Funziona localmente nel browser tramite Web API native e Web Crypto. Attiva JavaScript per usare l’ambiente interattivo.',
    staticJwtRuntimeNote:
      'Funziona localmente nel browser tramite Web Crypto. Solo cliccando su «Recupera URL JWKS» viene inviata una richiesta di rete diretta ed esplicita dal browser; le risposte non vengono mai salvate in cache.',
  },
  categories: {
    encoding: 'Codifica e token',
    data: 'Dati e schemi',
    time: 'Tempo e ID',
    streaming: 'Flussi e tracce',
    ai: 'Strumenti IA',
  },
  tools: {
    base64: {
      title: 'Banco di lavoro Base64',
      navLabel: 'Base64',
      shortDescription:
        'Codifica o decodifica testo, esadecimale, file e Data URL. Passa tra Base64 standard e Base64URL.',
      metaTitle: 'Banco di lavoro Base64 — tools.fogapps.com',
      metaDescription:
        'Ambiente locale RFC 4648 Base64 e Base64URL per testo UTF-8, byte esadecimali, file e Data URL.',
      highlights: ['Standard e URL-Safe', 'UTF-8 e byte hex', 'File e Data URL'],
      capabilities: [
        'Codifica e decodifica RFC 4648 Standard (+ / =) e Base64URL (- _)',
        'Conversione bidirezionale tra testo UTF-8 e byte esadecimali con a capo opzionale PEM 64 o MIME 76 caratteri',
        'Decodifica tollerante con padding automatico e validazione rigorosa dei bit finali canonici RFC 4648',
        'Codifica locale di file in Base64 / Data URL con anteprima immagine e rilevamento MIME da magic bytes',
      ],
      searchTerms: ['codifica', 'decodifica', 'file', 'immagine'],
    },
    jwt: {
      title: 'Banco di lavoro JWT e JOSE',
      navLabel: 'JWT',
      shortDescription:
        'Ispeziona, firma e verifica JWS, cifra o decifra JWE e converti chiavi tra PEM e JWK.',
      metaTitle: 'Banco di lavoro JWT e JOSE — tools.fogapps.com',
      metaDescription:
        'Ambiente locale conforme alle RFC per JWT, JWS, JWE e JWK con Web Crypto e recupero esplicito opzionale di URL JWKS.',
      highlights: ['Verifica e firma JWS', 'Cifra/decifra JWE', 'Studio chiavi e JWK'],
      capabilities: [
        'Ispezionare e verificare token JWS compatti (HS*, RS*, PS*, ES*, EdDSA) con chiavi PEM, X.509, JWK o JWKS',
        'Tabella annotata dei claim RFC 7519 e OIDC con controlli indipendenti su firma e claim',
        'Firmare JWS e cifrare/decifrare token JWE compatti localmente con Web Crypto del browser',
        'Studio chiavi e JWK per generare chiavi, convertire PEM/JWK e calcolare impronte SHA-256 RFC 7638',
        'Eccezione remota esplicita: solo cliccando su «Recupera URL JWKS» il browser contatta direttamente un server remoto',
      ],
      searchTerms: ['firma', 'verifica', 'cifra', 'chiave'],
    },
    sse: {
      title: 'Visualizzatore flussi SSE',
      navLabel: 'SSE',
      shortDescription:
        'Riproduci una cattura SSE evento per evento e ricostruisci il testo in streaming da OpenAI o Anthropic.',
      metaTitle: 'Visualizzatore flussi SSE — tools.fogapps.com',
      metaDescription:
        'Ispeziona e riproduci catture Server-Sent Events localmente nel browser.',
      highlights: ['Sequenza eventi', 'Replay locale', 'Delta testo'],
      capabilities: [
        'Analizzare catture UTF-8 di Server-Sent Events incollate o importate secondo il framing WHATWG SSE',
        'Ispezionare eventi emessi e blocchi di commento/controllo senza aprire connessioni di rete attive',
        'Avanzare passo dopo passo o riprodurre la sequenza e ricostruire localmente i delta testo di OpenAI o Anthropic',
      ],
      searchTerms: ['eventi', 'replay', 'sequenza'],
    },
    'prompt-diff': {
      title: 'Diff di prompt',
      navLabel: 'Diff prompt',
      shortDescription:
        'Confronta prompt o altri testi per riga o parola con evidenziazione locale e controlli sugli spazi.',
      metaTitle: 'Diff di prompt — tools.fogapps.com',
      metaDescription:
        'Confronta modifiche a prompt e testi per riga o parola localmente nel browser.',
      highlights: ['Diff riga e parola', 'Controllo spazi', 'Copia risultato'],
      capabilities: [
        'Confrontare due prompt o bozze di testo localmente per riga o per parola con evidenziazione cromatica',
        'Attivare l’esclusione degli spazi ai margini o tra parole e copiare il diff formattato',
        'Budget di calcolo limitato nel browser così gli input grandi non bloccano mai la scheda',
      ],
      searchTerms: ['differenze', 'confronta', 'spazi'],
    },
    data: {
      title: 'Convertitore JSON, YAML e TOML',
      navLabel: 'Convertitore',
      shortDescription:
        'Converti tra JSON, YAML e TOML, oppure confronta due documenti per vedere quali valori sono cambiati.',
      metaTitle: 'Convertitore JSON, YAML e TOML — tools.fogapps.com',
      metaDescription:
        'Converti configurazioni JSON, YAML e TOML e confronta valori strutturati localmente nel browser.',
      highlights: ['Formatta', 'Minifica JSON', 'Confronta valori'],
      capabilities: [
        'Convertire con precisione tra JSON, YAML e TOML e formattare o minificare JSON localmente',
        'Confrontare due documenti strutturati per percorso oggetto e indice array individuando cambi di valore o ordine chiavi',
        'Funziona interamente in memoria senza caricare file di configurazione o segreti',
      ],
      searchTerms: ['formatta', 'minifica', 'convertitore'],
    },
    time: {
      title: 'Timestamp e Cron',
      navLabel: 'Tempo e Cron',
      shortDescription:
        'Converti timestamp Unix in ora locale o visualizza le prossime esecuzioni cron in qualsiasi fuso IANA.',
      metaTitle: 'Timestamp e Cron — tools.fogapps.com',
      metaDescription:
        'Converti secondi/millisecondi Unix e ISO 8601, verifica i cambi d’ora legale e visualizza pianificazioni cron in locale.',
      highlights: ['Tempo Unix', 'ISO 8601', 'Fusi orari'],
      capabilities: [
        'Convertire secondi Unix, millisecondi Unix, ISO 8601 con offset e data/ora locale tra fusi orari IANA',
        'Rilevare con precisione salti e sovrapposizioni ambigue legati all’ora legale',
        'Visualizzare in anteprima le prossime cinque esecuzioni di qualsiasi espressione cron standard a cinque campi',
      ],
      searchTerms: ['data', 'fuso orario', 'orologio'],
    },
    ids: {
      title: 'Generatore e ispettore ID',
      navLabel: 'ID',
      shortDescription:
        'Genera lotti di UUID v4/v7, ULID o NanoID. Ispeziona i formati e leggi i timestamp incorporati.',
      metaTitle: 'Generatore e ispettore ID — tools.fogapps.com',
      metaDescription:
        'Genera lotti di UUID v4, UUID v7, ULID e NanoID e ispeziona i timestamp incorporati localmente nel browser.',
      highlights: ['UUID v4 e v7', 'ULID', 'NanoID'],
      capabilities: [
        'Generare lotti da 1 a 1.000 UUID v4, UUID v7, ULID o NanoID da 21 caratteri tramite il CSPRNG del browser',
        'Ispezionare formato, bit di versione/variante ed estrarre il timestamp di creazione da UUID v7 e ULID',
        'Nessuna richiesta al server e nessuna registrazione degli identificatori',
      ],
      searchTerms: ['casuale', 'identificatore', 'lotto'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Schemi',
      shortDescription:
        'Trasforma un JSON Schema in modello Pydantic v2 o estrai uno schema da dichiarazioni Python statiche.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Converti tra modelli JSON Schema e dichiarazioni Python Pydantic v2 statiche localmente senza eseguire Python.',
      highlights: ['Modelli annidati', 'Alias', 'Vincoli campi'],
      capabilities: [
        'Generare dichiarazioni Pydantic v2 BaseModel da definizioni JSON Schema e riferimenti $defs',
        'Estrarre JSON Schema da dichiarazioni di classi Python statiche con parser Lezer locale senza eseguire Python',
        'Segnalare avvertenze semantiche su coercizione, valori predefiniti opzionali e gestione dei campi extra',
      ],
      searchTerms: ['modello', 'validazione', 'schema'],
    },
    trace: {
      title: 'Visualizzatore tracce agente',
      navLabel: 'Tracce agente',
      shortDescription:
        'Segui una conversazione tra chiamate di strumenti, risultati e span. Filtra gli errori e controlla l’uso.',
      metaTitle: 'Visualizzatore tracce agente — tools.fogapps.com',
      metaDescription:
        'Importa localmente tracce agente JSON o JSONL per abbinare chiamate di strumenti, ispezionare span, filtrare errori e verificare l’uso.',
      highlights: ['Chiamate strumenti', 'Span', 'Consumo'],
      capabilities: [
        'Importare localmente log JSON o JSONL di messaggi, chiamate di strumenti, risultati e span',
        'Filtrare per tipo di voce, stato di errore o testo e indentare gli span padre/figlio annidati',
        'Ispezionare payload strutturati completi e utilizzo di token dichiarato senza caricare i log',
      ],
      searchTerms: ['agente', 'debug', 'conversazione'],
    },
    mcp: {
      title: 'Ispettore log MCP',
      navLabel: 'Log MCP',
      shortDescription:
        'Ispeziona il traffico MCP registrato. Abbina richieste e risposte e separa errori di strumento da errori di protocollo.',
      metaTitle: 'Ispettore log MCP — tools.fogapps.com',
      metaDescription:
        'Ispeziona localmente i log JSON-RPC Model Context Protocol abbinando richieste, risposte e schemi degli strumenti.',
      highlights: ['tools/list', 'tools/call', 'Schemi di input'],
      capabilities: [
        'Importare localmente traffico MCP JSON o JSONL registrato senza collegarsi a un server MCP attivo',
        'Abbinare richieste e risposte JSON-RPC tramite ID e distinguere errori di protocollo da errori di esecuzione',
        'Verificare le chiamate tools/call rispetto agli schemi di input individuati in tools/list',
      ],
      searchTerms: ['protocollo', 'server', 'chiamate'],
    },
    tokenizer: {
      title: 'Contatore di token',
      navLabel: 'Tokenizer',
      shortDescription:
        'Confronta i conteggi cl100k_base e o200k_base e osserva come ogni codifica suddivide lo stesso testo.',
      metaTitle: 'Contatore di token — tools.fogapps.com',
      metaDescription:
        'Confronta localmente conteggi, segmenti e ID di token BPE cl100k_base e o200k_base in un Web Worker.',
      highlights: ['ID token', 'Byte UTF-8', 'Confronto'],
      capabilities: [
        'Eseguire la tokenizzazione BPE cl100k_base e o200k_base localmente in un Web Worker dedicato',
        'Confrontare conteggi di token, lunghezze in byte e confini dei segmenti con marcatori visibili degli spazi',
        'Copiare l’elenco completo degli ID token fino al limite di 128 KiB UTF-8 senza chiamare API di modelli',
      ],
      searchTerms: ['conta', 'token', 'prompt'],
    },
    messages: {
      title: 'Convertitore richieste LLM',
      navLabel: 'Richieste LLM',
      shortDescription:
        'Converti richieste tra OpenAI Chat Completions, Responses, Anthropic Messages e il formato SDK Gemini.',
      metaTitle: 'Convertitore richieste LLM — tools.fogapps.com',
      metaDescription:
        'Converti JSON di richieste LLM localmente tra OpenAI Chat Completions, Responses, Anthropic Messages e Gemini generateContent.',
      highlights: ['Testo', 'Chiamate strumenti', 'Controllo campi'],
      capabilities: [
        'Convertire messaggi di testo e chiamate di funzione client completate localmente in tutte le 12 direzioni',
        'Validare l’abbinamento degli ID di chiamata/risultato e rifiutare i campi non supportati prima della conversione',
        'Mostrare avvisi specifici per provider su ID modello, istruzioni di sistema, limiti token e flag di streaming',
      ],
      searchTerms: ['chat completions', 'protocollo', 'converti'],
    },
  },
  pwa: {
    install: 'Installa',
    installIos: 'Installa (iOS)',
    iosGuideRegion: 'Guida installazione iOS',
    iosGuideTitle: 'Installa come app autonoma su iOS',
    iosGuideBody:
      'In Safari tocca Condividi → Aggiungi alla schermata Home. Dopo l’installazione, apri una volta l’app dalla schermata Home mentre sei online così tutti gli strumenti funzioneranno offline.',
    close: 'Chiudi',
    updateReady:
      'Una nuova versione è pronta senza interrompere il tuo lavoro. Salva le modifiche, chiudi tutte le schede o finestre di tools.fogapps.com e riapri per aggiornare.',
  },
  errorBoundary: {
    badge: 'CARICAMENTO NON RIUSCITO',
    offlineTitle: 'Sei attualmente offline',
    onlineTitle: 'Impossibile caricare il modulo dello strumento',
    offlineBody: 'Questo strumento richiede una connessione di rete per caricarsi. Riconnettiti e riprova.',
    onlineBody:
      'La richiesta non è riuscita per un problema di rete o una nuova versione pubblicata. Riprova a caricare lo strumento o ricarica la pagina.',
    retry: 'Riprova',
    reload: 'Ricarica pagina',
    backToAll: 'Torna a tutti gli strumenti',
  },
  notFound: {
    metaTitle: '404 — Strumento non trovato | tools.fogapps.com',
    title: 'Strumento non trovato',
    description:
      'Nessuna utilità è presente a questo percorso. Torna alla pagina principale per scegliere uno strumento disponibile.',
    backButton: 'Torna a tutti gli strumenti',
  },
  footer: {
    note: 'Elaborazione locale · Senza accesso',
    blogLink: 'Blog',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default it;
