import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { synthesizeKokoroSegmentWav } from "./audio/providers/kokoroBrowserProvider";
import {
  fetchElevenLabsWithTimestamps,
  fetchOpenAiCompatibleAudio,
  isWebSpeechAvailable,
  speakSegmentWithWebSpeech,
} from "./audio/providers/ttsProviders";
import { synthesizeAlignedDemoWav, triggerProceduralSfx } from "./audio/sfxMixer";
import {
  buildTimedSegments,
  findActiveWordIndex,
  getSeekMsForWord,
} from "./audio/syncEngine";
import type { BookRecord, ByokConfig, SfxKind, TtsMode } from "./audio/types";
import { BookshelfHero } from "./components/Bookshelf/BookshelfHero";
import { CastShowcase } from "./components/Cast/CastShowcase";
import { VoiceStickers } from "./components/Cast/VoiceStickers";
import { CatalogWall } from "./components/Catalog/CatalogWall";
import { ArchitecturePage } from "./components/Docs/ArchitecturePage";
import { Footer } from "./components/Layout/Footer";
import { Header, type AppRoute } from "./components/Layout/Header";
import { OpenBookSpread } from "./components/Reader/OpenBookSpread";
import { TtsSettingsModal } from "./components/Settings/TtsSettingsModal";
import { CraftStudioPage } from "./components/Studio/CraftStudioPage";
import { PUBLIC_DOMAIN_BOOKS } from "./data/publicDomainBooks";
import { useI18n } from "./i18n/I18nContext";

const VALID_ROUTES: AppRoute[] = ["home", "listen", "studio", "architecture"];

