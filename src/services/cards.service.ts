import { useMemo } from "react";
import { useCardsStore } from "@/lib/cards-store";

export function useCardsService() {
  const cards = useCardsStore();

  return useMemo(
    () => ({
      cards,
      disabledCards: cards.filter(
        (card) => card.status === "inactive" || card.status === "blocked",
      ).length,
    }),
    [cards],
  );
}
