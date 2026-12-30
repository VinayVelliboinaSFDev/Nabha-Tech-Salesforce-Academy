import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid, Line, OrbitControls } from '@react-three/drei';
import type { Mesh } from 'three';
import { useTheme } from '../app/ThemeContext';
import type { SimulationAnimationState, SimulationScene } from './schema';
import { Asset3D } from './assets3d/Asset3D';

function mapTo3D(x: number, y: number): [number, number, number] {
  // Map 2D logical coordinates (0..1000, 0..380) cleanly onto XZ plane
  return [(x - 500) / 110, 0, (y - 190) / 110];
}

function TravelingPacket({
  start,
  end,
  color,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
}) {
  const meshRef = useRef<Mesh>(null);
  const progressRef = useRef(0);

  useFrame((_state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    progressRef.current = (progressRef.current + delta * 0.75) % 1;
    const t = progressRef.current;
    mesh.position.set(
      start[0] + (end[0] - start[0]) * t,
      0.55 + Math.sin(t * Math.PI) * 0.35,
      start[2] + (end[2] - start[2]) * t,
    );
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.11, 14, 14]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.2} />
    </mesh>
  );
}

export function SimulationStage3D({
  scene,
  activeEntityIds,
  activeEdgeIds,
  selectedEntityId,
  hasFailure,
  onSelectEntity,
}: {
  scene: SimulationScene;
  activeEntityIds: string[];
  activeEdgeIds: string[];
  selectedEntityId: string | null;
  hasFailure: boolean;
  onSelectEntity: (entityId: string) => void;
}) {
  const { theme } = useTheme();
  const activeSet = new Set(activeEntityIds);
  const activeEdgeSet = new Set(activeEdgeIds);
  const posMap = new Map(
    scene.entities.map((e) => [e.id, mapTo3D(e.x, e.y)]),
  );

  const bgColor = theme === 'dark' ? '#0b1628' : '#e8eef5';

  return (
    <div className="relative h-[360px] w-full bg-bg sm:h-[400px]">
      <Canvas
        shadows
        camera={{ position: [0, 5.4, 8.2], fov: 44 }}
        onPointerMissed={() => onSelectEntity('')}
      >
        <color attach="background" args={[bgColor]} />
        <ambientLight intensity={theme === 'dark' ? 0.55 : 0.75} />
        <directionalLight position={[6, 10, 6]} intensity={1.1} castShadow />
        <pointLight position={[-6, 4, -4]} intensity={0.4} color="#38bdf8" />

        <Grid
          args={[24, 24]}
          position={[0, -0.01, 0]}
          cellSize={0.8}
          cellThickness={0.6}
          cellColor={theme === 'dark' ? '#1e3a5f' : '#cbd5e1'}
          sectionSize={3.2}
          sectionColor={theme === 'dark' ? '#2563eb' : '#94a3b8'}
          fadeDistance={20}
        />

        {/* Connections & animated 3D packets */}
        {scene.edges.map((edge) => {
          const start = posMap.get(edge.source);
          const end = posMap.get(edge.target);
          if (!start || !end) return null;
          const isActive = activeEdgeSet.has(edge.id);
          const color =
            hasFailure && isActive
              ? '#dc2626'
              : edge.kind === 'async'
                ? '#6366f1'
                : edge.kind === 'error'
                  ? '#f87171'
                  : isActive
                    ? '#1689e8'
                    : '#94a3b8';

          return (
            <group key={edge.id}>
              <Line
                points={[
                  [start[0], 0.45, start[2]],
                  [end[0], 0.45, end[2]],
                ]}
                color={color}
                lineWidth={isActive ? 3 : 1.5}
                dashed={edge.kind === 'async'}
              />
              {isActive && (
                <TravelingPacket start={start} end={end} color={color} />
              )}
            </group>
          );
        })}

        {/* Procedural low-poly 3D assets + crisp <Html> badges */}
        {scene.entities.map((entity) => {
          const position = posMap.get(entity.id) ?? [0, 0, 0];
          const isActive = activeSet.has(entity.id);
          const animState: SimulationAnimationState =
            hasFailure && isActive
              ? 'error'
              : isActive
                ? 'active'
                : entity.animationState ?? 'idle';

          return (
            <Asset3D
              key={entity.id}
              entity={entity}
              position={position}
              animationState={animState}
              isSelected={selectedEntityId === entity.id}
              onSelect={onSelectEntity}
            />
          );
        })}

        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          minDistance={4}
          maxDistance={15}
          maxPolarAngle={Math.PI / 2.1}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-2 left-3 rounded bg-surface/85 px-2 py-0.5 text-[10px] font-medium text-fg-secondary backdrop-blur">
        Drag to orbit · Scroll to zoom · Click any 3D object to inspect
      </div>
    </div>
  );
}
