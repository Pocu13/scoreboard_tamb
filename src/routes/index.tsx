import { createFileRoute } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import { useTamburelliGame } from "@/hooks/useTamburelliGame";
import { PlayerCard } from "@/components/tamburelli/PlayerCard";
import { SpeechButton } from "@/components/tamburelli/SpeechButton";
import { ResetDialog } from "@/components/tamburelli/ResetDialog";
import { VoiceSettingsButton } from "@/components/tamburelli/VoiceSettingsButton";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const {
    state,
    swapAnimating,
    increment,
    decrement,
    setName,
    setServing,
    reset,
  } = useTamburelliGame();

  // "left" e "right" mostrano il giocatore 1/2 secondo lo stato `swapped`.
  // NB: il servizio NON viene invertito dal cambio campo.
  const leftPlayer = state.swapped ? 2 : 1;
  const rightPlayer = state.swapped ? 1 : 2;

  const leftName = leftPlayer === 1 ? state.name1 : state.name2;
  const rightName = rightPlayer === 1 ? state.name1 : state.name2;
  const leftScore = leftPlayer === 1 ? state.score1 : state.score2;
  const rightScore = rightPlayer === 1 ? state.score1 : state.score2;

  const servingName = state.serving === 1 ? state.name1 : state.name2;
  const respondingName = state.serving === 1 ? state.name2 : state.name1;
  const servingScore = state.serving === 1 ? state.score1 : state.score2;
  const respondingScore = state.serving === 1 ? state.score2 : state.score1;

  return (
    <main
      className="min-h-dvh bg-black text-white flex flex-col"
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <style>{`.font-display{font-family:Oswald,Inter,system-ui,sans-serif;letter-spacing:0.02em}`}</style>

      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <Trophy className="h-5 w-5 text-primary shrink-0" aria-hidden />
          <div className="min-w-0">
            <h1 className="font-display uppercase tracking-widest text-sm sm:text-base truncate">
              Scoreboard Tamburelli
            </h1>
            <div
              className="text-[10px] sm:text-xs text-white/40 tabular-nums uppercase tracking-widest"
              aria-label={`Totale punti giocati: ${state.score1 + state.score2}`}
            >
              Tot&nbsp;{state.score1 + state.score2}
            </div>
          </div>
        </div>
        <VoiceSettingsButton />
      </header>

      <section
        className={cn(
          "grid grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 flex-1 transition-transform duration-300 ease-out",
          swapAnimating && "scale-[0.98]",
        )}
      >
        <PlayerCard
          name={leftName}
          score={leftScore}
          isServing={state.serving === leftPlayer}
          accent="left"
          onNameChange={(n) => setName(leftPlayer, n)}
          onIncrement={() => increment(leftPlayer)}
          onDecrement={() => decrement(leftPlayer)}
          onToggleServing={() => setServing(leftPlayer)}
        />
        <PlayerCard
          name={rightName}
          score={rightScore}
          isServing={state.serving === rightPlayer}
          accent="right"
          onNameChange={(n) => setName(rightPlayer, n)}
          onIncrement={() => increment(rightPlayer)}
          onDecrement={() => decrement(rightPlayer)}
          onToggleServing={() => setServing(rightPlayer)}
        />
      </section>

      <footer className="grid grid-cols-2 gap-3 p-3 sm:p-4 border-t border-white/10">
        <SpeechButton
          servingName={servingName}
          respondingName={respondingName}
          servingScore={servingScore}
          respondingScore={respondingScore}
        />
        <ResetDialog onReset={reset} />
      </footer>
    </main>
  );
}
