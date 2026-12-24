import ai from '../workbenches/ai/fr';
import core from '../workbenches/core/fr';
import crypto from '../workbenches/crypto/fr';
import type { AppMessages } from './en';

const fr: AppMessages = {
  seo: {
    siteTitle: 'tools.fogapps.com — Outils développeur 100 % locaux',
    siteDescription:
      'Utilitaires développeur locaux dans le navigateur : Base64, JWT et JOSE, flux SSE, diff de prompts, JSON/YAML/TOML, horodatages/cron, identifiants, Pydantic/JSON Schema, traces d’agent, journaux MCP, jetons BPE et conversion de requêtes LLM.',
    ogTitle: 'tools.fogapps.com — Outils développeur 100 % locaux',
    ogDescription:
      'Ateliers développeur rapides et locaux dans le navigateur via Web APIs et Web Crypto. Vos données restent sur votre appareil.',
    twitterDescription:
      'Outils développeur locaux par Wh1isper : Base64, JWT/JOSE, formats de données, cron, tokens et protocoles LLM.',
  },
  nav: {
    skipToContent: 'Aller au contenu principal',
    allTools: 'Tous les outils',
    chooseTool: 'Choisir un outil',
    toolNavigation: 'Navigation des outils',
    localOnly: 'Local uniquement',
    localOnlyTitle:
      'Traite les données localement via Web APIs et Web Crypto (la récupération explicite d’une URL JWKS dans JWT est la seule requête distante)',
    languageLabel: 'Changer de langue',
    followBrowser: 'Suivre le navigateur ({language})',
    loadError: 'Impossible de charger le pack de langue. Veuillez réessayer.',
    retry: 'Réessayer',
    loading: 'Chargement…',
  },
  hub: {
    headline: 'Des outils développeur dans votre navigateur',
    description:
      'Comparez des configurations, rejouez des flux et inspectez des jetons ou appels d’outils en local. Vos entrées restent sur cet appareil.',
    filterPlaceholder: 'Rechercher un outil : JSON, Cron, Gemini…',
    filterClear: 'Effacer',
    noMatches: 'Aucun outil ne correspond à ce filtre.',
    countLabel: '{shown} sur {total} outils',
    quickAccess: 'Accès rapide',
    favorites: 'Favoris',
    recent: 'Récents',
    availableTools: 'Outils disponibles',
    addFavorite: 'Ajouter {tool} aux favoris',
    removeFavorite: 'Retirer {tool} des favoris',
    openTool: 'Ouvrir {tool}',
    staticRuntimeNote:
      'Fonctionne localement dans votre navigateur via les Web APIs natives et Web Crypto. Activez JavaScript pour utiliser l’atelier interactif.',
    staticJwtRuntimeNote:
      'Fonctionne localement dans votre navigateur via Web Crypto. Seul un clic sur « Récupérer l’URL JWKS » envoie une requête réseau directe explicite depuis votre navigateur ; la réponse n’est jamais mise en cache.',
  },
  categories: {
    encoding: 'Encodage et jetons',
    data: 'Données et schémas',
    time: 'Temps et identifiants',
    streaming: 'Flux et traces',
    ai: 'Outils IA',
  },
  tools: {
    base64: {
      title: 'Atelier Base64',
      navLabel: 'Base64',
      shortDescription:
        'Encodez ou décodez du texte, de l’hexadécimal, des fichiers et des Data URL. Basculez entre Base64 standard et Base64URL.',
      metaTitle: 'Atelier Base64 — tools.fogapps.com',
      metaDescription:
        'Atelier local Base64 et Base64URL conforme RFC 4648 pour texte UTF-8, octets hexadécimaux, fichiers et Data URL.',
      highlights: ['Standard et URL-Safe', 'UTF-8 et octets hex', 'Fichiers et Data URL'],
      capabilities: [
        'Encodage et décodage RFC 4648 Standard (+ / =) et Base64URL (- _)',
        'Conversion bidirectionnelle texte UTF-8 et octets hexadécimaux avec retour à la ligne PEM 64 ou MIME 76 optionnel',
        'Décodage tolérant avec remplissage automatique et validation stricte des bits de fin canoniques RFC 4648',
        'Encodage local de fichiers en Base64 / Data URL avec aperçu d’image et détection MIME par octets magiques',
      ],
      searchTerms: ['encodage', 'décodage', 'fichier', 'image'],
    },
    jwt: {
      title: 'Atelier JWT et JOSE',
      navLabel: 'JWT',
      shortDescription:
        'Inspectez, signez et vérifiez des JWS, chiffrez ou déchiffrez des JWE et convertissez des clés PEM et JWK.',
      metaTitle: 'Atelier JWT et JOSE — tools.fogapps.com',
      metaDescription:
        'Atelier local JWT, JWS, JWE et JWK conforme aux RFC avec Web Crypto et récupération explicite optionnelle d’une URL JWKS.',
      highlights: ['Signer et vérifier JWS', 'Chiffrer/déchiffrer JWE', 'Studio clés et JWK'],
      capabilities: [
        'Inspecter et vérifier des jetons JWS compacts (HS*, RS*, PS*, ES*, EdDSA) avec clés PEM, X.509, JWK ou JWKS',
        'Tableau annoté des revendications RFC 7519 et OIDC avec vérifications indépendantes de signature et de revendications',
        'Signer des JWS et chiffrer/déchiffrer des JWE compacts localement via Web Crypto du navigateur',
        'Studio clés et JWK pour générer des clés, convertir PEM/JWK et calculer l’empreinte SHA-256 RFC 7638',
        'Exception distante explicite : seul un clic sur « Récupérer l’URL JWKS » contacte directement un serveur distant depuis votre navigateur',
      ],
      searchTerms: ['jeton', 'signature', 'vérifier', 'chiffrer', 'clé'],
    },
    sse: {
      title: 'Visionneuse de flux SSE',
      navLabel: 'SSE',
      shortDescription:
        'Rejouez une capture SSE événement par événement et reconstituez le texte diffusé par OpenAI ou Anthropic.',
      metaTitle: 'Visionneuse de flux SSE — tools.fogapps.com',
      metaDescription:
        'Inspectez et rejouez des captures Server-Sent Events localement dans votre navigateur.',
      highlights: ['Chronologie', 'Relecture locale', 'Deltas texte'],
      capabilities: [
        'Analyser des captures Server-Sent Events UTF-8 collées ou importées selon le cadrage WHATWG SSE',
        'Inspecter les événements émis et les blocs de commentaire/contrôle sans ouvrir de connexion réseau active',
        'Avancer pas à pas ou rejouer la chronologie et reconstituer localement les deltas texte OpenAI ou Anthropic',
      ],
      searchTerms: ['flux', 'relecture', 'chronologie'],
    },
    'prompt-diff': {
      title: 'Diff de prompts',
      navLabel: 'Diff de prompts',
      shortDescription:
        'Comparez des prompts ou textes ligne par ligne ou mot par mot avec surlignage local et gestion des espaces.',
      metaTitle: 'Diff de prompts — tools.fogapps.com',
      metaDescription:
        'Comparez les différences de prompts et de textes par ligne ou par mot localement dans votre navigateur.',
      highlights: ['Diff ligne et mot', 'Gestion des espaces', 'Copie du diff'],
      capabilities: [
        'Comparer deux prompts ou brouillons en local ligne par ligne ou mot par mot avec surlignage couleur',
        'Ignorer à la demande les espaces en bord de ligne ou entre mots et copier le résultat formaté',
        'Budget de comparaison borné dans le navigateur pour éviter de figer l’onglet sur de gros textes',
      ],
      searchTerms: ['différence', 'comparer', 'espaces'],
    },
    data: {
      title: 'Convertisseur JSON, YAML et TOML',
      navLabel: 'Convertisseur',
      shortDescription:
        'Convertissez entre JSON, YAML et TOML, ou comparez deux documents pour voir exactement quelles valeurs ont changé.',
      metaTitle: 'Convertisseur JSON, YAML et TOML — tools.fogapps.com',
      metaDescription:
        'Convertissez des configurations JSON, YAML et TOML et comparez leurs valeurs structurées localement.',
      highlights: ['Formater', 'Minifier JSON', 'Comparer les valeurs'],
      capabilities: [
        'Convertir proprement entre JSON, YAML et TOML et formater ou minifier du JSON localement',
        'Comparer deux documents structurés par chemin d’objet et index de tableau pour repérer les changements de valeur ou d’ordre de clés',
        'Exécution entièrement en mémoire sans jamais envoyer de fichiers de configuration ni de secrets',
      ],
      searchTerms: ['formater', 'minifier', 'convertisseur'],
    },
    time: {
      title: 'Horodatages et Cron',
      navLabel: 'Temps et Cron',
      shortDescription:
        'Convertissez des horodatages Unix en heure locale ou prévisualisez les exécutions d’un cron dans tout fuseau IANA.',
      metaTitle: 'Horodatages et Cron — tools.fogapps.com',
      metaDescription:
        'Convertissez secondes/millisecondes Unix et ISO 8601, vérifiez le passage à l’heure d’été et prévisualisez des expressions cron en local.',
      highlights: ['Temps Unix', 'ISO 8601', 'Fuseaux horaires'],
      capabilities: [
        'Convertir secondes Unix, millisecondes Unix, ISO 8601 avec décalage et dates locales dans tous les fuseaux IANA',
        'Détecter avec précision les sauts et chevauchements ambigus liés au changement d’heure',
        'Prévisualiser les cinq prochaines exécutions d’une expression cron standard à cinq champs dans le fuseau choisi',
      ],
      searchTerms: ['date', 'fuseau', 'horloge'],
    },
    ids: {
      title: 'Générateur et inspecteur d’ID',
      navLabel: 'Identifiants',
      shortDescription:
        'Générez des lots d’UUID v4/v7, ULID ou NanoID. Inspectez leur format et lisez l’horodatage intégré.',
      metaTitle: 'Générateur et inspecteur d’ID — tools.fogapps.com',
      metaDescription:
        'Générez des lots d’UUID v4, UUID v7, ULID et NanoID et inspectez les horodatages intégrés localement.',
      highlights: ['UUID v4 et v7', 'ULID', 'NanoID'],
      capabilities: [
        'Générer des lots de 1 à 1 000 UUID v4, UUID v7, ULID ou NanoID de 21 caractères via le CSPRNG du navigateur',
        'Inspecter la structure, la version, la variante et extraire l’horodatage de création des UUID v7 et ULID',
        'Aucune requête serveur ni journalisation d’identifiants',
      ],
      searchTerms: ['aléatoire', 'identifiant', 'lot'],
    },
    schema: {
      title: 'JSON Schema ↔ Pydantic',
      navLabel: 'Schémas',
      shortDescription:
        'Transformez un JSON Schema en modèle Pydantic v2 ou extrayez un schéma depuis des déclarations Python statiques.',
      metaTitle: 'JSON Schema ↔ Pydantic — tools.fogapps.com',
      metaDescription:
        'Convertissez entre objets JSON Schema et déclarations Python Pydantic v2 statiques localement sans exécuter Python.',
      highlights: ['Modèles imbriqués', 'Alias', 'Contraintes de champ'],
      capabilities: [
        'Générer des déclarations Pydantic v2 BaseModel à partir de définitions JSON Schema et de références $defs',
        'Extraire un JSON Schema depuis des classes Python statiques avec un analyseur Lezer local sans exécuter Python',
        'Signaler les subtilités sémantiques sur la coercition, les valeurs par défaut optionnelles et les champs supplémentaires',
      ],
      searchTerms: ['modèle', 'validation', 'schéma'],
    },
    trace: {
      title: 'Visionneuse de traces d’agent',
      navLabel: 'Traces d’agent',
      shortDescription:
        'Suivez une conversation à travers appels d’outils, résultats et spans. Filtrez les erreurs et vérifiez l’usage.',
      metaTitle: 'Visionneuse de traces d’agent — tools.fogapps.com',
      metaDescription:
        'Importez localement des traces d’agent JSON ou JSONL pour associer appels d’outils, inspecter les spans, filtrer les erreurs et consulter l’usage.',
      highlights: ['Appels d’outils', 'Spans', 'Consommation'],
      capabilities: [
        'Importer localement des journaux JSON ou JSONL de messages, appels d’outils, résultats et spans',
        'Filtrer par type d’entrée, erreur ou texte recherché et indenter les spans parents/enfants imbriqués',
        'Inspecter les charges structurées complètes et l’usage de jetons sans envoyer vos journaux',
      ],
      searchTerms: ['agent', 'débogage', 'conversation'],
    },
    mcp: {
      title: 'Inspecteur de journaux MCP',
      navLabel: 'Journaux MCP',
      shortDescription:
        'Inspectez du trafic MCP enregistré. Associez requêtes et réponses et distinguez erreurs d’outil et erreurs de protocole.',
      metaTitle: 'Inspecteur de journaux MCP — tools.fogapps.com',
      metaDescription:
        'Inspectez localement des journaux JSON-RPC Model Context Protocol en associant requêtes, réponses et schémas d’outils.',
      highlights: ['tools/list', 'tools/call', 'Schémas d’entrée'],
      capabilities: [
        'Importer localement du trafic MCP JSON ou JSONL enregistré sans se connecter à un serveur MCP actif',
        'Associer requêtes et réponses JSON-RPC par identifiant et séparer erreurs de protocole et erreurs d’exécution d’outil',
        'Croiser les appels tools/call avec les schémas d’entrée découverts dans tools/list',
      ],
      searchTerms: ['protocole', 'serveur', 'appels'],
    },
    tokenizer: {
      title: 'Compteur de jetons',
      navLabel: 'Tokeniseur',
      shortDescription:
        'Comparez les comptes de jetons cl100k_base et o200k_base et voyez comment chaque encodage découpe le même texte.',
      metaTitle: 'Compteur de jetons — tools.fogapps.com',
      metaDescription:
        'Comparez localement les comptes, segments et identifiants BPE cl100k_base et o200k_base dans un Web Worker.',
      highlights: ['IDs de jetons', 'Octets UTF-8', 'Comparaison'],
      capabilities: [
        'Exécuter la tokenisation BPE cl100k_base et o200k_base localement dans un Web Worker dédié',
        'Comparer le nombre de jetons, la taille en octets et les frontières de segments avec marqueurs d’espaces visibles',
        'Copier la liste complète des IDs de jetons jusqu’à 128 Kio UTF-8 sans appeler d’API de modèle',
      ],
      searchTerms: ['compter', 'jetons', 'prompt'],
    },
    messages: {
      title: 'Convertisseur de requêtes LLM',
      navLabel: 'Requêtes LLM',
      shortDescription:
        'Convertissez des requêtes entre OpenAI Chat Completions, Responses, Anthropic Messages et le SDK Gemini.',
      metaTitle: 'Convertisseur de requêtes LLM — tools.fogapps.com',
      metaDescription:
        'Convertissez localement le JSON des requêtes LLM entre OpenAI Chat Completions, Responses, Anthropic Messages et Gemini generateContent.',
      highlights: ['Texte', 'Appels d’outils', 'Contrôle des champs'],
      capabilities: [
        'Convertir localement messages texte et appels de fonction client terminés dans les 12 sens de conversion',
        'Valider l’appariement des IDs d’appel/résultat d’outil et rejeter les champs non pris en charge avant conversion',
        'Afficher des avertissements par fournisseur sur les IDs de modèle, instructions système, limites de jetons et streaming',
      ],
      searchTerms: ['chat completions', 'protocole', 'convertir'],
    },
  },
  pwa: {
    install: 'Installer',
    installIos: 'Installer (iOS)',
    iosGuideRegion: 'Guide d’installation iOS',
    iosGuideTitle: 'Installer comme application autonome sur iOS',
    iosGuideBody:
      'Dans Safari, touchez Partager → Sur l’écran d’accueil. Après l’installation, ouvrez l’application une fois en ligne pour que tous les outils fonctionnent hors ligne.',
    close: 'Fermer',
    updateReady:
      'Une nouvelle version est prête sans interrompre votre travail. Enregistrez vos données, fermez tous les onglets ou fenêtres tools.fogapps.com puis rouvrez pour mettre à jour.',
  },
  errorBoundary: {
    badge: 'ÉCHEC DU CHARGEMENT',
    offlineTitle: 'Vous êtes actuellement hors ligne',
    onlineTitle: 'Impossible de charger ce module d’outil',
    offlineBody: 'Cet outil nécessite une connexion réseau pour se charger. Reconnectez-vous puis réessayez.',
    onlineBody:
      'La requête a échoué à cause d’un problème réseau ou d’une mise à jour récente. Réessayez de charger cet outil ou rechargez la page.',
    retry: 'Réessayer',
    reload: 'Recharger la page',
    backToAll: 'Retour à tous les outils',
  },
  notFound: {
    metaTitle: '404 — Outil introuvable | tools.fogapps.com',
    title: 'Outil introuvable',
    description:
      'Aucun utilitaire n’est monté sur ce chemin. Retournez à l’accueil pour choisir un atelier disponible.',
    backButton: 'Retour à tous les outils',
  },
  footer: {
    note: 'Traitement local · Sans connexion',
    blogLink: 'Blog',
  },
  workbenches: {
    ...core,
    ...ai,
    ...crypto,
  },
};

export default fr;
