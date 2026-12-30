import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type {
  SimulationAnimationState,
  SimulationAssetType,
} from '../schema';
import { stateColor } from './assetMapper';

export function SalesforceIcon3D({
  assetType,
  animationState,
  fillRatio = 0.45,
}: {
  assetType: SimulationAssetType;
  animationState: SimulationAnimationState;
  fillRatio?: number;
}) {
  const ref = useRef<Group>(null);
  const accent = stateColor(animationState);

  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    if (assetType === 'gear-pipeline') {
      g.rotation.z = t * (animationState === 'active' ? 1.8 : 0.35);
    } else if (assetType === 'bolt-trigger') {
      g.rotation.y = t * (animationState === 'active' ? 1.6 : 0.4);
      g.position.y = Math.sin(t * 2.6) * 0.06;
    } else if (assetType === 'cloud-node') {
      g.position.y = Math.sin(t * 1.6) * 0.05;
    }
  });

  if (assetType === 'cloud-node') {
    const color = animationState === 'error' ? '#dc2626' : '#38bdf8';
    return (
      <group ref={ref} position={[0, 0.6, 0]}>
        <mesh position={[-0.28, -0.05, 0]} castShadow>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial color={color} roughness={0.35} />
        </mesh>
        <mesh position={[0.04, 0.12, 0]} castShadow>
          <sphereGeometry args={[0.34, 16, 16]} />
          <meshStandardMaterial color={color} roughness={0.35} />
        </mesh>
        <mesh position={[0.32, -0.04, 0]} castShadow>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color={color} roughness={0.35} />
        </mesh>
        <mesh position={[0.02, -0.14, 0]} castShadow>
          <boxGeometry args={[0.64, 0.24, 0.38]} />
          <meshStandardMaterial color={color} roughness={0.35} />
        </mesh>
      </group>
    );
  }

  if (assetType === 'db-cylinder') {
    return (
      <group ref={ref}>
        {[0.18, 0.48, 0.78].map((y, idx) => (
          <mesh key={y} position={[0, y, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.22, 24]} />
            <meshStandardMaterial
              color={idx === 2 ? accent : '#16a34a'}
              roughness={0.35}
              metalness={0.2}
            />
          </mesh>
        ))}
      </group>
    );
  }

  if (assetType === 'bolt-trigger') {
    return (
      <group ref={ref} position={[0, 0.68, 0]}>
        <mesh position={[0.06, 0.2, 0]} rotation={[0, 0, -0.35]} castShadow>
          <coneGeometry args={[0.2, 0.56, 4]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#d97706"
            emissiveIntensity={animationState === 'active' ? 1.1 : 0.35}
          />
        </mesh>
        <mesh position={[-0.06, -0.18, 0]} rotation={[Math.PI, 0, -0.35]} castShadow>
          <coneGeometry args={[0.2, 0.56, 4]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#d97706"
            emissiveIntensity={animationState === 'active' ? 1.1 : 0.35}
          />
        </mesh>
      </group>
    );
  }

  if (assetType === 'gear-pipeline') {
    return (
      <group ref={ref} position={[0, 0.65, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.32, 0.11, 10, 8]} />
          <meshStandardMaterial color={accent} metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.22, 12]} />
          <meshStandardMaterial color="#102b4e" />
        </mesh>
      </group>
    );
  }

  // gauge-pillar (3D Governor Limit tank)
  const clamped = Math.min(1, Math.max(0.05, fillRatio));
  const fillColor =
    clamped > 0.9 ? '#dc2626' : clamped > 0.7 ? '#d97706' : '#16a34a';
  const fillHeight = clamped * 1.1;

  return (
    <group ref={ref}>
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 1.24, 18]} />
        <meshStandardMaterial color="#cbd5e1" transparent opacity={0.35} roughness={0.15} />
      </mesh>
      <mesh position={[0, 0.06 + fillHeight / 2, 0]}>
        <cylinderGeometry args={[0.22, 0.22, fillHeight, 18]} />
        <meshStandardMaterial color={fillColor} emissive={fillColor} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}
