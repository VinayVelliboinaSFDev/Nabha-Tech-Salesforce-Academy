import { Handle, Position, type NodeProps } from '@xyflow/react';
import { motion } from 'framer-motion';
import type { DiagramNodeCategory } from './schema';
import { cn } from '../utils/cn';

export interface DiagramNodeData extends Record<string, unknown> {
  label: string;
  subtitle?: string;
  category: DiagramNodeCategory;
  isActive: boolean;
  isError: boolean;
  isSelected: boolean;
}

const categoryAccent: Record<DiagramNodeCategory, string> = {
  client: 'border-l-slate-500',
  validation: 'border-l-amber-500',
  automation: 'border-l-sky-500',
  apex: 'border-l-nabha-blue',
  database: 'border-l-emerald-600',
  async: 'border-l-indigo-500',
  error: 'border-l-red-500',
  boundary: 'border-l-nabha-navy dark:border-l-nabha-cyan',
};

export function DiagramNodeCard({ data }: NodeProps) {
  const nodeData = data as DiagramNodeData;

  return (
    <motion.div
      initial={false}
      animate={{
        scale: nodeData.isActive ? 1.03 : 1,
      }}
      transition={{ duration: 0.2 }}
      className={cn(
        'w-[210px] rounded-xl border-2 border-l-4 bg-surface px-3.5 py-2.5 text-left shadow-sm transition-colors',
        categoryAccent[nodeData.category],
        nodeData.isError && nodeData.isActive
          ? 'border-red-500 bg-red-50/90 dark:bg-red-950/60 shadow-red-500/20 shadow-md'
          : nodeData.isActive
            ? 'border-nabha-blue dark:border-nabha-cyan bg-accent-soft/60 shadow-md'
            : nodeData.isSelected
              ? 'border-nabha-navy dark:border-nabha-cyan'
              : 'border-border',
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2 !w-2 !bg-nabha-blue dark:!bg-nabha-cyan"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2 !w-2 !bg-nabha-blue dark:!bg-nabha-cyan"
      />
      <div className="text-xs font-bold leading-snug text-fg">
        {nodeData.label}
      </div>
      {nodeData.subtitle && (
        <div className="mt-0.5 text-[11px] leading-tight text-fg-muted">
          {nodeData.subtitle}
        </div>
      )}
    </motion.div>
  );
}
