import { useShallow } from "zustand/react/shallow";
import { useNetworkStore } from "../state/networkStore";
import { RemotePlayer } from "./RemotePlayer";

export function RemotePlayers() {
  const sessionId = useNetworkStore((s) => s.sessionId);
  const playerIds = useNetworkStore(useShallow((s) => s.playerIds));
  const others = playerIds.filter((id) => id !== sessionId);

  return (
    <>
      {others.map((id) => (
        <RemotePlayer key={id} sessionId={id} />
      ))}
    </>
  );
}
