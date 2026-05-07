import { Room, type Client } from "@colyseus/core";
import { Schema, MapSchema, type } from "@colyseus/schema";
import {
  INPUT_MESSAGE,
  MAX_PLAYERS_PER_ROOM,
  PHYSICS,
  SPAWN_AREA,
  TICK_INTERVAL_MS,
  type AnimationState,
  type PlayerInput,
} from "@pet-park/shared";

class Player extends Schema {
  @type("string") sessionId = "";
  @type("string") petId = "fox";
  @type("string") name = "anon";
  @type("number") x = 0;
  @type("number") y = 0;
  @type("number") z = 0;
  @type("number") rotY = 0;
  @type("string") anim: AnimationState = "idle";
}

class ParkState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
}

const PETS = ["duck", "cat", "dog", "fox", "frog"] as const;
const NAME_PREFIXES = [
  "Brave",
  "Quick",
  "Sneaky",
  "Sleepy",
  "Fluffy",
  "Tiny",
  "Mighty",
  "Curious",
  "Gentle",
  "Wild",
];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T;
}

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function clampInput(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  if (n < -1) return -1;
  if (n > 1) return 1;
  return n;
}

type PlayerPhysics = {
  vy: number;
  grounded: boolean;
  input: PlayerInput;
};

export class ParkRoom extends Room<ParkState> {
  maxClients = MAX_PLAYERS_PER_ROOM;

  private physics = new Map<string, PlayerPhysics>();

  override onCreate() {
    this.setState(new ParkState());
    this.setPatchRate(TICK_INTERVAL_MS);
    this.setSimulationInterval(
      (deltaTime) => this.tick(deltaTime),
      TICK_INTERVAL_MS,
    );

    this.onMessage<PlayerInput>(INPUT_MESSAGE, (client, input) => {
      const ph = this.physics.get(client.sessionId);
      if (!ph) return;
      ph.input.moveX = clampInput(input?.moveX);
      ph.input.moveZ = clampInput(input?.moveZ);
      ph.input.jump = !!input?.jump;
    });
  }

  override onJoin(client: Client) {
    const player = new Player();
    player.sessionId = client.sessionId;
    player.petId = pick(PETS);
    player.name = `${pick(NAME_PREFIXES)} ${player.petId}`;
    player.x = randomBetween(SPAWN_AREA.minX, SPAWN_AREA.maxX);
    player.y = PHYSICS.groundY;
    player.z = randomBetween(SPAWN_AREA.minZ, SPAWN_AREA.maxZ);
    this.state.players.set(client.sessionId, player);
    this.physics.set(client.sessionId, {
      vy: 0,
      grounded: true,
      input: { moveX: 0, moveZ: 0, jump: false },
    });
    console.log(`[park] join ${client.sessionId} as ${player.name}`);
  }

  override onLeave(client: Client) {
    this.state.players.delete(client.sessionId);
    this.physics.delete(client.sessionId);
    console.log(`[park] leave ${client.sessionId}`);
  }

  private tick(deltaMs: number) {
    const dt = deltaMs / 1000;

    this.state.players.forEach((player, sessionId) => {
      const ph = this.physics.get(sessionId);
      if (!ph) return;
      const { input } = ph;

      const dirLen = Math.hypot(input.moveX, input.moveZ);
      const isMoving = dirLen > 0;
      const nx = isMoving ? input.moveX / dirLen : 0;
      const nz = isMoving ? input.moveZ / dirLen : 0;

      player.x += nx * PHYSICS.walkSpeed * dt;
      player.z += nz * PHYSICS.walkSpeed * dt;

      if (input.jump && ph.grounded) {
        ph.vy = PHYSICS.jumpVelocity;
        ph.grounded = false;
      }
      ph.vy += PHYSICS.gravity * dt;
      player.y += ph.vy * dt;
      if (player.y <= PHYSICS.groundY) {
        player.y = PHYSICS.groundY;
        ph.vy = 0;
        ph.grounded = true;
      }

      if (isMoving) {
        player.rotY = Math.atan2(nx, nz);
      }

      player.anim = !ph.grounded ? "jump" : isMoving ? "walk" : "idle";
    });
  }
}
