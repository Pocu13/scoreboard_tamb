import { useEffect, useState } from "react";

export type VoiceId =
  | "verse"
  | "sage"
  | "coral"
  | "ballad"
  | "alloy"
  | "nova"
  | "shimmer";

export const VOICES: { id: VoiceId; label: string; hint: string }[] = [
  { id: "verse", label: "Verse", hint: "Espressiva, calda" },
  { id: "sage", label: "Sage", hint: "Rilassata, morbida" },
  { id: "coral", label: "Coral", hint: "Amichevole, brillante" },
  { id: "ballad", label: "Ballad", hint: "Narrativa, pacata" },
  { id: "alloy", label: "Alloy", hint: "Neutra, chiara" },
  { id: "nova", label: "Nova", hint: "Energica" },
  { id: "shimmer", label: "Shimmer", hint: "Delicata" },
];

export const TONES = [
  {
    id: "sportivo",
    label: "Sportivo",
    text: "Parla in italiano come un telecronista sportivo a bordocampo: tono caldo, coinvolto, leggermente sorridente. Pause naturali fra le frasi, intonazione espressiva, pronuncia dei numeri chiara ma non scandita. Evita cadenze robotiche o metalliche, respira come una persona vera.",
  },
  {
    id: "calmo",
    label: "Calmo",
    text: "Parla in italiano con voce calma, morbida e naturale, come una persona che annuncia il punteggio con tranquillità. Ritmo lento, pause fluide, intonazione discorsiva. Nessuna cadenza robotica.",
  },
  {
    id: "energico",
    label: "Energico",
    text: "Parla in italiano con energia contenuta e naturale, come un commentatore appassionato ma controllato. Enfatizza leggermente i numeri, mantieni ritmo vivo, pause espressive, nessuna cadenza artificiale.",
  },
] as const;

export type ToneId = (typeof TONES)[number]["id"];

export interface VoiceSettings {
  voice: VoiceId;
  speed: number;
  tone: ToneId;
}

const SETTINGS_KEY = "tamburelli-tts-settings-v1";
export const DEFAULT_SETTINGS: VoiceSettings = {
  voice: "verse",
  speed: 0.95,
  tone: "sportivo",
};

function loadSettings(): VoiceSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<VoiceSettings>;
    return {
      voice:
        parsed.voice && VOICES.some((v) => v.id === parsed.voice)
          ? (parsed.voice as VoiceId)
          : DEFAULT_SETTINGS.voice,
      speed:
        typeof parsed.speed === "number" &&
        parsed.speed >= 0.7 &&
        parsed.speed <= 1.3
          ? parsed.speed
          : DEFAULT_SETTINGS.speed,
      tone:
        parsed.tone && TONES.some((t) => t.id === parsed.tone)
          ? (parsed.tone as ToneId)
          : DEFAULT_SETTINGS.tone,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/**
 * Singleton subscriber pattern in-memory: consenti a componenti diversi
 * (SpeechButton, VoiceSettingsButton) di condividere lo stesso stato senza
 * dover introdurre un Context. Al primo mount idrata da localStorage.
 */
let currentSettings: VoiceSettings | null = null;
const listeners = new Set<(s: VoiceSettings) => void>();

function getSettings(): VoiceSettings {
  if (currentSettings) return currentSettings;
  currentSettings = loadSettings();
  return currentSettings;
}

function setSettings(update: (s: VoiceSettings) => VoiceSettings) {
  const next = update(getSettings());
  currentSettings = next;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    /* no-op */
  }
  listeners.forEach((fn) => fn(next));
}

export function useVoiceSettings() {
  const [settings, setLocal] = useState<VoiceSettings>(() => getSettings());

  useEffect(() => {
    // Riallinea in caso lo stato sia stato letto prima dell'hydration.
    setLocal(getSettings());
    const fn = (s: VoiceSettings) => setLocal(s);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  const update = <K extends keyof VoiceSettings>(k: K, v: VoiceSettings[K]) =>
    setSettings((s) => ({ ...s, [k]: v }));

  const resetSettings = () => setSettings(() => ({ ...DEFAULT_SETTINGS }));

  return { settings, update, resetSettings };
}