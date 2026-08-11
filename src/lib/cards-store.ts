import { useSyncExternalStore } from "react";
import type { RfidCard } from "./mock-data";
import { rfidCards as initialCards } from "./mock-data";

let cardsState: RfidCard[] = [...initialCards];
const listeners = new Set<() => void>();

export function getCardsSnapshot() {
  return cardsState;
}

export function subscribeCards(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setCards(
  nextCards: RfidCard[] | ((prevCards: RfidCard[]) => RfidCard[]),
) {
  cardsState =
    typeof nextCards === "function" ? nextCards(cardsState) : nextCards;
  listeners.forEach((listener) => listener());
}

export function useCardsStore() {
  return useSyncExternalStore(
    subscribeCards,
    getCardsSnapshot,
    getCardsSnapshot,
  );
}
