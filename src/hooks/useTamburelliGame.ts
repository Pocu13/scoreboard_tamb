import { useCallback, useEffect, useRef, useState } from "react";

export type ServingPlayer = 1 | 2;

export interface GameState {
  name1: string;
  name2: string;
  score1: number;
  score2: number;
  serving: ServingPlayer;
  /** Se true, il "giocatore 1" originario è mostrato a destra (dopo cambio campo). */
  swapped: boolean;
  /** Ultimo multiplo di 10 che ha già causato il cambio campo. */
  lastSwapMultiple: number;
}

const STORAGE_KEY = "tamburelli-scoreboard-v1";

const DEFAULT_STATE: GameState = {
  name1: "Giocatore 1",
  name2: "Giocatore 2",
  score1: 0,
  score2: 0,
  serving: 1,
  swapped: false,
  lastSwapMultiple: 0,
};

const MAX_SCORE = 30;

function loadState(): GameState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useTamburelliGame() {
  const [state, setState] = useState<GameState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [swapAnimating, setSwapAnimating] = useState(false);
  const swapTimer = useRef<number | null>(null);

  // Idratazione da localStorage (evita mismatch SSR)
  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* no-op */
    }
  }, [state, hydrated]);

  // Cambio campo automatico ogni multiplo di 10 (una sola volta per multiplo)
  useEffect(() => {
    if (!hydrated) return;
    const total = state.score1 + state.score2;
    const currentMultiple = Math.floor(total / 10) * 10;
    if (currentMultiple > 0 && currentMultiple > state.lastSwapMultiple) {
      setSwapAnimating(true);
      setState((s) => ({ ...s, swapped: !s.swapped, lastSwapMultiple: currentMultiple }));
      if (swapTimer.current) window.clearTimeout(swapTimer.current);
      swapTimer.current = window.setTimeout(() => setSwapAnimating(false), 320);
    }
  }, [state.score1, state.score2, state.lastSwapMultiple, hydrated]);

  useEffect(() => {
    return () => {
      if (swapTimer.current) window.clearTimeout(swapTimer.current);
    };
  }, []);

  const increment = useCallback((player: ServingPlayer) => {
    setState((s) => {
      const key = player === 1 ? "score1" : "score2";
      const value = Math.min(MAX_SCORE, s[key] + 1);
      return { ...s, [key]: value };
    });
  }, []);

  const decrement = useCallback((player: ServingPlayer) => {
    setState((s) => {
      const key = player === 1 ? "score1" : "score2";
      const value = Math.max(0, s[key] - 1);
      const total =
        (key === "score1" ? value : s.score1) + (key === "score2" ? value : s.score2);
      // Se scendiamo sotto l'ultimo multiplo che aveva innescato il cambio,
      // riabilitiamo un futuro cambio quando lo si supererà di nuovo.
      const nextMultiple =
        total < s.lastSwapMultiple ? Math.floor(total / 10) * 10 : s.lastSwapMultiple;
      return { ...s, [key]: value, lastSwapMultiple: nextMultiple };
    });
  }, []);

  const setName = useCallback((player: ServingPlayer, name: string) => {
    const trimmed = name.trim() || (player === 1 ? "Giocatore 1" : "Giocatore 2");
    setState((s) => ({ ...s, [player === 1 ? "name1" : "name2"]: trimmed }));
  }, []);

  const setServing = useCallback((player: ServingPlayer) => {
    setState((s) => ({ ...s, serving: player }));
  }, []);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* no-op */
    }
    setState({ ...DEFAULT_STATE });
  }, []);

  return {
    state,
    hydrated,
    swapAnimating,
    increment,
    decrement,
    setName,
    setServing,
    reset,
  };
}
