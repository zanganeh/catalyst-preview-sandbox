import * as React from 'react';
import { cn } from '@/lib/utils';
import { ComponentTheme } from '../_core/types';
import { themeClass } from './classnames';

type SectionSize = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Section size configurations following industry-standard spacing.
 *
 * IMPORTANT: These values are calibrated for real-world websites.
 * When sections stack, their paddings combine (no margin collapse with padding).
 *
 * Target gaps between stacked sections:
 * - xs + xs = ~32px (tight content)
 * - sm + sm = ~48px (standard content)
 * - md + md = ~64px (comfortable spacing)
 * - lg + lg = ~80px (feature sections)
 * - xl + xl = ~96px (hero sections only)
 *
 * DO NOT increase these values without testing on actual exported sites.
 * Excessive padding creates disconnected, weird-looking layouts.
 */
const SECTION_SIZE_MAP: Record<SectionSize, { padding: string; gap: string }> = {
  none: { padding: '', gap: '' },                            // No padding - for full-bleed heroes
  xs: { padding: 'py-4 md:py-5 lg:py-6', gap: 'gap-3' },    // 16-24px - tight/inline sections
  sm: { padding: 'py-5 md:py-6 lg:py-8', gap: 'gap-4' },    // 20-32px - compact content blocks
  md: { padding: 'py-6 md:py-8 lg:py-10', gap: 'gap-5' },   // 24-40px - standard sections (DEFAULT)
  lg: { padding: 'py-8 md:py-10 lg:py-12', gap: 'gap-6' },  // 32-48px - spacious feature sections
  xl: { padding: 'py-10 md:py-12 lg:py-16', gap: 'gap-8' }  // 40-64px - hero/major sections only
};

export interface CmsSectionProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  size?: SectionSize;
  theme?: ComponentTheme;
  /** Optional variant styling - passed through for data attributes */
  variant?: string;
  /**
   * When true, the container spans full width instead of max-w-7xl.
   */
  bleed?: boolean;
  /**
   * Optional override for the inner container class name.
   */
  containerClassName?: string;
  /**
   * Disable the inner container wrapper entirely. Useful for shell components.
   */
  container?: boolean;
}

/**
 * Shared marketing section wrapper that normalises vertical rhythm, container width,
 * and theme/variant classes across CMS components.
 */
export const CmsSection = React.forwardRef<HTMLElement, CmsSectionProps>(function CmsSection(
  {
    as: Component = 'section',
    size = 'md',
    theme,
    bleed = false,
    container = false,
    className,
    containerClassName,
    children,
    ...rest
  },
  ref
) {
  const { padding, gap } = SECTION_SIZE_MAP[size] ?? SECTION_SIZE_MAP.md;

  const outerClassName = cn(
    'w-full',
    padding,
    themeClass(theme),
    className
  );

  if (!container) {
    return (
      <Component ref={ref} className={outerClassName} {...rest}>
        {children}
      </Component>
    );
  }

  const containerClasses = cn(
    'flex w-full flex-col',
    bleed ? 'mx-0 max-w-none px-4 sm:px-6 lg:px-8' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8',
    gap,
    containerClassName
  );

  return (
    <Component ref={ref} className={outerClassName} {...rest}>
      <div className={containerClasses}>{children}</div>
    </Component>
  );
});
