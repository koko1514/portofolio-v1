import { useSyncExternalStore } from "react";

// Whether the visitor left the story at the shelf, so the project pages lead back to it.
let shelf = false;
const listeners = new Set<() => void>();

export function setFromShelf(value: boolean) {
  if (value === shelf) return;
  shelf = value;
  listeners.forEach((l) => l());
}

export const useFromShelf = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => shelf,
    () => false,
  );
