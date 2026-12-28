import type { GuideMessages } from './types';

export default {
  workflowTitle: 'Déboguer localement les captures d’API LLM',
  referenceTitle: 'Guide de l’atelier',
  sampleInput: 'Entrée d’exemple synthétique',
  visibleOutput: 'Résultat visible (extrait)',
  scopeTitle: 'Périmètre et confidentialité',
  nextTools: 'Poursuivre avec',
  local: 'Gratuit et sans compte. Le traitement reste dans votre navigateur.',
  offline: 'Pour rouvrir l’application hors connexion, installez-la et ouvrez-la une fois en ligne afin qu’elle prépare ses ressources. Une première visite ordinaire n’enregistre pas de Service Worker.',
  countTokens: 'Compter les jetons BPE (A/B Δ)',
  countSizeLimit: 'Chaque côté accepte jusqu’à 128 KiB de texte UTF-8.',
  inspectTokens: 'Examiner les fragments et identifiants de jetons',
  tools: {
    messages: {
      title: 'Convertisseur de requêtes LLM : OpenAI, Anthropic et Gemini',
      task: 'Convertissez les requêtes JSON entre OpenAI Chat Completions, OpenAI Responses, Anthropic Messages et le SDK Gemini generateContent, avec contrôle des champs et avertissements par fournisseur.',
      scope: 'Convertit les messages texte et les appels de fonction côté client terminés. L’exemple convertit Chat Completions vers Gemini et signale la suppression de l’option stream. Le tokenizer compte précisément les jetons BPE OpenAI du texte brut, pas la facturation des requêtes.',
    },
    sse: {
      title: 'Visionneuse SSE et lecture du texte OpenAI et Anthropic',
      task: 'Rejouez les trames data capturées au format Server-Sent Events (SSE) du WHATWG et assemblez les fragments de texte reconnus d’OpenAI ou d’Anthropic.',
      scope: 'Traite les flux enregistrés, sans se connecter à un point de terminaison ni reconstruire le JSON structuré complet de tool_calls. Terminez chaque événement avec une ligne vide pour qu’il soit émis.',
    },
    trace: {
      title: 'Visionneuse de traces LLM pour journaux JSON et JSONL',
      task: 'Inspectez les tours de conversation, les appels d’outils, l’usage et les spans chronométrés enregistrés en JSON ou JSONL dans une liste filtrable.',
      scope: 'Le mode arbre n’indente les enfants que si les identifiants du span et du parent correspondent. Une durée explicite ou des horodatages de début et de fin valides sont nécessaires pour afficher une durée.',
    },
    mcp: {
      title: 'Inspecteur hors ligne de journaux MCP JSON-RPC',
      task: 'Inspectez des captures MCP sur stdio en JSON ou JSONL : lisez les schémas de tools/list et les arguments de tools/call, appariez les appels par identifiant JSON-RPC et distinguez les erreurs de protocole des erreurs d’outil.',
      scope: 'Lit les captures existantes. Contrairement à MCP Inspector lancé avec npx, cet outil ne lance pas de serveur, n’appelle pas d’outil et n’ouvre pas de connexion directe.',
    },
    'prompt-diff': {
      title: 'Comparaison de prompts côte à côte et écart exact de jetons BPE',
      task: 'Comparez deux versions côte à côte, ligne par ligne ou mot par mot. À la demande, comptez exactement les jetons BPE OpenAI cl100k_base et o200k_base des deux côtés et affichez les écarts signés en jetons et en octets UTF-8.',
      scope: 'Compte le texte brut avec OpenAI cl100k_base et o200k_base dans un worker du navigateur. Les chiffres ne correspondent pas à la facturation exacte de Claude ou de Gemini.',
    },
    tokenizer: {
      title: 'Compteur exact de jetons BPE OpenAI et affichage des identifiants',
      task: 'Collez du texte brut pour comparer le nombre exact de jetons, leurs limites et leurs identifiants entre OpenAI cl100k_base et o200k_base.',
      scope: 'Compte tout le texte jusqu’à 128 KiB et affiche les 300 premiers fragments par encodage. L’enveloppe de requête et les règles de facturation du fournisseur ne sont pas prises en compte.',
    },
    jwt: {
      title: 'Décodeur JWT local et atelier JOSE',
      task: 'Décodez les JWT, vérifiez et signez les JWS, chiffrez et déchiffrez les JWE compacts, convertissez les clés PEM/X.509 et JWK/JWKS et calculez les empreintes JWK SHA-256 selon RFC 7638.',
      scope: 'Décoder ne vérifie pas la signature. Les opérations JOSE utilisent Web Crypto localement. Seul le bouton de récupération de l’URL JWKS contacte un serveur distant ; ses réponses ne sont jamais mises en cache. Le jeton et le secret de l’exemple servent uniquement aux tests.',
    },
  },
} satisfies GuideMessages;
