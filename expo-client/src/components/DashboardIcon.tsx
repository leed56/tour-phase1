import { Ionicons } from '@expo/vector-icons';
import type { DashboardIconProps } from './dashboardIconTypes';

export function DashboardIcon({ name, size, color }: DashboardIconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}
