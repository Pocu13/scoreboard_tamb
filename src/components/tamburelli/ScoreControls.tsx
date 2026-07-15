import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onIncrement: () => void;
  onDecrement: () => void;
  playerName: string;
  canDecrement: boolean;
  canIncrement: boolean;
}

export function ScoreControls({
  onIncrement,
  onDecrement,
  playerName,
  canDecrement,
  canIncrement,
}: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      <Button
        type="button"
        onClick={onDecrement}
        disabled={!canDecrement}
        aria-label={`Rimuovi un punto a ${playerName}`}
        variant="outline"
        className="h-16 sm:h-20 text-2xl border-white/20 bg-white/5 hover:bg-white/10 text-white disabled:opacity-30"
      >
        <Minus className="h-8 w-8" aria-hidden />
      </Button>
      <Button
        type="button"
        onClick={onIncrement}
        disabled={!canIncrement}
        aria-label={`Aggiungi un punto a ${playerName}`}
        className="h-16 sm:h-20 text-2xl bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-30"
      >
        <Plus className="h-8 w-8" aria-hidden />
      </Button>
    </div>
  );
}
