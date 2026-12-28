import type { GuideMessages } from './types';

export default {
  workflowTitle: 'LLM-API-Mitschnitte lokal untersuchen',
  referenceTitle: 'Anleitung zur Werkbank',
  sampleInput: 'Synthetische Beispieleingabe',
  visibleOutput: 'Sichtbare Ausgabe (Auszug)',
  scopeTitle: 'Funktionsumfang und Datenschutz',
  nextTools: 'Weiterführende Werkzeuge',
  local: 'Kostenlos und ohne Konto. Die Daten werden im Browser verarbeitet.',
  offline: 'Für den Offline-Start die App installieren und einmal online öffnen, damit sie die nötigen Dateien bereitstellen kann. Bei einem gewöhnlichen Erstbesuch wird kein Service Worker registriert.',
  countTokens: 'BPE-Token zählen (A/B Δ)',
  countSizeLimit: 'Pro Seite sind bis zu 128 KiB UTF-8-Text möglich.',
  inspectTokens: 'Token-Abschnitte und IDs ansehen',
  tools: {
    messages: {
      title: 'LLM-Anfragen umwandeln: OpenAI, Anthropic und Gemini',
      task: 'JSON-Anfragen zwischen OpenAI Chat Completions, OpenAI Responses, Anthropic Messages und dem Gemini generateContent SDK umwandeln, mit Feldprüfung und anbieterspezifischen Warnungen.',
      scope: 'Unterstützt Textnachrichten und abgeschlossene clientseitige Funktionsaufrufe. Das Beispiel wandelt Chat Completions in Gemini um und meldet die verworfene Option stream. Der Tokenizer zählt OpenAI-BPE für Rohtext; daraus ergeben sich keine Abrechnungsdaten für API-Anfragen.',
    },
    sse: {
      title: 'SSE-Mitschnitte ansehen und OpenAI-/Anthropic-Text wiedergeben',
      task: 'Aufgezeichnete data-Frames nach dem WHATWG-Standard für Server-Sent Events (SSE) abspielen und erkannte Text-Deltas von OpenAI oder Anthropic zusammensetzen.',
      scope: 'Verarbeitet Mitschnitte. Das Werkzeug verbindet sich nicht mit Endpunkten und rekonstruiert kein vollständiges strukturiertes tool_calls-JSON. Jedes ausgegebene Ereignis endet mit einer Leerzeile.',
    },
    trace: {
      title: 'LLM-Trace-Ansicht für JSON- und JSONL-Protokolle',
      task: 'Aufgezeichnete Gesprächsschritte, Tool-Aufrufe, Nutzung und Spans mit Zeitangaben aus JSON oder JSONL in einer filterbaren Liste prüfen.',
      scope: 'Die Baumansicht rückt untergeordnete Einträge nur bei passenden Span- und Eltern-IDs ein. Für die Dauer ist ein expliziter Wert oder ein gültiges Paar aus Start- und Endzeit erforderlich.',
    },
    mcp: {
      title: 'Offline-Inspektor für MCP-JSON-RPC-Protokolle',
      task: 'Aufgezeichnetes MCP-stdio-JSON oder JSONL prüfen: tools/list-Schemas und tools/call-Argumente lesen, Aufrufe über JSON-RPC-IDs zuordnen und Protokoll- von Werkzeugfehlern unterscheiden.',
      scope: 'Untersucht vorhandene Mitschnitte. Anders als der über npx gestartete MCP Inspector startet er keine Server, ruft keine Werkzeuge auf und baut keine Live-Verbindung auf.',
    },
    'prompt-diff': {
      title: 'Prompt-Vergleich nebeneinander mit exakter BPE-Token-Differenz',
      task: 'Prompt-Versionen zeilen- oder wortweise nebeneinander vergleichen. Auf Wunsch die exakten OpenAI-BPE-Token für cl100k_base und o200k_base auf beiden Seiten zählen und die Differenz bei Token und UTF-8-Bytes mit Vorzeichen anzeigen.',
      scope: 'Zählt Rohtext mit OpenAI cl100k_base und o200k_base in einem Browser-Worker. Die Zahlen sind keine exakten Abrechnungswerte für Claude oder Gemini.',
    },
    tokenizer: {
      title: 'Exakte OpenAI-BPE-Tokenzählung mit Token-IDs',
      task: 'Rohtext einfügen und die exakten Tokenzahlen, Tokengrenzen und IDs von OpenAI cl100k_base und o200k_base vergleichen.',
      scope: 'Zählt den gesamten Text bis 128 KiB und zeigt die ersten 300 Token-Abschnitte je Kodierung. Anfrage-Overhead und Abrechnungsregeln des Anbieters sind nicht enthalten.',
    },
    jwt: {
      title: 'Lokaler JWT-Decoder und JOSE-Werkbank',
      task: 'JWT dekodieren, JWS prüfen und signieren, kompakte JWE ver- und entschlüsseln, PEM/X.509- und JWK/JWKS-Schlüsselmaterial umwandeln und RFC-7638-SHA-256-JWK-Fingerabdrücke berechnen.',
      scope: 'Dekodieren prüft keine Signatur. JOSE läuft lokal mit Web Crypto im Browser. Nur ein Klick auf „JWKS-URL abrufen“ kontaktiert einen entfernten Server; Antworten werden nie im Cache abgelegt. Beispieltoken und Geheimschlüssel sind nur für Tests bestimmt.',
    },
  },
} satisfies GuideMessages;
