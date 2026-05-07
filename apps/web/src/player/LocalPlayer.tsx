import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  useAnimations,
  useGLTF,
  useKeyboardControls,
} from "@react-three/drei";
import * as THREE from "three";
import type { AnimationState } from "@pet-park/shared";
import type { ControlName } from "../controls/keymap";
import { usePlayerStore } from "../state/playerStore";

const WALK_SPEED = 4;
const TURN_RATE = 10;
const JUMP_VELOCITY = 6;
const GRAVITY = -18;
const MODEL_URL = "/models/fox.glb";
const MODEL_SCALE = 0.025;

// Fox.glb only ships with Survey / Walk / Run animations. This mapping is a
// placeholder — real Codex Pet models are expected to expose Idle/Walk/Jump
// directly, at which point this can become an identity map.
const ANIM_MAP: Record<AnimationState, string> = {
  idle: "Survey",
  walk: "Walk",
  jump: "Run",
};

export function LocalPlayer() {
  const groupRef = useRef<THREE.Group>(null!);
  const velocity = useRef(new THREE.Vector3());
  const grounded = useRef(true);
  const currentAnim = useRef<AnimationState>("idle");

  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, groupRef);
  const [, getKeys] = useKeyboardControls<ControlName>();

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
      }
    });
  }, [scene]);

  useEffect(() => {
    actions[ANIM_MAP.idle]?.reset().play();
    return () => {
      Object.values(actions).forEach((a) => a?.stop());
    };
  }, [actions]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    const { forward, backward, left, right, jump } = getKeys();

    const dir = new THREE.Vector3(
      Number(right) - Number(left),
      0,
      Number(backward) - Number(forward),
    );
    const isMoving = dir.lengthSq() > 0;
    if (isMoving) dir.normalize();

    velocity.current.x = dir.x * WALK_SPEED;
    velocity.current.z = dir.z * WALK_SPEED;

    if (jump && grounded.current) {
      velocity.current.y = JUMP_VELOCITY;
      grounded.current = false;
    }
    velocity.current.y += GRAVITY * delta;

    g.position.addScaledVector(velocity.current, delta);

    if (g.position.y <= 0) {
      g.position.y = 0;
      velocity.current.y = 0;
      grounded.current = true;
    }

    if (isMoving) {
      const targetYaw = Math.atan2(dir.x, dir.z);
      const yawDiff =
        THREE.MathUtils.euclideanModulo(
          targetYaw - g.rotation.y + Math.PI,
          Math.PI * 2,
        ) - Math.PI;
      g.rotation.y += yawDiff * Math.min(1, delta * TURN_RATE);
    }

    const nextAnim: AnimationState = !grounded.current
      ? "jump"
      : isMoving
        ? "walk"
        : "idle";

    if (nextAnim !== currentAnim.current) {
      const prev = actions[ANIM_MAP[currentAnim.current]];
      const next = actions[ANIM_MAP[nextAnim]];
      prev?.fadeOut(0.2);
      next?.reset().fadeIn(0.2).play();
      currentAnim.current = nextAnim;
    }

    usePlayerStore.setState({
      x: g.position.x,
      y: g.position.y,
      z: g.position.z,
      rotY: g.rotation.y,
    });
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={MODEL_SCALE} />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
