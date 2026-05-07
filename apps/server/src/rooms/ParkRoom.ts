import { Room, type Client } from "colyseus";
import { Schema, MapSchema, type } from "@colyseus/schema";
import {
  MAX_PLAYERS_PER_ROOM,
  SPAWN_AREA,
  TICK_RATE,
} from "@pet-park/shared";

class Player extends Schema {
  @type("string") sessionId = "";
  @type("string") petId = "duck";
  @type("string") name = "anon";
  @type("number") x = 0;
  @type("number") y = 0;
  @type("number") z = 0;
  @type("number") rotY = 0;
  @type("string") anim = "idle";
}

class ParkState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
}

const PETS = ["duck", "cat", "dog", "fox", "frog"];

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export class ParkRoom extends Room<{ state: ParkState }> {
  maxClients = MAX_PLAYERS_PER_ROOM;

  onCreate() {
    this.setState(new ParkState());
    this.setPatchRate(1000 / TICK_RATE);
  }

  onJoin(client: Client) {
    const player = new Player();
    player.sessionId = client.sessionId;
    player.petId = PETS[Math.floor(Math.random() * PETS.length)] ?? "duck";
    player.x = randomBetween(SPAWN_AREA.minX, SPAWN_AREA.maxX);
    player.z = randomBetween(SPAWN_AREA.minZ, SPAWN_AREA.maxZ);
    this.state.players.set(client.sessionId, player);
    console.log(`[park] join ${client.sessionId} as ${player.petId}`);
  }

  onLeave(client: Client) {
    this.state.players.delete(client.sessionId);
    console.log(`[park] leave ${client.sessionId}`);
  }
}
