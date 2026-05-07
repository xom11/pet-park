import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  useAnimations,
  useGLTF,
  useKeyboardControls,
} from "@react-three/drei";
import * as THREE from "three";
import {
  INPUT_MESSAGE,
  PHYSICS,
  TICK_INTERVAL_MS,
  type AnimationState,
} from "@pet-park/shared";
import type { ControlName } from "../controls/keymap";
import { usePlayerStore } from "../state/playerStore";
import {
  getSnapshot,
  useNetworkStore,
} from "../state/networkStore";
import { getRoom } from "../network/Connection";

const TURN_RATE = 10;
const MODEL_URL = "/models/fox.glb";
const MODEL_SCALE = 0.025;
const TICK_INTERVAL_S = TICK_INTERVAL_MS / 1000;

// Fox.glb ships with Survey / Walk / Run only. Map placeholder until Codex Pet
// models replace it.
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
  const inputAcc = useRef(0);
  const lastSentInput = useRef({ moveX: 0, moveZ: 0, jump: false });
  const initialized = useRef(false);

  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, groupRef);
  const [, getKeys] = useKeyboardControls<ControlName>();

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) obj.castShadow = true;
    });
  }, [scene]);

  useEffect(() => {
    actions[ANIM_MAP.idle]?.reset().play();
    return () => {
      Object.values(actions).forEach((a) => a?.stop());
    };
  }, [actions]);

  // Snap to server-assigned spawn the first time our snapshot appears.
  useEffect(() => {
    const unsub = useNetworkStore.subscribe((s) => {
      if (initialized.current) return;
      const sid = s.sessionId;
      if (!sid || !s.playerIds.includes(sid)) return;
      const snap = getSnapshot(sid);
      const g = groupRef.current;
      if (!snap || !g) return;
      g.position.set(snap.x, snap.y, snap.z);
      g.rotation.y = snap.rotY;
      initialized.current = true;
    });
    return unsub;
  }, []);

  useFrame((_, delta) => {
    const g = groupRef.current;
    const { forward, backward, left, right, jump } = getKeys();

    const rawX = Number(right) - Number(left);
    const rawZ = Number(backward) - Number(forward);
    const dir = new THREE.Vector3(rawX, 0, rawZ);
    const isMoving = dir.lengthSq() > 0;
    if (isMoving) dir.normalize();

    velocity.current.x = dir.x * PHYSICS.walkSpeed;
    velocity.current.z = dir.z * PHYSICS.walkSpeed;

    if (jump && grounded.current) {
      velocity.current.y = PHYSICS.jumpVelocity;
      grounded.current = false;
    }
    velocity.current.y += PHYSICS.gravity * delta;

    g.position.addScaledVector(velocity.current, delta);

    if (g.position.y <= PHYSICS.groundY) {
      g.position.y = PHYSICS.groundY;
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

    // Send input to server at server tick rate. We coalesce jump as a sticky
    // edge: if jump was pressed since last send, mark it true on the outgoing
    // packet so a fast tap is never lost between ticks.
    if (jump) lastSentInput.current.jump = true;
    inputAcc.current += delta;
    if (inputAcc.current >= TICK_INTERVAL_S) {
      inputAcc.current = 0;
      const room = getRoom();
      if (room) {
        const out = {
          moveX: rawX,
          moveZ: rawZ,
          jump: lastSentInput.current.jump,
        };
        room.send(INPUT_MESSAGE, out);
      }
      lastSentInput.current.jump = false;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={MODEL_SCALE} />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
