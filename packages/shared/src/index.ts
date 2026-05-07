export const TICK_RATE = 20;
export const MAX_PLAYERS_PER_ROOM = 20;
export const ROOM_NAME = "park";

export const SPAWN_AREA = {
  minX: -8,
  maxX: 8,
  minZ: -8,
  maxZ: 8,
} as const;

export type AnimationState = "idle" | "walk" | "jump";

export type PlayerInput = {
  moveX: number;
  moveZ: number;
  jump: boolean;
  rotY: number;
};

export type PlayerSnapshot = {
  sessionId: string;
  petId: string;
  name: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  anim: AnimationState;
};
