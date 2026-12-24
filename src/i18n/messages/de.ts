import ai from '../workbenches/ai/de';
import core from '../workbenches/core/de';
import crypto from '../workbenches/crypto/de';
import type { AppMessages } from './en';

const de: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Lokale Entwickler-Tools',
    siteDescription:
      'Lokale Browser-Werkzeuge für Entwickler: Base64, JWT & JOSE, SSE-Streams, Prompt-Diffs, JSON/YAML/TOML, Zeitstempel/Cron, IDs, Pydantic/JSON Schema, Agent-Traces, MCP-Logs, BPE-Tokens und LLM-Anfragenkonvertierung.',
    ogTitle: 'tools.fogapps.com — Lokale Entwickler-Tools',
    ogDescription:
      'Schnelle, lokale Entwickler-Werkzeuge im Browser mit nativen Web APIs und Web Crypto. Ihre Eingaben bleiben auf Ihrem Gerät.',
    twitterDescription:
      'Lokale Entwickler-Tools von Wh1isper: Base64, JWT/JOSE, Datenformate, Cron, Tokens und LLM-Protokolle.',
  },
  nav: {
    skipToContent: 'Zum Hauptinhalt springen',
    allTools: 'Alle Tools',
    chooseTool: 'Tool auswählen',
    toolNavigation: 'Tool-Navigation',
    localOnly: 'Nur lokal',
    localOnlyTitle:
      'Verarbeitet Eingaben lokal über Web APIs und Web Crypto (das explizite Abrufen einer JWKS-URL in JWT ist die einzige Remote-Anfrage)',
    languageLabel: 'Sprache wechseln',
    followBrowser: 'Browser-Sprache ({language})',
    loadError: 'Sprachpaket konnte nicht geladen werden. Bitte erneut versuchen.',
    retry: 'Erneut versuchen',
    loading: 'Wird geladen…',
  },
  hub: {
    headline: 'Entwickler-Tools direkt im Browser',
    description:
      'Konfigurationen vergleichen, Streams abspielen und Tokens oder Tool-Aufrufe lokal prüfen. Ihre Eingaben bleiben auf diesem Gerät.',
    filterPlaceholder: 'Tool suchen: JSON, Cron, Gemini…',
    filterClear: 'Leeren',
    noMatches: 'Keine Tools passen zu diesem Filter.',
    countLabel: '{shown} von {total} Tools',
    quickAccess: 'Schnellzugriff',
    favorites: 'Favoriten',
    recent: 'Zuletzt genutzt',
    availableTools: 'Verfügbare Tools',
    addFavorite: '{tool} zu Favoriten hinzufügen',
    removeFavorite: '{tool} aus Favoriten entfernen',
    openTool: '{tool} öffnen',
    staticRuntimeNote:
      'Läuft lokal in Ihrem Browser über native Web APIs und Web Crypto. Aktivieren Sie JavaScript für die interaktive Workbench.',
    staticJwtRuntimeNote:
      'Läuft lokal in Ihrem Browser über Web Crypto. Nur ein Klick auf „JWKS-URL abrufen“ sendet eine explizite direkte Netzwerkanfrage aus Ihrem Browser; Antworten werden nie zwischengespeichert.',
  },
  categories: {
    encoding: 'Kodierung & Tokens',
    data: 'Daten & Schemas',
    time: 'Zeit & IDs',
    streaming: 'Streams & Traces',
    ai: 'KI-Werkzeuge',
  },
  tools: {
    base64: {
      title: 'Base64-Workbench',
      navLabel: 'Base64',
      shortDescription:
        'Text, Hex-Bytes, Dateien und Data-URLs kodieren oder dekodieren. Zwischen Standard-Base64 und Base64URL wechseln.',
      metaTitle: 'Base64-Workbench — tools.fogapps.com',
      metaDescription:
        'Lokale RFC-4648-Base64- & Base64URL-Workbench für UTF-8-Text, Hex-Bytes, Dateien und Data-URLs.',
      highlights: ['Standard & URL-Safe', 'UTF-8 & Hex-Bytes', 'Dateien & Data-URL'],
      capabilities: [
        'Kodierung und Dekodierung nach RFC 4648 Standard (+ / =) und Base64URL (- _)',
        'Bidirektionale Umwandlung von UTF-8-Text und Hex-Bytes mit optionalem 64-Zeichen-PEM- oder 76-Zeichen-MIME-Umbruch',
        'Fehlertolerantes Auto-Padding beim Dekodieren sowie strenge RFC-4648-Prüfung kanonischer Endbits',
        'Lokale Dateikodierung zu Base64 / Data-URL mit Bildvorschau und MIME-Erkennung über Magic Bytes',
      ],
      searchTerms: ['kodieren', 'dekodieren', 'datei', 'bild'],
    },
    jwt: {
      title: 'JWT- & JOSE-Workbench',
      navLabel: 'JWT',
      shortDescription:
        'JWS prüfen, signieren und verifizieren, JWE ver- oder entschlüsseln und Schlüssel zwischen PEM und JWK umwandeln.',
      metaTitle: 'JWT- & JOSE-Workbench — tools.fogapps.com',
      metaDescription:
        'Lokale RFC-konforme JWT-, JWS-, JWE- und JWK-Workbench mit Browser-Web-Crypto und optionalem explizitem JWKS-URL-Abruf.',
      highlights: ['JWS prüfen & signieren', 'JWE ver-/entschlüsseln', 'Schlüssel- & JWK-Studio'],
      capabilities: [
        'Kompakte JWS-Tokens (HS*, RS*, PS*, ES*, EdDSA) mit PEM-, X.509-, JWK- oder JWKS-Schlüsseln prüfen und verifizieren',
        'Kommentierte RFC-7519- und OIDC-Claim-Tabelle mit unabhängigen Signatur- und Claim-Prüfungen',
        'JWS signieren und kompakte JWE-Tokens lokal über Browser-Web-Crypto ver- und entschlüsseln',
        'Schlüssel- & JWK-Studio zum Erzeugen von Schlüsseln, PEM/JWK-Konvertieren und Berechnen von RFC-7638-SHA-256-Thumbprints',
        'Explizite Remote-Ausnahme: Nur ein Klick auf „JWKS-URL abrufen“ kontaktiert direkt einen Remote-Server aus Ihrem Browser',
      ],
      searchTerms: ['signatur', 'verifizieren', 'verschlüsseln', 'schlüssel'],
    },
    sse: {
      title: 'SSE-Stream-Viewer',
      navLabel: 'SSE',
      shortDescription:
        'Eine SSE-Aufzeichnung Ereignis für Ereignis abspielen und gestreamten Text von OpenAI oder Anthropic zusammensetzen.',
      metaTitle: 'SSE-Stream-Viewer — tools.fogapps.com',
      metaDescription:
        'Aufgezeichnete Server-Sent-Events-Streams lokal im Browser untersuchen und abspielen.',
      highlights: ['Ereignis-Zeitleiste', 'Lokale Wiedergabe', 'Text-Deltas'],
      capabilities: [
        'Eingefügte oder importierte UTF-8-Server-Sent-Events-Aufzeichnungen nach WHATWG-SSE-Framing parsen',
        'Ausgelöste Ereignisse sowie Kommentar- und Steuerblöcke ohne aktive Netzwerkverbindung untersuchen',
        'Schrittweise durch die Zeitleiste gehen oder abspielen und Text-Deltas von OpenAI oder Anthropic lokal rekonstruieren',
      ],
      searchTerms: ['ereignisse', 'wiedergabe', 'zeitleiste'],
    },
    'prompt-diff': {
      title: 'Prompt-Diff',
      navLabel: 'Prompt-Diff',
      shortDescription:
        'Prompts oder andere Texte zeilen- oder wortweise mit lokaler Hervorhebung und Leerzeichen-Optionen vergleichen.',
      metaTitle: 'Prompt-Diff — tools.fogapps.com',
      metaDescription:
        'Änderungen an Prompts und Texten zeilen- oder wortweise lokal im Browser vergleichen.',
      highlights: ['Zeilen- & Wort-Diff', 'Leerzeichen-Optionen', 'Ergebnis kopieren'],
      capabilities: [
        'Zwei Prompts oder Textentwürfe lokal zeilen- oder wortweise mit farbigen Markierungen vergleichen',
        'Ignorieren von Zeilenrand- oder Wort-Leerzeichen umschalten und formatiertes Diff-Ergebnis kopieren',
        'Begrenztes Diff-Budget im Browser, damit große Eingaben den Tab nie blockieren',
      ],
      searchTerms: ['textvergleich', 'vergleichen', 'leerzeichen'],
    },
    data: {
      title: 'JSON-, YAML- & TOML-Konverter',
      navLabel: 'Datenkonverter',
      shortDescription:
        'JSON, YAML und TOML konvertieren oder zwei Dokumente vergleichen, um geänderte Werte exakt zu sehen.',
      metaTitle: 'JSON-, YAML- & TOML-Konverter — tools.fogapps.com',
      metaDescription:
        'JSON-, YAML- und TOML-Konfigurationen konvertieren und strukturierte Werte lokal im Browser vergleichen.',
      highlights: ['Formatieren', 'JSON minifizieren', 'Werte vergleichen'],
      capabilities: [
        'Sauber zwischen JSON, YAML und TOML konvertieren sowie JSON lokal formatieren oder minifizieren',
        'Zwei strukturierte Dokumente nach Objektpfad und Array-Index vergleichen, um Wert- oder Schlüsselreihenfolge-Änderungen zu finden',
        'Läuft vollständig im Speicher, ohne Konfigurationsdateien oder Geheimnisse hochzuladen',
      ],
      searchTerms: ['formatieren', 'minifizieren', 'konverter'],
    },
    time: {
      title: 'Zeitstempel & Cron',
      navLabel: 'Zeit & Cron',
      shortDescription:
        'Unix-Zeitstempel in Ortszeit umrechnen oder Cron-Ausführungen in beliebigen IANA-Zeitzonen vorab prüfen.',
      metaTitle: 'Zeitstempel & Cron — tools.fogapps.com',
      metaDescription:
        'Unix-Sekunden/-Millisekunden und ISO-8601-Zeitstempel umrechnen, Sommerzeitübergänge prüfen und Cron-Pläne lokal anzeigen.',
      highlights: ['Unix-Zeit', 'ISO 8601', 'Zeitzonen'],
      capabilities: [
        'Unix-Sekunden, Unix-Millisekunden, ISO 8601 mit Offset und lokale Datum/Zeit-Angaben über IANA-Zeitzonen umrechnen',
        'Sommerzeit-Lücken und mehrdeutige Überschneidungen präzise erkennen',
        'Die nächsten fünf Ausführungen eines Standard-5-Feld-Cron-Ausdrucks in der gewählten Zeitzone anzeigen',
      ],
      searchTerms: ['datum', 'zeitzone', 'uhrzeit'],
    },
    ids: {
      title: 'ID-Generator & -Inspektor',
      navLabel: 'IDs',
      shortDescription:
        'UUID-v4/v7-, ULID- oder NanoID-Stapel erzeugen. Formate prüfen und eingebettete Zeitstempel auslesen.',
      metaTitle: 'ID-Generator & -Inspektor — tools.fogapps.com',
      metaDescription:
        'Stapel von UUID v4, UUID v7, ULID und NanoID erzeugen und eingebettete Zeitstempel lokal im Browser prüfen.',
      highlights: ['UUID v4 & v7', 'ULID', 'NanoID'],
      capabilities: [
        'Stapel von 1 bis 1.000 UUID v4, UUID v7, ULID oder 21-stelligen NanoIDs über Browser-CSPRNG erzeugen',
        'ID-Struktur, Versions-/Varianten-Bits prüfen und eingebettete Erstellungszeitstempel aus UUID v7 und ULID auslesen',
        'Keine Serveranfragen und keine Protokollierung von Kennungen',
      ],
      searchTerms: ['zufall', 'kennung', 'stapel'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Schema',
      shortDescription:
        'Ein JSON Schema in ein Pydantic-v2-Modell umwandeln oder ein Schema aus statischen Python-Deklarationen extrahieren.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Zwischen JSON-Schema-Objektmodellen und statischen Python-Pydantic-v2-Deklarationen lokal ohne Python-Ausführung konvertieren.',
      highlights: ['Verschachtelte Modelle', 'Aliase', 'Feldregeln'],
      capabilities: [
        'Pydantic-v2-BaseModel-Deklarationen aus JSON-Schema-Objektdefinitionen und $defs-Referenzen erzeugen',
        'JSON Schema aus statischen Python-Klassendeklarationen per lokalem Lezer-Parser extrahieren, ohne Python auszuführen',
        'Semantische Hinweise zu Typ-Coercion, optionalen Standardwerten und Extra-Feldern markieren',
      ],
      searchTerms: ['modell', 'validierung', 'schema'],
    },
    trace: {
      title: 'Agent-Trace-Viewer',
      navLabel: 'Agent-Trace',
      shortDescription:
        'Einen Gesprächsverlauf über Tool-Aufrufe, Ergebnisse und Spans verfolgen. Fehler filtern und Verbrauch prüfen.',
      metaTitle: 'Agent-Trace-Viewer — tools.fogapps.com',
      metaDescription:
        'JSON- oder JSONL-Agent-Traces lokal importieren, um Tool-Aufrufe zuzuordnen, Spans zu prüfen, Fehler zu filtern und Token-Verbrauch anzuzeigen.',
      highlights: ['Tool-Aufrufe', 'Spans', 'Verbrauch'],
      capabilities: [
        'Aufgezeichnete JSON- oder JSONL-Chatnachrichten, Tool-Aufrufe, Tool-Ergebnisse und Span-Logs lokal importieren',
        'Nach Eintragstyp, Fehlerstatus oder Suchtext filtern und verschachtelte Eltern-/Kind-Spans einrücken',
        'Vollständige strukturierte Nutzdaten und gemeldeten Token-Verbrauch prüfen, ohne Logs hochzuladen',
      ],
      searchTerms: ['agent', 'debug', 'unterhaltung'],
    },
    mcp: {
      title: 'MCP-Log-Inspektor',
      navLabel: 'MCP-Logs',
      shortDescription:
        'Aufgezeichneten MCP-Verkehr prüfen. Anfragen mit Antworten verknüpfen und Tool- von Protokollfehlern trennen.',
      metaTitle: 'MCP-Log-Inspektor — tools.fogapps.com',
      metaDescription:
        'Aufgezeichnete Model-Context-Protocol-JSON-RPC-Logs lokal prüfen und Anfragen, Antworten sowie Tool-Schemas abgleichen.',
      highlights: ['tools/list', 'tools/call', 'Eingabe-Schemas'],
      capabilities: [
        'Aufgezeichneten MCP-JSON- oder JSONL-Verkehr lokal importieren, ohne sich mit einem Live-MCP-Server zu verbinden',
        'JSON-RPC-Anfragen und -Antworten per ID koppeln und Protokollfehler von Tool-Ausführungsfehlern trennen',
        'tools/call-Aufrufe gegen entdeckte tools/list-Eingabeschemas abgleichen',
      ],
      searchTerms: ['protokoll', 'server', 'aufrufe'],
    },
    tokenizer: {
      title: 'Token-Zähler',
      navLabel: 'Tokenizer',
      shortDescription:
        'Token-Anzahlen für cl100k_base und o200k_base vergleichen und sehen, wie jede Kodierung denselben Text zerlegt.',
      metaTitle: 'Token-Zähler — tools.fogapps.com',
      metaDescription:
        'BPE-Token-Zahlen, Fragmente und Token-IDs für cl100k_base und o200k_base lokal in einem Web Worker vergleichen.',
      highlights: ['Token-IDs', 'UTF-8-Bytes', 'Vergleich'],
      capabilities: [
        'BPE-Tokenisierung für cl100k_base und o200k_base lokal in einem eigenen Web Worker ausführen',
        'Token-Zahlen, Byte-Längen und Fragmentgrenzen mit sichtbaren Leerzeichen-Markierungen vergleichen',
        'Vollständige Token-ID-Listen bis zum 128-KiB-UTF-8-Limit kopieren, ohne eine Modell-API aufzurufen',
      ],
      searchTerms: ['zählen', 'tokens', 'prompt'],
    },
    messages: {
      title: 'LLM-Anfragenkonverter',
      navLabel: 'LLM-Anfragen',
      shortDescription:
        'Anfragen zwischen OpenAI Chat Completions, Responses, Anthropic Messages und dem Gemini-SDK-Format umwandeln.',
      metaTitle: 'LLM-Anfragenkonverter — tools.fogapps.com',
      metaDescription:
        'LLM-Anfrage-JSON lokal zwischen OpenAI Chat Completions, Responses, Anthropic Messages und Gemini generateContent umwandeln.',
      highlights: ['Text', 'Tool-Aufrufe', 'Feldprüfungen'],
      capabilities: [
        'Textnachrichten und abgeschlossene Client-Funktionsaufrufe lokal in alle 12 Formatrichtungen konvertieren',
        'Zuordnung von Tool-Aufruf- und Ergebnis-IDs prüfen und nicht unterstützte Felder vorab ablehnen',
        'Anbieterspezifische Hinweise zu Modell-IDs, Systemanweisungen, Token-Limits und Streaming-Flags anzeigen',
      ],
      searchTerms: ['chat completions', 'protokoll', 'konvertieren'],
    },
  },
  pwa: {
    install: 'Installieren',
    installIos: 'Installieren (iOS)',
    iosGuideRegion: 'iOS-Installationsanleitung',
    iosGuideTitle: 'Als eigenständige App unter iOS installieren',
    iosGuideBody:
      'Tippen Sie in Safari auf Teilen → Zum Home-Bildschirm. Öffnen Sie die Home-Bildschirm-App nach der Installation einmal online, damit alle Tools offline laufen.',
    close: 'Schließen',
    updateReady:
      'Eine neue Version ist bereit, ohne Ihre Arbeit zu unterbrechen. Speichern Sie Ihre Eingaben, schließen Sie alle tools.fogapps.com-Tabs oder -Fenster und öffnen Sie die Seite erneut.',
  },
  errorBoundary: {
    badge: 'TOOL-LADEFEHLER',
    offlineTitle: 'Sie sind derzeit offline',
    onlineTitle: 'Dieses Tool-Modul konnte nicht geladen werden',
    offlineBody: 'Dieses Tool benötigt zum Laden eine Netzwerkverbindung. Verbinden Sie sich erneut und versuchen Sie es noch einmal.',
    onlineBody:
      'Die Anfrage ist wegen eines Netzwerkproblems oder eines neuen Deployments fehlgeschlagen. Versuchen Sie das Tool erneut zu laden oder laden Sie die Seite neu.',
    retry: 'Erneut versuchen',
    reload: 'Seite neu laden',
    backToAll: 'Zurück zu allen Tools',
  },
  notFound: {
    metaTitle: '404 — Tool nicht gefunden | tools.fogapps.com',
    title: 'Tool nicht gefunden',
    description:
      'Unter diesem Pfad ist kein Werkzeug hinterlegt. Kehren Sie zur Übersicht zurück, um eine verfügbare Workbench auszuwählen.',
    backButton: 'Zurück zu allen Tools',
  },
  footer: {
    note: 'Lokale Verarbeitung · Ohne Anmeldung',
    blogLink: 'Blog',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default de;
