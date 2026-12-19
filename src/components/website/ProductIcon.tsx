import React from 'react';
import {
  BookOpen,
  Building2,
  GraduationCap,
  HeartPulse,
  Layers,
  Package,
  Plane,
  Receipt,
  ShoppingBag,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';

const PRODUCT_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Layers,
  Users,
  ShoppingBag,
  Receipt,
  Package,
  UserCheck,
  Wallet,
  GraduationCap,
  BookOpen,
  Plane,
  HeartPulse,
  Building2,
};

export function ProductIcon({
  iconName,
  className = 'h-5 w-5',
}: {
  iconName?: string | null;
  className?: string;
}) {
  const Icon = (iconName && PRODUCT_ICON_MAP[iconName]) || Layers;
  return <Icon className={className} />;
}
