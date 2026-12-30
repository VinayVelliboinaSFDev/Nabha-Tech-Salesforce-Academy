import { Html } from '@react-three/drei';
import type { SimulationAnimationState, SimulationEntity } from '../schema';
import { Actor3D } from './Actors3D';
import { resolveAssetType, resolveLucideIcon } from './assetMapper';
import { Prop3D } from './Props3D';
import { SalesforceIcon3D } from './SalesforceIcons3D';

export function Asset3D({
  entity,
  position,
  animationState,
  isSelected,
  onSelect,
}: {
  entity: SimulationEntity;
  position: [number, number, number];
  animationState: SimulationAnimationState;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const assetType = resolveAssetType(entity);
  const Icon = resolveLucideIcon(assetType, entity.icon);

  const isActor = assetType.startsWith('avatar-');
  const isSalesforceIcon =
    assetType === 'cloud-node' ||
    assetType === 'db-cylinder' ||
    assetType === 'bolt-trigger' ||
    assetType === 'gear-pipeline' ||
    assetType === 'gauge-pillar';

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(entity.id);
      }}
    >
      {isActor ? (
        <Actor3D assetType={assetType} animationState={animationState} />
      ) : isSalesforceIcon ? (
        <SalesforceIcon3D assetType={assetType} animationState={animationState} />
      ) : (
        <Prop3D assetType={assetType} animationState={animationState} />
      )}

      {/* Selection ring */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <ringGeometry args={[0.52, 0.64, 28]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.8} />
        </mesh>
      )}

      {/* Crisp floating <Html> callout badge paired with lucide-react icon */}
      <Html
        position={[0, 1.55, 0]}
        center
        distanceFactor={9}
        style={{ pointerEvents: 'auto' }}
      >
        <button
          type="button"
          onClick={() => onSelect(entity.id)}
          className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-md transition-transform hover:scale-105 ${
            animationState === 'error'
              ? 'border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-200'
              : animationState === 'active'
                ? 'border-nabha-blue bg-white text-nabha-navy dark:border-nabha-cyan dark:bg-slate-900 dark:text-sky-100'
                : 'border-border bg-white/95 text-slate-800 dark:border-slate-600 dark:bg-slate-900/95 dark:text-slate-100'
          }`}
        >
          <Icon className="h-3.5 w-3.5 shrink-0 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
          <span>{entity.label}</span>
        </button>
      </Html>
    </group>
  );
}
