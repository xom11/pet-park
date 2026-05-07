import { useEffect } from "react";
import { Client, type Room } from "colyseus.js";
import { ROOM_NAME, type AnimationState } from "@pet-park/shared";
import {
  networkActions,
  useNetworkStore,
  type RemoteSnapshot,
} from "../state/networkStore";

const SERVER_URL =
  (import.meta.env.VITE_SERVER_URL as string | undefined) ??
  "ws://localhost:2567";

let activeRoom: Room | null = null;

export function getRoom(): Room | null {
  return activeRoom;
}

type ServerPlayer = {
  sessionId: string;
  petId: string;
  name: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  anim: string;
};

function snapshotFrom(p: ServerPlayer): RemoteSnapshot {
  return {
    sessionId: p.sessionId,
    petId: p.petId,
    name: p.name,
    x: p.x,
    y: p.y,
    z: p.z,
    rotY: p.rotY,
    anim: (p.anim as AnimationState) ?? "idle",
  };
}

export function Connection() {
  useEffect(() => {
    let cancelled = false;
    let joinedRoom: Room | null = null;
    const client = new Client(SERVER_URL);

    (async () => {
      try {
        const room = await client.joinOrCreate(ROOM_NAME);
        if (cancelled) {
          await room.leave().catch(() => {});
          return;
        }
        joinedRoom = room;
        activeRoom = room;
        networkActions.setSessionId(room.sessionId);

        room.onStateChange((rawState) => {
          const state = rawState as { players: Map<string, ServerPlayer> };
          const seen = new Set<string>();
          state.players.forEach((p, sid) => {
            seen.add(sid);
            const known = useNetworkStore
              .getState()
              .playerIds.includes(sid);
            const snap = snapshotFrom(p);
            if (known) {
              networkActions.updatePlayer(snap);
            } else {
              networkActions.addPlayer(snap);
            }
          });
          for (const id of useNetworkStore.getState().playerIds) {
            if (!seen.has(id)) networkActions.removePlayer(id);
          }
        });

        room.onLeave(() => {
          if (activeRoom === room) activeRoom = null;
          networkActions.reset();
        });

        room.onError((code, message) => {
          console.error("[network] room error", code, message);
        });
      } catch (err) {
        if (!cancelled) console.error("[network] join failed:", err);
      }
    })();

    return () => {
      cancelled = true;
      if (joinedRoom) {
        joinedRoom.leave().catch(() => {});
        if (activeRoom === joinedRoom) activeRoom = null;
      }
      networkActions.reset();
    };
  }, []);

  return null;
}
