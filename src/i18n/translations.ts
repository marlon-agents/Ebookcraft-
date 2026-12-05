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
  audioModeKokoro: string;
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
    ctaCraft: "Convert an ebook",
    ttsSettings: "TTS Engine",
    heroEyebrow: "MIT-licensed audiobook reader & EPUB studio",
    heroTitle: "Books read aloud, word by word",
    heroSubtitle:
      "Word-synced open-book playback, per-character voice routing, Web Audio sound effects, and browser-side EPUB conversion.",
    heroPickBookHint: "Click any spine on the bookshelf to open it",
    readerReady: "READY TO PLAY",
    readerPlaying: "PLAYING NOW",
    readerPaused: "PAUSED",
    readerPlayBtn: "Play",
    readerPauseBtn: "Pause",
    readerClickWordHint: "Click any word to jump audio directly to that offset",
    readerGenre: "Genre",
    readerLength: "Length",
    readerPerformance: "Audio",
    readerFullCast: "Multi-voice + SFX",
    readerOpenInStudio: "Open in Studio",
    audioModeKokoro: "Neural AI (Kokoro 82M - Free)",
    audioModeDemo: "Demo Synth (Offline WAV)",
    audioModeWebSpeech: "Browser TTS (Web Speech)",
    audioModeByok: "BYOK Endpoint",
    castSectionEyebrow: "Audio cues & cast",
    castSectionTitle: "Distinct voice profiles and synthesized sound cues",
    castSectionDesc:
      "Attributed dialogue lines route to separate character voices while Web Audio synthesizers generate rain, footsteps, and harbor waves locally without external audio files.",
    sfxSectionTitle: "Web Audio sound effects",
    sfxTriggerHint: "Trigger a synthesized cue",
    stickersTitle: "Character voice samples",
    stickersDesc: "Click any card to audition its pitch, speaking rate, and sample line.",
    catalogBannerEyebrow: "MIT licensed · public domain texts",
    catalogBannerTitle: "Public-domain editions ready to read and listen",
    catalogBannerLink: "Open full catalog →",
    catalogSearchPlaceholder: "Search title or author...",
    catalogAllGenres: "All genres",
    catalogAllLanguages: "All languages",
    catalogOpenReader: "Read & Listen",
    catalogOpenStudio: "Open in Studio",
    studioTitle: "Ebookcraft Studio",
    studioSubtitle:
      "Import an EPUB, Markdown, or plain-text file in your browser, split dialogue by speaker, assign voices, and export WebVTT, SRT, JSON, or WAV.",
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
    footerTagline: "Open-source audiobook reader and EPUB converter under the MIT License.",
    footerMitBadge: "MIT Licensed",
    footerOpenSource: "Technical architecture",
  },
  "pt-BR": {
    brand: "ebookcraft",
    navListen: "Ouvir",
    navStudio: "Estúdio",
    navArchitecture: "Arquitetura",
    ctaCraft: "Converter livro",
    ttsSettings: "Motor TTS",
    heroEyebrow: "Leitor de audiolivros e estúdio EPUB sob licença MIT",
    heroTitle: "Livros narrados, palavra por palavra",
    heroSubtitle:
      "Texto em livro aberto sincronizado por palavra, vozes por personagem, efeitos via Web Audio API e conversão local de EPUB no navegador.",
    heroPickBookHint: "Clique em qualquer lombada da estante para abrir a obra",
    readerReady: "PRONTO PARA TOCAR",
    readerPlaying: "REPRODUZINDO",
    readerPaused: "PAUSADO",
    readerPlayBtn: "Tocar",
    readerPauseBtn: "Pausar",
    readerClickWordHint: "Clique em qualquer palavra para pular o áudio exatamente para ela",
    readerGenre: "Gênero",
    readerLength: "Duração",
    readerPerformance: "Áudio",
    readerFullCast: "Múltiplas vozes + SFX",
    readerOpenInStudio: "Editar no Estúdio",
    audioModeKokoro: "Neural AI (Kokoro 82M - Free)",
    audioModeDemo: "Síntese Demo (WAV Offline)",
    audioModeWebSpeech: "TTS do Navegador (Web Speech)",
    audioModeByok: "Endpoint BYOK",
    castSectionEyebrow: "Efeitos sonoros & elenco",
    castSectionTitle: "Perfis de voz por personagem e efeitos sonoros",
    castSectionDesc:
      "Falas atribuídas são roteadas para perfis de voz distintos enquanto sintetizadores Web Audio geram chuva, passos e ondas localmente sem arquivos externos.",
    sfxSectionTitle: "Efeitos sonoros Web Audio",
    sfxTriggerHint: "Acione qualquer efeito sintetizado",
    stickersTitle: "Amostras de voz do elenco",
    stickersDesc: "Clique em um cartão para ouvir a altura, o ritmo e uma fala de exemplo.",
    catalogBannerEyebrow: "Licença MIT · textos em domínio público",
    catalogBannerTitle: "Obras clássicas prontas para leitura sincronizada",
    catalogBannerLink: "Ver catálogo completo →",
    catalogSearchPlaceholder: "Buscar por título ou autor...",
    catalogAllGenres: "Todos os gêneros",
    catalogAllLanguages: "Todos os idiomas",
    catalogOpenReader: "Ler e Ouvir",
    catalogOpenStudio: "Abrir no Estúdio",
    studioTitle: "Estúdio Ebookcraft",
    studioSubtitle:
      "Carregue arquivos EPUB, Markdown ou TXT no navegador, separe diálogos por falante, associe vozes e exporte WebVTT, SRT, JSON ou WAV.",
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
    footerTagline: "Leitor de audiolivros e conversor de EPUB sob licença MIT.",
    footerMitBadge: "Licença MIT",
    footerOpenSource: "Arquitetura técnica",
  },
  es: {
    brand: "ebookcraft",
    navListen: "Escuchar",
    navStudio: "Estudio",
    navArchitecture: "Arquitectura",
    ctaCraft: "Convertir libro",
    ttsSettings: "Motor TTS",
    heroEyebrow: "Lector de audiolibros y estudio EPUB bajo licencia MIT",
    heroTitle: "Libros narrados, palabra por palabra",
    heroSubtitle:
      "Reproductor en libro abierto sincronizado por palabra, voces por personaje, efectos con Web Audio y conversión local de EPUB en el navegador.",
    heroPickBookHint: "Haz clic en cualquier lomo del estante para abrirlo",
    readerReady: "LISTO PARA REPRODUCIR",
    readerPlaying: "REPRODUCIENDO",
    readerPaused: "PAUSADO",
    readerPlayBtn: "Reproducir",
    readerPauseBtn: "Pausar",
    readerClickWordHint: "Haz clic en cualquier palabra para saltar el audio a ese punto",
    readerGenre: "Género",
    readerLength: "Duración",
    readerPerformance: "Audio",
    readerFullCast: "Múltiples voces + SFX",
    readerOpenInStudio: "Abrir en Estudio",
    audioModeKokoro: "Neural AI (Kokoro 82M - Free)",
    audioModeDemo: "Síntesis Demo (WAV Offline)",
    audioModeWebSpeech: "TTS del Navegador",
    audioModeByok: "Endpoint BYOK",
    castSectionEyebrow: "Efectos sonoros y elenco",
    castSectionTitle: "Perfiles de voz por personaje y efectos sonoros",
    castSectionDesc:
      "Las líneas de diálogo se asignan a perfiles de voz distintos mientras Web Audio sintetiza lluvia, pasos y olas en tiempo real sin archivos externos.",
    sfxSectionTitle: "Efectos de Web Audio",
    sfxTriggerHint: "Prueba un efecto sintetizado",
    stickersTitle: "Muestras de voz del reparto",
    stickersDesc: "Haz clic en cualquier tarjeta para probar el tono, el ritmo y una línea de ejemplo.",
    catalogBannerEyebrow: "Licencia MIT · dominio público",
    catalogBannerTitle: "Obras clásicas listas para lectura sincronizada",
    catalogBannerLink: "Ver catálogo completo →",
    catalogSearchPlaceholder: "Buscar título o autor...",
    catalogAllGenres: "Todos los géneros",
    catalogAllLanguages: "Todos los idiomas",
    catalogOpenReader: "Leer y Escuchar",
    catalogOpenStudio: "Abrir en Estudio",
    studioTitle: "Estudio Ebookcraft",
    studioSubtitle:
      "Carga archivos EPUB, Markdown o TXT en tu navegador, separa diálogos por hablante, asigna voces y exporta WebVTT, SRT, JSON o WAV.",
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
    footerTagline: "Lector de audiolibros y conversor EPUB bajo licencia MIT.",
    footerMitBadge: "Licencia MIT",
    footerOpenSource: "Arquitectura técnica",
  },
  fr: {
    brand: "ebookcraft",
    navListen: "Écouter",
    navStudio: "Studio",
    navArchitecture: "Architecture",
    ctaCraft: "Convertir un livre",
    ttsSettings: "Moteur TTS",
    heroEyebrow: "Lecteur de livres audio et studio EPUB sous licence MIT",
    heroTitle: "Des livres lus mot à mot",
    heroSubtitle:
      "Lecture à livre ouvert synchronisée mot à mot, voix par personnage, bruitages Web Audio et conversion EPUB locale dans le navigateur.",
    heroPickBookHint: "Cliquez sur un dos de livre dans la bibliothèque",
    readerReady: "PRÊT À LIRE",
    readerPlaying: "EN LECTURE",
    readerPaused: "EN PAUSE",
    readerPlayBtn: "Lire",
    readerPauseBtn: "Pause",
    readerClickWordHint: "Cliquez sur n'importe quel mot pour déplacer la lecture audio",
    readerGenre: "Genre",
    readerLength: "Durée",
    readerPerformance: "Audio",
    readerFullCast: "Voix multiples + SFX",
    readerOpenInStudio: "Ouvrir dans Studio",
    audioModeKokoro: "Neural AI (Kokoro 82M - Gratuit)",
    audioModeDemo: "Synthèse Démo (WAV)",
    audioModeWebSpeech: "TTS Navigateur",
    audioModeByok: "Endpoint BYOK",
    castSectionEyebrow: "Bruitages et voix",
    castSectionTitle: "Profils vocaux par personnage et bruitages",
    castSectionDesc:
      "Les répliques sont routées vers des profils vocaux distincts tandis que Web Audio synthétise pluie, pas et vagues sans fichiers externes.",
    sfxSectionTitle: "Bruitages Web Audio",
    sfxTriggerHint: "Déclenchez un effet synthétisé",
    stickersTitle: "Extraits vocaux des personnages",
    stickersDesc: "Cliquez sur une carte pour écouter la hauteur, le débit et une réplique d'exemple.",
    catalogBannerEyebrow: "Licence MIT · domaine public",
    catalogBannerTitle: "Éditions classiques prêtes pour la lecture synchronisée",
    catalogBannerLink: "Voir le catalogue →",
    catalogSearchPlaceholder: "Rechercher un titre ou auteur...",
    catalogAllGenres: "Tous les genres",
    catalogAllLanguages: "Toutes les langues",
    catalogOpenReader: "Lire et Écouter",
    catalogOpenStudio: "Ouvrir dans Studio",
    studioTitle: "Studio Ebookcraft",
    studioSubtitle:
      "Chargez un fichier EPUB, Markdown ou TXT dans votre navigateur, segmentez les dialogues, attribuez des voix et exportez VTT, SRT, JSON ou WAV.",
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
    footerTagline: "Lecteur de livres audio et convertisseur EPUB sous licence MIT.",
    footerMitBadge: "Licence MIT",
    footerOpenSource: "Architecture technique",
  },
};
