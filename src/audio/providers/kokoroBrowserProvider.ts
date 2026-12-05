import type { VoiceProfile } from "../types";

type KokoroInstance = import("kokoro-js").KokoroTTS;
type KokoroVoiceId = keyof KokoroInstance["voices"];

let cachedModelPromise: Promise<KokoroInstance> | null = null;
let cachedModel: KokoroInstance | null = null;

export function pickKokoroVoiceForProfile(profile: VoiceProfile): KokoroVoiceId {
  switch (profile.timbre) {
    case "deep-bass":
      return "bm_george";
    case "warm-baritone":
      return profile.role === "narrator" ? "bm_daniel" : "am_michael";
    case "bright-tenor":
      return "bm_fable";
    case "crisp-alto":
      return "bf_emma";
    default:
      return "af_heart";
  }
}

async function detectPreferredDevice(): Promise<"webgpu" | "wasm"> {
  if (typeof navigator !== "undefined" && "gpu" in navigator) {
    try {
      const adapter = await (
        navigator as unknown as { gpu?: { requestAdapter?: () => Promise<unknown> } }
      ).gpu?.requestAdapter?.();
      if (adapter) return "webgpu";
    } catch {
      // Fall back to WASM
    }
  }
  return "wasm";
}

export async function getKokoroTts(
  onProgress?: (statusText: string) => void,
): Promise<KokoroInstance> {
  if (cachedModel) return cachedModel;
  if (cachedModelPromise) return cachedModelPromise;

  cachedModelPromise = (async () => {
    onProgress?.("Loading Kokoro-82M neural voice engine...");
    const { KokoroTTS } = await import("kokoro-js");
    const device = await detectPreferredDevice();
    const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
      dtype: "q8",
      device,
      progress_callback: (info: { status?: string; progress?: number; file?: string }) => {
        if (info.status === "progress" && typeof info.progress === "number") {
          onProgress?.(`Downloading Kokoro-82M voice model (${Math.round(info.progress)}%)...`);
        } else if (info.status === "ready") {
          onProgress?.("Kokoro-82M neural voice ready.");
        }
      },
    });
    cachedModel = tts;
    return tts;
  })();

  try {
    return await cachedModelPromise;
  } catch (err) {
    cachedModelPromise = null;
    throw err;
  }
}

export async function synthesizeKokoroSegmentWav(
  text: string,
  profile: VoiceProfile,
  onProgress?: (statusText: string) => void,
): Promise<Blob> {
  const tts = await getKokoroTts(onProgress);
  const voice = pickKokoroVoiceForProfile(profile);
  const audio = await tts.generate(text, {
    voice,
    speed: Math.max(0.6, Math.min(1.5, profile.rate)),
  });
  return audio.toBlob();
}
