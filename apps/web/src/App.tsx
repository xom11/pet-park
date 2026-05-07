import { Canvas } from "@react-three/fiber";
import { KeyboardControls, Sky } from "@react-three/drei";
import { keyMap } from "./controls/keymap";
import { Ground } from "./scene/Ground";
import { LocalPlayer } from "./player/LocalPlayer";
import { RemotePlayers } from "./player/RemotePlayers";
import { FollowCamera } from "./player/FollowCamera";
import { Connection } from "./network/Connection";

export function App() {
  return (
    <KeyboardControls map={keyMap}>
      <Connection />
      <Canvas shadows camera={{ position: [0, 4, 8], fov: 60 }}>
        <Sky sunPosition={[100, 20, 100]} />
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[8, 12, 6]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <Ground />
        <LocalPlayer />
        <RemotePlayers />
        <FollowCamera />
      </Canvas>
      <div className="hud">
        <strong>pet-park</strong> · v0 · <kbd>WASD</kbd> move ·{" "}
        <kbd>Space</kbd> jump
      </div>
    </KeyboardControls>
  );
}
