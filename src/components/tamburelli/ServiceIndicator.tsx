import { Hand } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  isServing: boolean;
  onToggle: () => void;
  playerName: string;
}

export function ServiceIndicator({ isServing, onToggle, playerName }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isServing}
      aria-label={
        isServing ? `${playerName} sta battendo` : `Imposta ${playerName} come battitore`
      }
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold uppercase tracking-widest transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        isServing
          ? "bg-primary text-primary-foreground shadow-[0_0_20px_hsl(var(--ring)/0.4)] scale-100"
          : "bg-white/5 text-white/50 hover:bg-white/10 hover:text-white/80 scale-95",
      )}
    >
      <Hand className={cn("h-4 w-4", isServing && "animate-pulse")} aria-hidden />
      {isServing ? "Batte" : "Batti?"}
    </button>
  );
}
