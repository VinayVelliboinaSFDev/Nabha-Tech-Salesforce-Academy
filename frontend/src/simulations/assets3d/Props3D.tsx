import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type {
  SimulationAnimationState,
  SimulationAssetType,
} from '../schema';
import { stateColor } from './assetMapper';

export function Prop3D({
  assetType,
  animationState,
}: {
  assetType: SimulationAssetType;
  animationState: SimulationAnimationState;
}) {
  const ref = useRef<Group>(null);
  const barRef = useRef<Group>(null);
  const accent = stateColor(animationState);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (barRef.current && (assetType === 'gate-security' || assetType === 'turnstile')) {
      const targetAngle =
        animationState === 'active'
          ? 0.95
          : animationState === 'blocked' || animationState === 'error'
            ? 0
            : 0.25 + Math.sin(t) * 0.05;
      barRef.current.rotation.z += (targetAngle - barRef.current.rotation.z) * 0.08;
    }
    if (ref.current && assetType === 'crate-batch' && animationState === 'active') {
      ref.current.position.y = Math.sin(t * 3.5) * 0.06;
    }
  });

  if (assetType === 'building-multitenant') {
    return (
      <group ref={ref}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[0.92, 1.7, 0.72]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.5} />
        </mesh>
        {/* Glowing tenant floor strips */}
        {[0.3, 0.65, 1.0, 1.35].map((y, idx) => (
          <mesh key={y} position={[0, y, 0.37]}>
            <boxGeometry args={[0.68, 0.14, 0.02]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#38bdf8' : '#86efac'}
              emissive={idx % 2 === 0 ? '#0284c7' : '#16a34a'}
              emissiveIntensity={animationState === 'active' ? 0.9 : 0.35}
            />
          </mesh>
        ))}
        <mesh position={[0, 1.74, 0]}>
          <boxGeometry args={[0.98, 0.08, 0.78]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      </group>
    );
  }

  if (assetType === 'gate-security' || assetType === 'turnstile') {
    return (
      <group ref={ref}>
        {/* Left & Right pillars */}
        <mesh position={[-0.45, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.1, 12]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
        <mesh position={[0.45, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.12, 1.1, 12]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={animationState === 'blocked' || animationState === 'error' ? 0.8 : 0.25} />
        </mesh>
        {/* Top arch */}
        <mesh position={[0, 1.12, 0]} castShadow>
          <boxGeometry args={[1.08, 0.14, 0.24]} />
          <meshStandardMaterial color="#102b4e" />
        </mesh>
        {/* Animated barrier arm */}
        <group ref={barRef} position={[-0.38, 0.62, 0.08]}>
          <mesh position={[0.38, 0, 0]} castShadow>
            <boxGeometry args={[0.8, 0.08, 0.06]} />
            <meshStandardMaterial color={animationState === 'error' ? '#dc2626' : '#f59e0b'} />
          </mesh>
        </group>
      </group>
    );
  }

  if (assetType === 'padlock') {
    return (
      <group ref={ref}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.68, 0.58, 0.28]} />
          <meshStandardMaterial color={accent} roughness={0.35} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow>
          <torusGeometry args={[0.21, 0.06, 12, 24, Math.PI]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
    );
  }

  if (assetType === 'crate-batch' || assetType === 'conveyor-belt') {
    return (
      <group ref={ref}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[1.15, 0.16, 0.66]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <mesh position={[-0.22, 0.38, 0]} castShadow>
          <boxGeometry args={[0.42, 0.42, 0.42]} />
          <meshStandardMaterial color="#d97706" roughness={0.65} />
        </mesh>
        <mesh position={[0.24, 0.32, 0]} castShadow>
          <boxGeometry args={[0.32, 0.32, 0.32]} />
          <meshStandardMaterial color={accent} roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (assetType === 'api-bridge') {
    return (
      <group ref={ref}>
        <mesh position={[0, 0.52, 0]} rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[0.52, 0.09, 10, 24, Math.PI]} />
          <meshStandardMaterial color={accent} metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[1.18, 0.09, 0.34]} />
          <meshStandardMaterial color="#102b4e" />
        </mesh>
      </group>
    );
  }

  if (assetType === 'mailbox-dispatch') {
    return (
      <group ref={ref}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.6, 10]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 0.68, 0]} castShadow>
          <boxGeometry args={[0.62, 0.34, 0.38]} />
          <meshStandardMaterial color={accent} roughness={0.4} />
        </mesh>
        <mesh position={[0.33, 0.78, 0]}>
          <boxGeometry args={[0.04, 0.24, 0.14]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </group>
    );
  }

  // filing-cabinet / glass-vault
  return (
    <group ref={ref}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.64, 1.1, 0.5]} />
        <meshStandardMaterial
          color={assetType === 'glass-vault' ? '#7dd3fc' : '#475569'}
          transparent={assetType === 'glass-vault'}
          opacity={assetType === 'glass-vault' ? 0.65 : 1}
          roughness={assetType === 'glass-vault' ? 0.15 : 0.5}
          metalness={assetType === 'glass-vault' ? 0.2 : 0.3}
        />
      </mesh>
      {[0.25, 0.55, 0.85].map((y) => (
        <mesh key={y} position={[0, y, 0.26]}>
          <boxGeometry args={[0.48, 0.06, 0.04]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      ))}
    </group>
  );
}