function readRouteFromHash(): AppRoute {
  if (typeof window === "undefined") return "home";
  const raw = window.location.hash.replace(/^#\/?/, "");
  return (VALID_ROUTES as string[]).includes(raw) ? (raw as AppRoute) : "home";
}

export const App: React.FC = () => {
  const { t } = useI18n();
  const [route, setRouteState] = useState<AppRoute>(readRouteFromHash);
  const setRoute = useCallback((next: AppRoute) => {
    setRouteState(next);
    if (typeof window !== "undefined") {
      window.location.hash = next === "home" ? "" : next;
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => setRouteState(readRouteFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  const [books, setBooks] = useState<BookRecord[]>(PUBLIC_DOMAIN_BOOKS);
  const [activeBookId, setActiveBookId] = useState<string>(PUBLIC_DOMAIN_BOOKS[0].id);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [studioSeedBook, setStudioSeedBook] = useState<BookRecord | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMs, setCurrentMs] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [ttsConfig, setTtsConfig] = useState<ByokConfig>({
    mode: isWebSpeechAvailable() ? "web-speech" : "demo-synth",
    apiKey: "",
    baseUrl: "https://api.openai.com",
    model: "gpt-4o-mini-tts",
    voiceId: "alloy",
  });
  const [isTtsModalOpen, setIsTtsModalOpen] = useState(false);
  const [engineNotice, setEngineNotice] = useState<string | null>(null);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const speechCleanupRef = useRef<(() => void) | null>(null);
  const triggeredSegmentsRef = useRef<Set<string>>(new Set());

  const activeBook = useMemo(
    () => books.find((b) => b.id === activeBookId) ?? books[0],
    [books, activeBookId],
  );
  const safeChapterIdx = Math.min(activeChapterIdx, Math.max(0, activeBook.chapters.length - 1));
  const activeChapter = activeBook.chapters[safeChapterIdx];

  const activeWordIndex = useMemo(() => {
    if (!isPlaying && currentMs === 0) return -1;
    return findActiveWordIndex(activeChapter.words, currentMs);
  }, [activeChapter.words, currentMs, isPlaying]);

  const stopAllAudio = useCallback(() => {
    if (speechCleanupRef.current) {
      speechCleanupRef.current();
      speechCleanupRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
  }, []);

  // Reset playback when changing books
  const handleSelectBook = useCallback(
    (bookId: string) => {
      stopAllAudio();
      triggeredSegmentsRef.current.clear();
      setIsPlaying(false);
      setCurrentMs(0);
      setActiveBookId(bookId);
      setActiveChapterIdx(0);
      setEngineNotice(null);
    },
    [stopAllAudio],
  );

  const handleSelectChapter = useCallback(
    (chapterIdx: number) => {
      stopAllAudio();
      triggeredSegmentsRef.current.clear();
      setCurrentMs(0);
      setActiveChapterIdx(Math.max(0, Math.min(chapterIdx, activeBook.chapters.length - 1)));
    },
    [stopAllAudio, activeBook.chapters.length],
  );

  const advanceChapterOrStop = useCallback(() => {
    triggeredSegmentsRef.current.clear();
    setCurrentMs(0);
    if (safeChapterIdx + 1 < activeBook.chapters.length) {
      setActiveChapterIdx(safeChapterIdx + 1);
    } else {
      setIsPlaying(false);
    }
  }, [safeChapterIdx, activeBook.chapters.length]);

  // Trigger segment SFX cues once per playback pass
  useEffect(() => {
    if (!isPlaying || activeWordIndex < 0) return;
    const word = activeChapter.words[activeWordIndex];
    if (!word) return;
    const seg = activeChapter.segments.find((s) => s.id === word.segmentId);
    if (!seg || triggeredSegmentsRef.current.has(seg.id)) return;
    triggeredSegmentsRef.current.add(seg.id);
    if (seg.sfxCues[0]) {
      triggerProceduralSfx(seg.sfxCues[0].type);
    }
  }, [isPlaying, activeWordIndex, activeChapter]);

  // Core playback engine (Web Speech + Demo Synth WAV + BYOK)
  useEffect(() => {
    stopAllAudio();
    if (!isPlaying) return;

    const totalMs = Math.max(1, activeChapter.totalDurationMs);

    if (ttsConfig.mode === "kokoro-neural") {
      const startWordIdx = Math.max(0, findActiveWordIndex(activeChapter.words, currentMs));
      const startWord = activeChapter.words[startWordIdx];
      let segIdx = startWord
        ? activeChapter.segments.findIndex((s) => s.id === startWord.segmentId)
        : 0;
      if (segIdx < 0) segIdx = 0;

      let active = true;
      let timer: number | null = null;
      let currentObjectUrl: string | null = null;
      const clearSegmentTimer = () => {
        if (timer !== null) {
          window.clearInterval(timer);
          timer = null;
        }
      };

      const playKokoroSegment = async (idx: number, wordOffset: number) => {
        clearSegmentTimer();
        if (currentObjectUrl && typeof URL.revokeObjectURL === "function") {
          URL.revokeObjectURL(currentObjectUrl);
          currentObjectUrl = null;
        }
        if (!active || idx >= activeChapter.segments.length) {
          if (active) advanceChapterOrStop();
          return;
        }
        const seg = activeChapter.segments[idx];
        const voiceProfile =
          activeBook.cast.find((v) => v.id === seg.voiceId) ?? activeBook.cast[0];
        const sliceText = seg.words.slice(wordOffset).map((w) => w.text).join(" ");
        const segStartMs = seg.words[wordOffset]?.startMs ?? seg.words[0]?.startMs ?? 0;
        const segEndMs = seg.words[seg.words.length - 1]?.endMs ?? segStartMs;

        try {
          const wavBlob = await synthesizeKokoroSegmentWav(sliceText, voiceProfile, (msg) => {
            if (active) setEngineNotice(msg);
          });
          if (!active) return;
          setEngineNotice(null);

          currentObjectUrl = URL.createObjectURL(wavBlob);
          const audio = new Audio(currentObjectUrl);
          audio.playbackRate = playbackRate;
          audioElRef.current = audio;

          audio.onloadedmetadata = () => {
            if (!active) return;
            const audioDurMs = Number.isFinite(audio.duration)
              ? Math.max(200, audio.duration * 1000)
              : Math.max(200, segEndMs - segStartMs);
            clearSegmentTimer();
            timer = window.setInterval(() => {
              if (!active) return;
              const ratio = Math.min(1, (audio.currentTime * 1000) / audioDurMs);
              setCurrentMs(segStartMs + ratio * (segEndMs - segStartMs));
            }, 50);
          };

          audio.onended = () => {
            clearSegmentTimer();
            void playKokoroSegment(idx + 1, 0);
          };
          audio.onerror = () => {
            clearSegmentTimer();
            void playKokoroSegment(idx + 1, 0);
          };

          await audio.play();
        } catch (err) {
          if (!active) return;
          setEngineNotice(
            err instanceof Error
              ? `Kokoro-82M unavailable (${err.message}); using Browser Web Speech.`
              : "Kokoro-82M unavailable; using Browser Web Speech.",
          );
          setTtsConfig((prev) => ({
            ...prev,
            mode: isWebSpeechAvailable() ? "web-speech" : "demo-synth",
          }));
        }
      };

      const firstSeg = activeChapter.segments[segIdx];
      const localOffset = startWord
        ? Math.max(
            0,
            firstSeg.words.findIndex((w) => w.globalIndex === startWord.globalIndex),
          )
        : 0;
      void playKokoroSegment(segIdx, localOffset);

      return () => {
        active = false;
        clearSegmentTimer();
        stopAllAudio();
        if (currentObjectUrl && typeof URL.revokeObjectURL === "function") {
          URL.revokeObjectURL(currentObjectUrl);
        }
      };
    }

    if (ttsConfig.mode === "web-speech" && isWebSpeechAvailable()) {
      const startWordIdx = Math.max(0, findActiveWordIndex(activeChapter.words, currentMs));
      const startWord = activeChapter.words[startWordIdx];
      let segIdx = startWord
        ? activeChapter.segments.findIndex((s) => s.id === startWord.segmentId)
        : 0;
      if (segIdx < 0) segIdx = 0;

      let active = true;
      let fallbackTimer: number | null = null;
      const clearFallback = () => {
        if (fallbackTimer !== null) {
          window.clearInterval(fallbackTimer);
          fallbackTimer = null;
        }
      };

      const playSegment = (idx: number, wordOffsetInSeg: number) => {
        clearFallback();
        if (!active || idx >= activeChapter.segments.length) {
          if (active) advanceChapterOrStop();
          return;
        }
        const seg = activeChapter.segments[idx];
        const voiceProfile =
          activeBook.cast.find((v) => v.id === seg.voiceId) ?? activeBook.cast[0];
        const segStartMs = seg.words[wordOffsetInSeg]?.startMs ?? seg.words[0]?.startMs ?? 0;
        const segEndMs = seg.words[seg.words.length - 1]?.endMs ?? segStartMs;
        const startedAt = performance.now();
        let sawBoundary = false;

        setCurrentMs(segStartMs);
        fallbackTimer = window.setInterval(() => {
          if (!active || sawBoundary) return;
          const next = segStartMs + (performance.now() - startedAt) * playbackRate * voiceProfile.rate;
          setCurrentMs(Math.min(next, segEndMs));
        }, 60);

        speechCleanupRef.current = speakSegmentWithWebSpeech({
          segment: seg,
          voiceProfile,
          startLocalWordIndex: wordOffsetInSeg,
          playbackRate,
          language: activeBook.language,
          onWordBoundary: (globalIdx) => {
            sawBoundary = true;
            clearFallback();
            const w = activeChapter.words[globalIdx];
            if (w) setCurrentMs(w.startMs);
          },
          onEnd: () => {
            clearFallback();
            playSegment(idx + 1, 0);
          },
          onError: () => {
            clearFallback();
            setEngineNotice(
              "Browser Web Speech voices unavailable here; switched to Demo Synth.",
            );
            setTtsConfig((prev) => ({ ...prev, mode: "demo-synth" }));
          },
        });
      };

      const firstSeg = activeChapter.segments[segIdx];
      const localOffset = startWord
        ? Math.max(
            0,
            firstSeg.words.findIndex((w) => w.globalIndex === startWord.globalIndex),
          )
        : 0;
      playSegment(segIdx, localOffset);

      return () => {
        active = false;
        clearFallback();
        stopAllAudio();
      };
    }

    if (
      (ttsConfig.mode === "byok-openai" || ttsConfig.mode === "byok-elevenlabs") &&
      ttsConfig.apiKey.trim()
    ) {
      let cancelled = false;
      const fullText = activeChapter.segments.map((s) => s.text).join(" ");
      const runByok = async () => {
        try {
          let blob: Blob;
          if (ttsConfig.mode === "byok-elevenlabs") {
            const res = await fetchElevenLabsWithTimestamps(
              fullText,
              ttsConfig,
              activeChapter.id,
            );
            blob = res.audioBlob;
          } else {
            blob = await fetchOpenAiCompatibleAudio(fullText, ttsConfig);
          }
          if (cancelled || typeof Audio === "undefined") return;
          const url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          audio.playbackRate = playbackRate;
          audio.currentTime = currentMs / 1000;
          audioElRef.current = audio;
          audio.onended = () => {
            URL.revokeObjectURL(url);
            advanceChapterOrStop();
          };
          await audio.play().catch(() => {});
        } catch (err) {
          if (!cancelled) {
            setEngineNotice(
              err instanceof Error ? err.message : "BYOK request failed; using Demo Synth.",
            );
            setTtsConfig((prev) => ({ ...prev, mode: "demo-synth" }));
          }
        }
      };
      void runByok();
      return () => {
        cancelled = true;
        stopAllAudio();
      };
    }

    // Default Demo Synth: plays aligned WAV (when Audio/Blob URL exists) + deterministic clock loop
    let objectUrl: string | null = null;
    if (typeof Audio !== "undefined" && typeof URL.createObjectURL === "function") {
      try {
        const profileMap = new Map(activeBook.cast.map((v) => [v.id, v]));
        const segMap = new Map(
          activeChapter.segments.map((s) => [
            s.id,
            profileMap.get(s.voiceId) ?? activeBook.cast[0],
          ]),
        );
        const wavBlob = synthesizeAlignedDemoWav(
          activeChapter.words,
          activeChapter.totalDurationMs,
          segMap,
        );
        objectUrl = URL.createObjectURL(wavBlob);
        const audio = new Audio(objectUrl);
        audio.playbackRate = playbackRate;
        audio.currentTime = currentMs / 1000;
        audioElRef.current = audio;
        void audio.play().catch(() => {});
      } catch {
        // Headless/jsdom environment without audio playback device
      }
    }

    const startTime = performance.now();
    const initialOffset = currentMs;
    const interval = window.setInterval(() => {
      const elapsed = (performance.now() - startTime) * playbackRate;
      const next = initialOffset + elapsed;
      if (next >= totalMs) {
        window.clearInterval(interval);
        advanceChapterOrStop();
      } else {
        setCurrentMs(next);
      }
    }, 50);

    return () => {
      window.clearInterval(interval);
      stopAllAudio();
      if (objectUrl && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isPlaying, activeChapter, activeBook, playbackRate, ttsConfig, stopAllAudio, advanceChapterOrStop]);

  const handleTogglePlay = () => {
    if (!isPlaying && currentMs >= activeChapter.totalDurationMs) {
      setCurrentMs(0);
      triggeredSegmentsRef.current.clear();
    }
    setIsPlaying((prev) => !prev);
  };

  const handleSeekMs = (ms: number) => {
    triggeredSegmentsRef.current.clear();
    setCurrentMs(ms);
    if (audioElRef.current) {
      audioElRef.current.currentTime = ms / 1000;
    }
  };

  const handleWordClick = (globalWordIndex: number) => {
    const targetMs = getSeekMsForWord(activeChapter.words, globalWordIndex);
    triggeredSegmentsRef.current.clear();
    setCurrentMs(targetMs);
    setIsPlaying(true);
  };

  const handlePreviewVoice = (voiceId: string, line: string, book: BookRecord = activeBook) => {
    const profile = book.cast.find((v) => v.id === voiceId) ?? book.cast[0];
    if (isWebSpeechAvailable()) {
      const timed = buildTimedSegments([
        { id: "audition", speaker: profile.name, voiceId: profile.id, text: line },
      ]);
      speakSegmentWithWebSpeech({
        segment: timed.segments[0],
        voiceProfile: profile,
        startLocalWordIndex: 0,
        playbackRate: 1,
        language: book.language,
        onWordBoundary: () => {},
        onEnd: () => {},
        onError: () => {},
      });
    } else {
      triggerProceduralSfx("chime");
    }
  };

  const handleSendFromStudio = (craftedBook: BookRecord) => {
    setBooks((prev) => [craftedBook, ...prev.filter((b) => b.id !== craftedBook.id)]);
    setActiveBookId(craftedBook.id);
    setActiveChapterIdx(0);
    setCurrentMs(0);
    setIsPlaying(false);
    setRoute("home");
  };

  const handleOpenInStudio = (book: BookRecord) => {
    setStudioSeedBook(book);
    setRoute("studio");
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Header
        currentRoute={route}
        onNavigate={setRoute}
        onOpenTtsModal={() => setIsTtsModalOpen(true)}
      />

      {engineNotice && (
        <div
          role="status"
          style={{
            background: "#FFF6D6",
            borderBottom: "1px solid #E5C975",
            padding: "8px 16px",
            textAlign: "center",
            fontSize: "0.86rem",
          }}
        >
          <span>{engineNotice}</span>{" "}
          <button
            type="button"
            onClick={() => setEngineNotice(null)}
            style={{
              background: "none",
              border: "none",
              fontWeight: 700,
              textDecoration: "underline",
              marginLeft: "8px",
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      <main style={{ flex: 1 }}>
        {route === "home" && (
          <>
            <BookshelfHero
              books={books}
              activeBookId={activeBook.id}
              onSelectBook={handleSelectBook}
            >
              <OpenBookSpread
                book={activeBook}
                chapter={activeChapter}
                chapterIndex={safeChapterIdx}
                onSelectChapter={handleSelectChapter}
                isPlaying={isPlaying}
                currentMs={currentMs}
                activeWordIndex={activeWordIndex}
                playbackRate={playbackRate}
                ttsMode={ttsConfig.mode}
                onTogglePlay={handleTogglePlay}
                onSeekMs={handleSeekMs}
                onWordClick={handleWordClick}
                onPlaybackRateChange={setPlaybackRate}
                onTtsModeChange={(mode: TtsMode) => {
                  setTtsConfig((prev) => ({ ...prev, mode }));
                  if (
                    (mode === "byok-openai" || mode === "byok-elevenlabs") &&
                    !ttsConfig.apiKey
                  ) {
                    setIsTtsModalOpen(true);
                  }
                }}
                onTriggerSfx={(kind: SfxKind) => triggerProceduralSfx(kind)}
                onRemixInStudio={() => handleOpenInStudio(activeBook)}
              />
            </BookshelfHero>

            <CastShowcase
              book={activeBook}
              onTriggerSfx={(kind) => triggerProceduralSfx(kind)}
              onPreviewVoice={(voiceId, line) => handlePreviewVoice(voiceId, line, activeBook)}
            />

            <VoiceStickers
              books={books}
              onTriggerSfx={(kind) => triggerProceduralSfx(kind)}
              onPreviewVoice={(voiceId, line, book) =>
                handlePreviewVoice(voiceId, line, book)
              }
            />

            <section className="container" style={{ marginTop: "68px", textAlign: "center" }}>
              <div
                className="paper-surface"
                style={{
                  borderRadius: "20px",
                  border: "1px solid var(--border-paper)",
                  padding: "36px 24px",
                  boxShadow: "var(--shadow-card)",
                }}
              >
                <p
                  style={{
                    margin: "0 0 8px",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.8rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    color: "var(--accent-amber)",
                    fontWeight: 600,
                  }}
                >
                  {t.catalogBannerEyebrow}
                </p>
                <h2
                  style={{
                    margin: "0 0 18px",
                    fontFamily: "var(--font-display)",
                    fontSize: "2rem",
                    fontWeight: 500,
                  }}
                >
                  {t.catalogBannerTitle}
                </h2>
                <button
                  type="button"
                  className="pill-btn pill-btn--primary"
                  onClick={() => setRoute("listen")}
                >
                  <span>{t.catalogBannerLink}</span>
                </button>
              </div>
            </section>
          </>
        )}

        {route === "listen" && (
          <CatalogWall
            books={books}
            onOpenInReader={(id) => {
              handleSelectBook(id);
              setRoute("home");
            }}
            onOpenInStudio={handleOpenInStudio}
          />
        )}

        {route === "studio" && (
          <CraftStudioPage
            initialBook={studioSeedBook}
            onSendToReader={handleSendFromStudio}
            onTriggerSfx={(kind) => triggerProceduralSfx(kind)}
          />
        )}

        {route === "architecture" && <ArchitecturePage />}
      </main>

      <Footer onNavigate={setRoute} />

      <TtsSettingsModal
        isOpen={isTtsModalOpen}
        config={ttsConfig}
        onChange={setTtsConfig}
        onClose={() => setIsTtsModalOpen(false)}
      />
    </div>
  );
};
