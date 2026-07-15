import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  useVoiceSettings,
  VOICES,
  TONES,
  type VoiceId,
  type ToneId,
} from "@/hooks/useVoiceSettings";

export function VoiceSettingsButton() {
  const { settings, update, resetSettings } = useVoiceSettings();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-10 w-10 shrink-0 border-white/20 bg-white/5 hover:bg-white/10 text-white"
          aria-label="Impostazioni voce"
        >
          <Settings2 className="h-5 w-5" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        className="bg-neutral-950 border-white/10 text-white rounded-t-2xl"
      >
        <SheetHeader className="text-left">
          <SheetTitle className="text-white uppercase tracking-widest text-sm">
            Impostazioni voce
          </SheetTitle>
          <SheetDescription className="text-white/50">
            Personalizza voce, tono e velocità della lettura del punteggio.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 py-4">
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-widest text-white/60">
              Voce
            </Label>
            <Select
              value={settings.voice}
              onValueChange={(v) => update("voice", v as VoiceId)}
            >
              <SelectTrigger className="bg-white/5 border-white/10 text-white h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-neutral-950 border-white/10 text-white">
                {VOICES.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    <span className="font-medium">{v.label}</span>
                    <span className="ml-2 text-xs text-white/50">{v.hint}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-widest text-white/60">
              Tono
            </Label>
            <Select
              value={settings.tone}
              onValueChange={(v) => update("tone", v as ToneId)}
            >
              <SelectTrigger className="bg-white/5 border-white/10 text-white h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-neutral-950 border-white/10 text-white">
                {TONES.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs uppercase tracking-widest text-white/60">
                Velocità
              </Label>
              <span className="text-xs tabular-nums text-white/70">
                {settings.speed.toFixed(2)}×
              </span>
            </div>
            <Slider
              min={0.7}
              max={1.3}
              step={0.05}
              value={[settings.speed]}
              onValueChange={([v]) => update("speed", v)}
            />
          </div>

          <button
            type="button"
            onClick={resetSettings}
            className="text-xs text-white/50 hover:text-white/80 underline underline-offset-2"
          >
            Ripristina predefiniti
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
