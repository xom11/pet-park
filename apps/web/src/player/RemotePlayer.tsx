import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { AnimationState } from "@pet-park/shared";
import { getSnapshot } from "../state/networkStore";

const MODEL_URL = "/models/fox.glb";
const MODEL_SCALE = 0.025;
const POS_LERP = 12;
const ROT_LERP = 12;

const ANIM_MAP: Record<AnimationState, string> = {
  idle: "Survey",
  walk: "Walk",
  jump: "Run",
};

type Props = { sessionId: string };

export function RemotePlayer({ sessionId }: Props) {
  const groupRef = useRef<THREE.Group>(null!);
  const targetPos = useRef(new THREE.Vector3());
  const currentAnim = useRef<AnimationState>("idle");

  const initial = useMemo(() => getSnapshot(sessionId), [sessionId]);

  const { scene, animations } = useGLTF(MODEL_URL);
  const cloned = useMemo(() => cloneSkeleton(scene), [scene]);
  const { actions } = useAnimations(animations, groupRef);

  useEffect(() => {
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) obj.castShadow = true;
    });
    actions[ANIM_MAP.idle]?.reset().play();
    return () => {
      Object.values(actions).forEach((a) => a?.stop());
    };
  }, [actions, cloned]);

  useFrame((_, delta) => {
    const snap = getSnapshot(sessionId);
    if (!snap) return;
    const g = groupRef.current;

    targetPos.current.set(snap.x, snap.y, snap.z);
    g.position.lerp(targetPos.current, Math.min(1, delta * POS_LERP));

    const dy =
      THREE.MathUtils.euclideanModulo(
        snap.rotY - g.rotation.y + Math.PI,
        Math.PI * 2,
      ) - Math.PI;
    g.rotation.y += dy * Math.min(1, delta * ROT_LERP);

    if (snap.anim !== currentAnim.current) {
      const prev = actions[ANIM_MAP[currentAnim.current]];
      const next = actions[ANIM_MAP[snap.anim]];
      prev?.fadeOut(0.2);
      next?.reset().fadeIn(0.2).play();
      currentAnim.current = snap.anim;
    }
  });

  return (
    <group
      ref={groupRef}
      position={initial ? [initial.x, initial.y, initial.z] : [0, 0, 0]}
      rotation={[0, initial?.rotY ?? 0, 0]}
    >
      <primitive object={cloned} scale={MODEL_SCALE} />
      <Html position={[0, 1.4, 0]} center distanceFactor={10} zIndexRange={[10, 0]}>
        <div className="nametag">{initial?.name ?? sessionId.slice(0, 6)}</div>
      </Html>
    </group>
  );
}
