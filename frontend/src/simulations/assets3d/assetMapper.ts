import {
  Activity,
  Bot,
  Boxes,
  Building2,
  Cloud,
  Cog,
  Database,
  FileArchive,
  Gauge,
  GitBranch,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  User,
  UserCheck,
  Code2,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type {
  SimulationAnimationState,
  SimulationAssetType,
  SimulationEntity,
} from '../schema';

export function resolveAssetType(entity: SimulationEntity): SimulationAssetType {
  if (entity.assetType) {
    return entity.assetType;
  }

  switch (entity.kind) {
    case 'client':
      return 'avatar-user';
    case 'ui':
      return 'avatar-developer';
    case 'apex':
      return 'bolt-trigger';
    case 'flow':
      return 'gear-pipeline';
    case 'security':
      return 'gate-security';
    case 'database':
      return 'db-cylinder';
    case 'queue':
      return 'crate-batch';
    case 'external':
      return 'api-bridge';
    case 'state':
      return 'filing-cabinet';
    case 'boundary':
      return 'cloud-node';
    default:
      return 'cloud-node';
  }
}

export function resolveLucideIcon(
  assetType: SimulationAssetType,
  overrideName?: string,
): LucideIcon {
  const byName: Record<string, LucideIcon> = {
    user: User,
    admin: ShieldCheck,
    developer: Code2,
    customer: UserCheck,
    bot: Bot,
    building: Building2,
    gate: Shield,
    lock: Lock,
    crate: Boxes,
    mail: Mail,
    bridge: GitBranch,
    cabinet: FileArchive,
    cloud: Cloud,
    database: Database,
    zap: Zap,
    cog: Cog,
    gauge: Gauge,
    activity: Activity,
  };

  if (overrideName && byName[overrideName.toLowerCase()]) {
    return byName[overrideName.toLowerCase()];
  }

  switch (assetType) {
    case 'avatar-user':
      return User;
    case 'avatar-admin':
      return ShieldCheck;
    case 'avatar-developer':
      return Code2;
    case 'avatar-customer':
      return UserCheck;
    case 'avatar-bot':
      return Bot;
    case 'building-multitenant':
      return Building2;
    case 'gate-security':
    case 'turnstile':
      return Shield;
    case 'padlock':
      return Lock;
    case 'conveyor-belt':
    case 'crate-batch':
      return Boxes;
    case 'mailbox-dispatch':
      return Mail;
    case 'api-bridge':
      return GitBranch;
    case 'filing-cabinet':
    case 'glass-vault':
      return FileArchive;
    case 'cloud-node':
      return Cloud;
    case 'db-cylinder':
      return Database;
    case 'bolt-trigger':
      return Zap;
    case 'gear-pipeline':
      return Cog;
    case 'gauge-pillar':
      return Gauge;
    default:
      return Cloud;
  }
}

export function stateColor(state: SimulationAnimationState): string {
  switch (state) {
    case 'active':
      return '#1689e8';
    case 'blocked':
      return '#d97706';
    case 'error':
      return '#dc2626';
    case 'reset':
      return '#16a34a';
    case 'idle':
    default:
      return '#64748b';
  }
}
