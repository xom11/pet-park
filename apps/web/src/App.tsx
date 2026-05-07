import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sky } from "@react-three/drei";

export function App() {
  return (
    <>
      <Canvas shadows camera={{ position: [6, 5, 8], fov: 60 }}>
        <Sky sunPosition={[100, 20, 100]} />
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[8, 12, 6]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="hotpink" />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#3a8c4a" />
        </mesh>

        <OrbitControls makeDefault />
      </Canvas>

      <div className="hud">
        <strong>pet-park</strong> · v0 scaffold · WASD/jump coming soon
      </div>
    </>
  );
}
