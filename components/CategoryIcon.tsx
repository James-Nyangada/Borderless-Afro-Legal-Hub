import {
  ArrowUpRight,
  BookOpen,
  Building2,
  Globe,
  Landmark,
  Lightbulb,
  Plane,
  Scale,
  TrendingUp,
  Zap,
  type LucideIcon,
} from 'lucide-react';

// Icon names a category can use (set in the dashboard's "icon" field).
const ICONS: Record<string, LucideIcon> = {
  globe: Globe,
  building: Building2,
  'arrow-up-right': ArrowUpRight,
  relocation: Plane,
  scale: Scale,
  'trending-up': TrendingUp,
  lightbulb: Lightbulb,
  zap: Zap,
  landmark: Landmark,
  book: BookOpen,
};

// Sensible defaults by keyword in the slug, so categories look right before an icon is chosen.
const KEYWORDS: [RegExp, LucideIcon][] = [
  [/capital-market|finance|esg/, TrendingUp],
  [/fdi|cross-border|capital/, Globe],
  [/setting-up|business|entity|company/, Building2],
  [/relocat|residen|establish/, ArrowUpRight],
  [/europe|corridor|governance|regulat|afcfta/, Scale],
  [/fund|private/, Lightbulb],
  [/infrastructure|energy|project/, Zap],
];

export function iconFor(category: { slug: string; icon?: string }): LucideIcon {
  const named = category.icon ? ICONS[category.icon.toLowerCase()] : undefined;
  if (named) return named;
  return KEYWORDS.find(([pattern]) => pattern.test(category.slug))?.[1] ?? BookOpen;
}

export default function CategoryIcon({ category, className }: { category: { slug: string; icon?: string }; className?: string }) {
  const Icon = iconFor(category);
  return <Icon className={className} aria-hidden />;
}
