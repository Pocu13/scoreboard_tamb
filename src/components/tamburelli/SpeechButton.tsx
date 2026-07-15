import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { italianNumber } from "@/lib/italianNumbers";
import {
  useVoiceSettings,
  TONES,
  type VoiceSettings,
} from "@/hooks/useVoiceSettings";

interface Props {
  servingName?: string;
  respondingName?: string;
  servingScore: number;
  respondingScore: number;
}

function buildPhrase(servingScore: number, respondingScore: number) {
  // Formato: "Batte {A}. Risponde {B}." con numeri in italiano per pronuncia naturale.
  return `Batte ${italianNumber(servingScore)}. Risponde ${italianNumber(respondingScore)}.`;
}

function fallbackSpeak(text: string, onEnd: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "it-IT";
  utter.rate = 0.95;
  utter.onend = onEnd;
  utter.onerror = onEnd;
  synth.speak(utter);
}

export function SpeechButton({ servingScore, respondingScore }: Props) {
  const [speaking, setSpeaking] = useState(false);
  const { settings } = useVoiceSettings();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Cache: chiave = voice|speed|tone|text -> object URL riproducibile.
  const cacheRef = useRef<Map<string, string>>(new Map());
  const inflightRef = useRef<Map<string, Promise<string>>>(new Map());

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const fetchAudio = useCallback(
    async (text: string, s: VoiceSettings): Promise<string> => {
      const key = `${s.voice}|${s.speed.toFixed(2)}|${s.tone}|${text}`;
      const cached = cacheRef.current.get(key);
      if (cached) return cached;
      const pending = inflightRef.current.get(key);
      if (pending) return pending;

      const tone = TONES.find((t) => t.id === s.tone) ?? TONES[0];
      const promise = (async () => {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            voice: s.voice,
            speed: s.speed,
            instructions: tone.text,
          }),
        });
        if (!res.ok) throw new Error(`TTS ${res.status}`);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        cacheRef.current.set(key, url);
        return url;
      })();
      inflightRef.current.set(key, promise);
      try {
        return await promise;
      } finally {
        inflightRef.current.delete(key);
      }
    },
    [],
  );

  const phrase = useMemo(
    () => buildPhrase(servingScore, respondingScore),
    [servingScore, respondingScore],
  );

  // Prefetch: quando cambia il punteggio o le impostazioni, scarica in background
  // la frase corrente così il prossimo tap parte istantaneo. Ferma anche la
  // lettura in corso perché si riferisce a un punteggio ormai obsoleto.
  useEffect(() => {
    stop();
    const controller = { cancelled: false };
    void fetchAudio(phrase, settings).catch(() => {
      // errori di prefetch silenziosi: verranno rimostrati al tap
    });
    return () => {
      controller.cancelled = true;
    };
  }, [phrase, settings, fetchAudio, stop]);

  // Cleanup delle Object URL alla dismount.
  useEffect(() => {
    const cache = cacheRef.current;
    return () => {
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  const speak = useCallback(async () => {
    if (speaking) {
      stop();
      return;
    }
    stop();
    setSpeaking(true);
    try {
      const url = await fetchAudio(phrase, settings);
      const audio = new Audio(url);
      audio.playbackRate = 1;
      audioRef.current = audio;
      audio.onended = () => {
        if (audioRef.current === audio) audioRef.current = null;
        setSpeaking(false);
      };
      audio.onerror = () => {
        if (audioRef.current === audio) audioRef.current = null;
        setSpeaking(false);
      };
      await audio.play();
    } catch (err) {
      console.error("TTS fallita, uso speechSynthesis", err);
      fallbackSpeak(phrase, () => setSpeaking(false));
    }
  }, [speaking, stop, fetchAudio, phrase, settings]);

  return (
    <Button
        type="button"
        onClick={speak}
        variant="outline"
        className="w-full h-12 gap-2 border-white/20 bg-white/5 hover:bg-white/10 text-white uppercase tracking-widest text-xs sm:text-sm"
        aria-label={
          speaking
            ? "Ferma la lettura del punteggio"
            : "Leggi il punteggio ad alta voce"
        }
      >
        {speaking ? (
          <Square className="h-5 w-5" aria-hidden />
        ) : (
          <Volume2 className="h-5 w-5" aria-hidden />
        )}
        {speaking ? "Stop" : "Leggi punteggio"}
    </Button>
  );
}
