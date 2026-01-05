import React from 'react';
import { cmsHeading } from '../../_ui';
import type { ComponentTheme } from '../../_core/types';

interface FooterLogoProps {
  logo: unknown;
  alt?: string;
  theme?: ComponentTheme;
}

function resolveLogoPayload(logo: unknown): { src?: string; label?: string } | null {
  if (!logo) return null;
  if (typeof logo === 'string') return { src: logo };
  if (Array.isArray(logo)) return null;

  if (typeof logo === 'object') {
    const record = logo as Record<string, unknown>;
    const srcCandidate = ['src', 'url', 'originalUrl', 'href', 'image']
      .map(key => record[key])
      .find(v => typeof v === 'string' && v.trim()) as string | undefined;
    const labelCandidate = ['alt', 'text', 'label', 'title', 'name']
      .map(key => record[key])
      .find(v => typeof v === 'string' && v.trim()) as string | undefined;

    if (srcCandidate || labelCandidate) {
      return { src: srcCandidate, label: labelCandidate };
    }
  }

  return null;
}

export function FooterLogo({ logo, alt, theme }: FooterLogoProps) {
  const resolved = resolveLogoPayload(logo);
  if (!resolved) return null;

  const { src, label } = resolved;
  const value = (src ?? label)?.trim();
  if (!value) return null;

  const isImage = Boolean(src) && (
    /^https?:\/\//i.test(value) ||
    value.startsWith('/') ||
    value.startsWith('data:') ||
    /\.(svg|png|jpg|jpeg|webp)$/i.test(value)
  );

  if (isImage && src) {
    return (
      <img
        src={value}
        alt={alt || label || 'Site logo'}
        loading="lazy"
        className="h-10 w-auto max-w-full"
      />
    );
  }

  return <span className={cmsHeading(4, theme)}>{value}</span>;
}
