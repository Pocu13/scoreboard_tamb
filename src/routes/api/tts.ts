import { createFileRoute } from "@tanstack/react-router";

const ALLOWED_VOICES = new Set([
  "alloy",
  "ash",
  "ballad",
  "coral",
  "echo",
  "fable",
  "onyx",
  "nova",
  "sage",
  "shimmer",
  "verse",
]);

export const Route = createFileRoute("/api/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) {
          return new Response("Missing LOVABLE_API_KEY", { status: 500 });
        }

        let text: string;
        let voice = "verse";
        let speed = 1;
        let instructions =
          "Parla in italiano con un tono caldo, naturale e amichevole, come un vero telecronista sportivo che annuncia il punteggio a bordocampo. Mantieni un ritmo rilassato, pause naturali fra le frasi, intonazione espressiva e leggermente sorridente. Evita qualsiasi cadenza robotica o monotona; pronuncia i numeri con chiarezza ma senza scandirli meccanicamente.";
        try {
          const body = (await request.json()) as {
            text?: string;
            voice?: string;
            speed?: number;
            instructions?: string;
          };
          text = (body.text ?? "").toString().trim();
          if (typeof body.voice === "string" && ALLOWED_VOICES.has(body.voice)) {
            voice = body.voice;
          }
          if (typeof body.speed === "number" && Number.isFinite(body.speed)) {
            speed = Math.min(1.5, Math.max(0.7, body.speed));
          }
          if (typeof body.instructions === "string" && body.instructions.trim()) {
            instructions = body.instructions.trim();
          }
        } catch {
          return new Response("Invalid JSON body", { status: 400 });
        }
        if (!text) return new Response("Missing text", { status: 400 });

        const upstream = await fetch(
          "https://ai.gateway.lovable.dev/v1/audio/speech",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "openai/gpt-4o-mini-tts",
              input: text,
              voice,
              speed,
              response_format: "mp3",
              instructions,
            }),
          },
        );

        if (!upstream.ok) {
          const errText = await upstream.text().catch(() => "");
          console.error("TTS gateway error", upstream.status, errText);
          return new Response(errText || "TTS failed", { status: upstream.status });
        }

        return new Response(upstream.body, {
          headers: {
            "Content-Type": "audio/mpeg",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});