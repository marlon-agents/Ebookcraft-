import type { LanguageCode } from "../audio/types";

export interface TranslationDictionary {
  brand: string;
  navListen: string;
  navStudio: string;
  navArchitecture: string;
  ctaCraft: string;
  ttsSettings: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPickBookHint: string;
  readerReady: string;
  readerPlaying: string;
  readerPaused: string;
  readerPlayBtn: string;
  readerPauseBtn: string;
  readerClickWordHint: string;
  readerGenre: string;
  readerLength: string;
  readerPerformance: string;
  readerFullCast: string;
  readerOpenInStudio: string;
  audioModeDemo: string;
  audioModeWebSpeech: string;
  audioModeByok: string;
  castSectionEyebrow: string;
  castSectionTitle: string;
  castSectionDesc: string;
  sfxSectionTitle: string;
  sfxTriggerHint: string;
  stickersTitle: string;
  stickersDesc: string;
  catalogBannerEyebrow: string;
  catalogBannerTitle: string;
  catalogBannerLink: string;
  catalogSearchPlaceholder: string;
  catalogAllGenres: string;
  catalogAllLanguages: string;
  catalogOpenReader: string;
  catalogOpenStudio: string;
  studioTitle: string;
  studioSubtitle: string;
  studioStep1: string;
  studioStep2: string;
  studioStep3: string;
  studioDropHint: string;
  studioPastePlaceholder: string;
  studioParseBtn: string;
  studioAssignVoice: string;
  studioPreviewReader: string;
  studioExportJson: string;
  studioExportVtt: string;
  studioExportSrt: string;
  studioExportWav: string;
  footerTagline: string;
  footerMitBadge: string;
  footerOpenSource: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    brand: "ebookcraft",
    navListen: "Listen",
    navStudio: "Studio",
    navArchitecture: "Architecture",
    ctaCraft: "Craft your ebook",
    ttsSettings: "TTS Engine",
    heroEyebrow: "Open-source interactive audiobooks",
    heroTitle: "Craft living audiobooks",
    heroSubtitle:
      "Word-synced open-book playback, multi-voice character casts, procedural Web Audio SFX, and a local EPUB-to-audiobook studio.",
    heroPickBookHint: "Click any spine on the bookshelf to open it",
    readerReady: "READY TO PLAY",
    readerPlaying: "PLAYING NOW",
    readerPaused: "PAUSED",
    readerPlayBtn: "Play",
    readerPauseBtn: "Pause",
    readerClickWordHint: "Click any word to jump audio directly to that line",
    readerGenre: "Genre",
    readerLength: "Length",
    readerPerformance: "Performance",
    readerFullCast: "Full cast + SFX",
    readerOpenInStudio: "Remix in Studio",
    audioModeDemo: "Demo Synth (Offline WAV)",
    audioModeWebSpeech: "Browser TTS (Web Speech)",
    audioModeByok: "BYOK Endpoint",
    castSectionEyebrow: "Sound effects & full cast",
    castSectionTitle: "Every character speaks with distinct cadence & atmosphere",
    castSectionDesc:
      "Dialogue lines automatically route to assigned character voices while ambient Web Audio synthesizers layer rain, footsteps, and harbor waves without external audio lock-in.",
    sfxSectionTitle: "Interactive SFX palette",
    sfxTriggerHint: "Trigger any procedural cue",
    stickersTitle: "Character voices — Press a sticker to hear it",
    stickersDesc: "Each character profile carries its own pitch, pace, and acoustic signature.",
    catalogBannerEyebrow: "100% open source · public domain library",
    catalogBannerTitle: "Explore classic literature ready for synced listening",
    catalogBannerLink: "Open full catalog →",
    catalogSearchPlaceholder: "Search title or author...",
    catalogAllGenres: "All genres",
    catalogAllLanguages: "All languages",
    catalogOpenReader: "Read & Listen",
    catalogOpenStudio: "Open in Studio",
    studioTitle: "Ebookcraft Studio",
    studioSubtitle:
      "Import an EPUB, Markdown, or TXT manuscript right in your browser, segment character dialogue, map voices, and export open timestamps & WAV audio.",
    studioStep1: "1. Manuscript",
    studioStep2: "2. Cast & Segments",
    studioStep3: "3. Preview & Export",
    studioDropHint: "Drop an .epub, .md, or .txt file here (or click to browse)",
    studioPastePlaceholder: "Or paste chapter prose with quoted dialogue here...",
    studioParseBtn: "Parse & Segment Manuscript",
    studioAssignVoice: "Assigned voice",
    studioPreviewReader: "Send to Open-Book Reader",
    studioExportJson: "Export Project (.json)",
    studioExportVtt: "Export WebVTT (.vtt)",
    studioExportSrt: "Export Subtitles (.srt)",
    studioExportWav: "Export Synth WAV (.wav)",
    footerTagline: "Open-source interactive audiobook craftsmanship under the MIT License.",
    footerMitBadge: "MIT Licensed",
    footerOpenSource: "Clean-room open architecture",
  },
  "pt-BR": {
    brand: "ebookcraft",
    navListen: "Ouvir",
    navStudio: "Estúdio",
    navArchitecture: "Arquitetura",
    ctaCraft: "Converter seu livro",
    ttsSettings: "Motor TTS",
    heroEyebrow: "Audiolivros interativos open source",
    heroTitle: "Audiolivros vivos em código aberto",
    heroSubtitle:
      "Leitor em livro aberto sincronizado palavra por palavra, elenco multi-vozes, efeitos sonoros via Web Audio API e estúdio local de EPUB para audiobook.",
    heroPickBookHint: "Clique em qualquer lombada da estante para abrir a obra",
    readerReady: "PRONTO PARA TOCAR",
    readerPlaying: "REPRODUZINDO",
    readerPaused: "PAUSADO",
    readerPlayBtn: "Tocar",
    readerPauseBtn: "Pausar",
    readerClickWordHint: "Clique em qualquer palavra para pular o áudio exatamente para ela",
    readerGenre: "Gênero",
    readerLength: "Duração",
    readerPerformance: "Elenco",
    readerFullCast: "Elenco completo + SFX",
    readerOpenInStudio: "Editar no Estúdio",
    audioModeDemo: "Síntese Demo (WAV Offline)",
    audioModeWebSpeech: "TTS do Navegador (Web Speech)",
    audioModeByok: "Endpoint BYOK",
    castSectionEyebrow: "Efeitos sonoros & elenco",
    castSectionTitle: "Cada personagem com voz própria e ambientação sonora",
    castSectionDesc:
      "Falas em diálogo são roteadas automaticamente para os perfis de voz enquanto sintetizadores Web Audio geram chuva, passos e ondas em tempo real sem arquivos proprietários.",
    sfxSectionTitle: "Paleta interativa de SFX",
    sfxTriggerHint: "Acione qualquer efeito procedural",
    stickersTitle: "Vozes dos personagens — Pressione um sticker para ouvir",
    stickersDesc: "Cada perfil vocal define altura, ritmo e timbre distintos.",
    catalogBannerEyebrow: "100% código aberto · acervo em domínio público",
    catalogBannerTitle: "Comece a ouvir obras clássicas agora mesmo",
    catalogBannerLink: "Ver catálogo completo →",
    catalogSearchPlaceholder: "Buscar por título ou autor...",
    catalogAllGenres: "Todos os gêneros",
    catalogAllLanguages: "Todos os idiomas",
    catalogOpenReader: "Ler e Ouvir",
    catalogOpenStudio: "Abrir no Estúdio",
    studioTitle: "Estúdio Ebookcraft",
    studioSubtitle:
      "Importe arquivos EPUB, Markdown ou TXT no navegador, separe diálogos de personagens, associe vozes e exporte timestamps abertos e áudio WAV.",
    studioStep1: "1. Manuscrito",
    studioStep2: "2. Elenco e Falas",
    studioStep3: "3. Prévia e Exportação",
    studioDropHint: "Arraste um arquivo .epub, .md ou .txt aqui (ou clique para selecionar)",
    studioPastePlaceholder: "Ou cole aqui o texto de um capítulo com diálogos entre aspas...",
    studioParseBtn: "Processar e Segmentar",
    studioAssignVoice: "Voz atribuída",
    studioPreviewReader: "Testar no Leitor Aberto",
    studioExportJson: "Exportar Projeto (.json)",
    studioExportVtt: "Exportar WebVTT (.vtt)",
    studioExportSrt: "Exportar Legendas (.srt)",
    studioExportWav: "Exportar Áudio (.wav)",
    footerTagline: "Leitura interativa e produção de audiolivros sob licença MIT.",
    footerMitBadge: "Licença MIT",
    footerOpenSource: "Arquitetura aberta clean-room",
  },
  es: {
    brand: "ebookcraft",
    navListen: "Escuchar",
    navStudio: "Estudio",
    navArchitecture: "Arquitectura",
    ctaCraft: "Convierte tu libro",
    ttsSettings: "Motor TTS",
    heroEyebrow: "Audiolibros interactivos de código abierto",
    heroTitle: "Audiolibros vivos y abiertos",
    heroSubtitle:
      "Reproductor en libro abierto sincronizado palabra por palabra, elenco multivoz, efectos Web Audio y estudio local de EPUB a audiolibro.",
    heroPickBookHint: "Haz clic en cualquier lomo del estante para abrirlo",
    readerReady: "LISTO PARA REPRODUCIR",
    readerPlaying: "REPRODUCIENDO",
    readerPaused: "PAUSADO",
    readerPlayBtn: "Reproducir",
    readerPauseBtn: "Pausar",
    readerClickWordHint: "Haz clic en cualquier palabra para saltar el audio a ese punto",
    readerGenre: "Género",
    readerLength: "Duración",
    readerPerformance: "Elenco",
    readerFullCast: "Elenco completo + SFX",
    readerOpenInStudio: "Abrir en Estudio",
    audioModeDemo: "Síntesis Demo (WAV Offline)",
    audioModeWebSpeech: "TTS del Navegador",
    audioModeByok: "Endpoint BYOK",
    castSectionEyebrow: "Efectos sonoros y elenco",
    castSectionTitle: "Cada personaje habla con su propia cadencia y atmósfera",
    castSectionDesc:
      "Las líneas de diálogo se asignan automáticamente a voces de personajes mientras Web Audio sintetiza lluvia, pasos y olas al instante.",
    sfxSectionTitle: "Paleta interactiva de SFX",
    sfxTriggerHint: "Prueba cualquier efecto procedural",
    stickersTitle: "Voces de personajes — Pulsa un sticker para escucharlo",
    stickersDesc: "Cada perfil vocal conserva tono, ritmo y carácter propio.",
    catalogBannerEyebrow: "100% código abierto · dominio público",
    catalogBannerTitle: "Explora literatura clásica lista para escuchar",
    catalogBannerLink: "Ver catálogo completo →",
    catalogSearchPlaceholder: "Buscar título o autor...",
    catalogAllGenres: "Todos los géneros",
    catalogAllLanguages: "Todos los idiomas",
    catalogOpenReader: "Leer y Escuchar",
    catalogOpenStudio: "Abrir en Estudio",
    studioTitle: "Estudio Ebookcraft",
    studioSubtitle:
      "Importa archivos EPUB, Markdown o TXT en tu navegador, segmenta diálogos, asigna voces y exporta subtítulos sincronizados y audio WAV.",
    studioStep1: "1. Manuscrito",
    studioStep2: "2. Elenco y Segmentos",
    studioStep3: "3. Vista previa y Exportación",
    studioDropHint: "Suelta un archivo .epub, .md o .txt aquí (o haz clic)",
    studioPastePlaceholder: "O pega aquí un capítulo con diálogos...",
    studioParseBtn: "Analizar y Segmentar",
    studioAssignVoice: "Voz asignada",
    studioPreviewReader: "Abrir en Lector",
    studioExportJson: "Exportar Proyecto (.json)",
    studioExportVtt: "Exportar WebVTT (.vtt)",
    studioExportSrt: "Exportar Subtítulos (.srt)",
    studioExportWav: "Exportar WAV (.wav)",
    footerTagline: "Audiolibros interactivos de código abierto bajo licencia MIT.",
    footerMitBadge: "Licencia MIT",
    footerOpenSource: "Arquitectura abierta clean-room",
  },
  fr: {
    brand: "ebookcraft",
    navListen: "Écouter",
    navStudio: "Studio",
    navArchitecture: "Architecture",
    ctaCraft: "Convertir un livre",
    ttsSettings: "Moteur TTS",
    heroEyebrow: "Livres audio interactifs open source",
    heroTitle: "Des livres audio vivants",
    heroSubtitle:
      "Lecteur à livre ouvert synchronisé mot à mot, distribution multi-voix, bruitages Web Audio et studio local EPUB vers livre audio.",
    heroPickBookHint: "Cliquez sur un dos de livre dans la bibliothèque",
    readerReady: "PRÊT À LIRE",
    readerPlaying: "EN LECTURE",
    readerPaused: "EN PAUSE",
    readerPlayBtn: "Lire",
    readerPauseBtn: "Pause",
    readerClickWordHint: "Cliquez sur n'importe quel mot pour déplacer la lecture audio",
    readerGenre: "Genre",
    readerLength: "Durée",
    readerPerformance: "Distribution",
    readerFullCast: "Distribution complète + SFX",
    readerOpenInStudio: "Ouvrir dans Studio",
    audioModeDemo: "Synthèse Démo (WAV)",
    audioModeWebSpeech: "TTS Navigateur",
    audioModeByok: "Endpoint BYOK",
    castSectionEyebrow: "Bruitages et distribution",
    castSectionTitle: "Chaque personnage possède son timbre et son ambiance",
    castSectionDesc:
      "Les dialogues sont attribués automatiquement aux voix de personnages tandis que Web Audio synthétise pluie, pas et vagues sans fichiers propriétaires.",
    sfxSectionTitle: "Palette SFX interactive",
    sfxTriggerHint: "Déclenchez un effet procédural",
    stickersTitle: "Voix des personnages — Touchez un sticker pour l'écouter",
    stickersDesc: "Chaque profil vocal définit hauteur, rythme et timbre.",
    catalogBannerEyebrow: "100% open source · domaine public",
    catalogBannerTitle: "Explorez les classiques prêts pour l'écoute synchronisée",
    catalogBannerLink: "Voir le catalogue →",
    catalogSearchPlaceholder: "Rechercher un titre ou auteur...",
    catalogAllGenres: "Tous les genres",
    catalogAllLanguages: "Toutes les langues",
    catalogOpenReader: "Lire et Écouter",
    catalogOpenStudio: "Ouvrir dans Studio",
    studioTitle: "Studio Ebookcraft",
    studioSubtitle:
      "Importez un fichier EPUB, Markdown ou TXT dans votre navigateur, segmentez les dialogues, attribuez des voix et exportez VTT, JSON et WAV.",
    studioStep1: "1. Manuscrit",
    studioStep2: "2. Voix et Segments",
    studioStep3: "3. Aperçu et Export",
    studioDropHint: "Déposez un fichier .epub, .md ou .txt ici (ou cliquez)",
    studioPastePlaceholder: "Ou collez un chapitre avec dialogues ici...",
    studioParseBtn: "Analyser et Segmenter",
    studioAssignVoice: "Voix attribuée",
    studioPreviewReader: "Tester dans le Lecteur",
    studioExportJson: "Exporter Projet (.json)",
    studioExportVtt: "Exporter WebVTT (.vtt)",
    studioExportSrt: "Exporter Sous-titres (.srt)",
    studioExportWav: "Exporter WAV (.wav)",
    footerTagline: "Livres audio interactifs open source sous licence MIT.",
    footerMitBadge: "Licence MIT",
    footerOpenSource: "Architecture ouverte clean-room",
  },
};
