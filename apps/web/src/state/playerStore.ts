import { create } from "zustand";

type LocalPlayerState = {
  x: number;
  y: number;
  z: number;
  rotY: number;
};

export const usePlayerStore = create<LocalPlayerState>(() => ({
  x: 0,
  y: 0,
  z: 0,
  rotY: 0,
}));
