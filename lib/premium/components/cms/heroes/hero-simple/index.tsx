"use client";

import React, { useCallback } from 'react';
import { cn } from '@/lib/utils';
import { CmsSection, cmsBody, cmsHeading, dsSpacing, resolveTheme } from '../../_ui';
import { withPerformanceTracking } from '../../_core/monitoring';
import { ComponentType } from '../../_core/types';
import { HeroBackground } from '../_shared/hero-background';
import { HeroCTA, type CTAButton } from '../_shared/hero-cta';
import { ALIGNMENT_CLASSES } from '../_shared';
import type { HeroSimpleProps, HeroSimpleLink } from './hero-simple.types';

const HeroSimpleComponent: React.FC<HeroSimpleProps> = ({
  id,
  type,
  content,
  className,
  style,
  theme = 'auto',
  onLoad,
  onInteraction,
}) => {
  const {
    eyebrow,
    heading,
    subheading,
    body,
    ctaButtons = [],
    supportingLinks,
    alignment = 'center',
    background,
  } = content;

  const resolvedTheme = resolveTheme(theme);

  const handleCtaClick = useCallback(
    (button: CTAButton, index: number) => {
      onInteraction?.('cta-click', { label: button.label, href: button.href, index });
    },
    [onInteraction],
  );

  const handleLinkClick = (link: HeroSimpleLink, index: number) => {
    onInteraction?.('link-click', { label: link.label, href: link.href, index });
  };

  return (
    <CmsSection
      container={false}
      data-component-id={id}
      data-component-type={type}
      theme={resolvedTheme}

      size="md"
      className={cn('cms-hero-simple relative overflow-hidden', className)}
      style={{
        ...style,
        ...(background?.color ? { backgroundColor: background.color } : null),
        ...(background?.gradient ? { backgroundImage: background.gradient } : null),
      }}
    >
      <HeroBackground
        image={background?.image}
        overlay={background?.overlayColor ? { color: background.overlayColor, opacity: background.overlayOpacity } : undefined}
        onLoad={onLoad}
      />

      <div className="relative z-10 flex h-full w-full items-center justify-center">
        <div className={cn(
          'mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8',
          dsSpacing.gap('xl'),
          'flex flex-col',
          ALIGNMENT_CLASSES[alignment as keyof typeof ALIGNMENT_CLASSES],
        )}>
          {eyebrow && (
            <p className={cmsBody('sm', resolvedTheme, 'font-bold uppercase tracking-widest text-accent')}>
              {eyebrow}
            </p>
          )}
          {heading && <h1 className={cmsHeading(1, resolvedTheme, 'leading-tight')}>{heading}</h1>}
          {subheading && (
            <p className={cmsBody('xl', resolvedTheme, 'text-muted-foreground font-light')}>{subheading}</p>
          )}
          {body && <p className={cmsBody('lg', resolvedTheme, 'text-muted-foreground')}>{body}</p>}

          {ctaButtons.length > 0 && (
            <HeroCTA
              buttons={ctaButtons as any}
              alignment={alignment}
              theme={resolvedTheme}
              onCtaClick={handleCtaClick as any}
              className={dsSpacing.mt('md')}
            />
          )}

          {supportingLinks && supportingLinks.length > 0 && (
            <div className={cn('flex flex-wrap text-sm gap-4', alignment === 'center' && 'justify-center')}>
              {supportingLinks.map((link, index) => (
                <a
                  key={`${link.href}-${index}`}
                  href={link.href}
                  className="text-accent hover:text-accent-foreground transition-colors"
                  onClick={() => handleLinkClick(link, index)}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </CmsSection>
  );
};

export const HeroSimple = withPerformanceTracking(HeroSimpleComponent, ComponentType.HeroSimple);
export default HeroSimple;
