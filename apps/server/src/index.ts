import { Server } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { ROOM_NAME } from "@pet-park/shared";
import { ParkRoom } from "./rooms/ParkRoom";

const port = Number(process.env.PORT ?? 2567);

const gameServer = new Server({
  transport: new WebSocketTransport(),
});

gameServer.define(ROOM_NAME, ParkRoom);

await gameServer.listen(port);
console.log(`[pet-park] game server listening on ws://localhost:${port}`);
