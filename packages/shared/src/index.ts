export const TICK_RATE = 20;
export const TICK_INTERVAL_MS = 1000 / TICK_RATE;
export const MAX_PLAYERS_PER_ROOM = 20;
export const ROOM_NAME = "park";

export const SPAWN_AREA = {
  minX: -8,
  maxX: 8,
  minZ: -8,
  maxZ: 8,
} as const;

// Physics constants — the same numbers must drive client prediction and
// server simulation, otherwise the local pet drifts away from where everyone
// else sees it.
export const PHYSICS = {
  walkSpeed: 4,
  jumpVelocity: 6,
  gravity: -18,
  groundY: 0,
} as const;

export const INPUT_MESSAGE = "input";

export type AnimationState = "idle" | "walk" | "jump";

export type PlayerInput = {
  moveX: number;
  moveZ: number;
  jump: boolean;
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
