import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type {
  SimulationAnimationState,
  SimulationAssetType,
} from '../schema';
import { stateColor } from './assetMapper';

export function Actor3D({
  assetType,
  animationState,
}: {
  assetType: SimulationAssetType;
  animationState: SimulationAnimationState;
}) {
  const groupRef = useRef<Group>(null);
  const accent = stateColor(animationState);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();

    if (animationState === 'error') {
      g.position.x = Math.sin(t * 22) * 0.06;
      g.position.y = 0;
    } else if (animationState === 'active') {
      g.position.x = 0;
      g.position.y = Math.abs(Math.sin(t * 4)) * 0.14;
    } else {
      g.position.x = 0;
      g.position.y = Math.sin(t * 1.8) * 0.04;
    }
  });

  const bodyColor =
    assetType === 'avatar-admin'
      ? '#102b4e'
      : assetType === 'avatar-developer'
        ? '#0284c7'
        : assetType === 'avatar-customer'
          ? '#16a34a'
          : assetType === 'avatar-bot'
            ? '#6366f1'
            : '#334155';

  return (
    <group ref={groupRef}>
      {/* Torso */}
      <mesh position={[0, 0.48, 0]} castShadow>
        <capsuleGeometry args={[0.22, 0.36, 8, 16]} />
        <meshStandardMaterial color={bodyColor} roughness={0.45} />
      </mesh>
      {/* Head */}
      {assetType === 'avatar-bot' ? (
        <group position={[0, 1.05, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.32, 0.32]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
          </mesh>
          <mesh position={[-0.08, 0.03, 0.17]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[0.08, 0.03, 0.17]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.18, 8]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 1.05, 0]} castShadow>
          <sphereGeometry args={[0.21, 16, 16]} />
          <meshStandardMaterial color="#f5d0b5" roughness={0.6} />
        </mesh>
      )}

      {/* Role accessories */}
      {assetType === 'avatar-admin' && (
        <mesh position={[0.29, 0.56, 0.14]} rotation={[0, -0.3, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.05, 6]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.5} roughness={0.3} />
        </mesh>
      )}
      {assetType === 'avatar-developer' && (
        <group position={[0, 0.5, 0.3]}>
          <mesh rotation={[-0.25, 0, 0]} castShadow>
            <boxGeometry args={[0.36, 0.03, 0.24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.11, -0.1]} rotation={[-0.1, 0, 0]} castShadow>
            <boxGeometry args={[0.36, 0.22, 0.025]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}

      {/* Base status ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.32, 0.44, 24]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={animationState === 'active' ? 0.9 : 0.2} />
      </mesh>
    </group>
  );
}
