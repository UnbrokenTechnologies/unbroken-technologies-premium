import React from 'react';
import {
  Building2,
  Factory,
  GraduationCap,
  HeartPulse,
  Landmark,
  Plane,
  ShoppingBag,
  Truck,
} from 'lucide-react';

const INDUSTRY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  HeartPulse,
  GraduationCap,
  Landmark,
  ShoppingBag,
  Factory,
  Truck,
  Plane,
  Building2,
};

export function IndustryIcon({
  iconName,
  className = 'h-5 w-5',
}: {
  iconName?: string | null;
  className?: string;
}) {
  const Icon = (iconName && INDUSTRY_ICON_MAP[iconName]) || Building2;
  return <Icon className={className} />;
}
