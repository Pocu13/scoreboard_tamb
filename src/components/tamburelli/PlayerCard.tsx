import { cn } from "@/lib/utils";
import { EditablePlayerName } from "./EditablePlayerName";
import { ScoreControls } from "./ScoreControls";
import { ServiceIndicator } from "./ServiceIndicator";

interface Props {
  name: string;
  score: number;
  isServing: boolean;
  accent: "left" | "right";
  onNameChange: (name: string) => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onToggleServing: () => void;
}

const MAX_SCORE = 30;

export function PlayerCard({
  name,
  score,
  isServing,
  accent,
  onNameChange,
  onIncrement,
  onDecrement,
  onToggleServing,
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between h-full rounded-2xl p-4 sm:p-6 bg-gradient-to-b transition-all duration-300",
        accent === "left"
          ? "from-white/[0.06] to-transparent"
          : "from-white/[0.06] to-transparent",
        isServing && "ring-2 ring-primary/60 shadow-[0_0_40px_hsl(var(--ring)/0.25)]",
      )}
    >
      <EditablePlayerName
        name={name}
        onChange={onNameChange}
        ariaLabel="Nome giocatore"
        className="text-lg sm:text-2xl font-semibold text-white/90 max-w-full"
      />

      <div
        key={score}
        aria-live="polite"
        aria-atomic="true"
        className="my-4 sm:my-6 font-display font-bold tabular-nums text-white leading-none text-[6.5rem] sm:text-[9rem] md:text-[11rem] animate-in fade-in zoom-in-95 duration-200"
      >
        {score}
      </div>

      <div className="w-full flex flex-col items-center gap-4">
        <ServiceIndicator
          isServing={isServing}
          onToggle={onToggleServing}
          playerName={name}
        />
        <ScoreControls
          onIncrement={onIncrement}
          onDecrement={onDecrement}
          playerName={name}
          canDecrement={score > 0}
          canIncrement={score < MAX_SCORE}
        />
      </div>
    </div>
  );
}
