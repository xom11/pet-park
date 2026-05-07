import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { usePlayerStore } from "../state/playerStore";

const OFFSET = new THREE.Vector3(0, 4, 8);
const LOOK_HEIGHT = 1;

export function FollowCamera() {
  const camera = useThree((s) => s.camera);
  const desired = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const { x, y, z } = usePlayerStore.getState();
    desired.current.set(x + OFFSET.x, y + OFFSET.y, z + OFFSET.z);
    camera.position.lerp(desired.current, Math.min(1, delta * 6));
    lookAt.current.set(x, y + LOOK_HEIGHT, z);
    camera.lookAt(lookAt.current);
  });

  return null;
}
