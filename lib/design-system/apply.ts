import type { DesignSystem } from '@/lib/premium/import/types/design-system.types'
import { generateDesignSystemCSSVariables } from '@/lib/premium/design-system/generate-css-variables'

export const DESIGN_SYSTEM_STYLE_ID = 'catalyst-design-system'

export interface CompileDesignSystemOptions {
  aliasOverride?: Record<string, string> | null
}

export interface ApplyDesignSystemOptions extends CompileDesignSystemOptions {
  target?: Document | HTMLElement | null
  styleId?: string
}

export function compileDesignSystemCss(
  designSystem: DesignSystem,
  options: CompileDesignSystemOptions = {}
): string {
  const result = generateDesignSystemCSSVariables(designSystem, options.aliasOverride ?? null)
  return result.combined
}

export function applyDesignSystemCss(
  designSystem: DesignSystem,
  options: ApplyDesignSystemOptions = {}
): string {
  const cssText = compileDesignSystemCss(designSystem, options)

  if (typeof document === 'undefined') {
    return cssText
  }

  const styleId = options.styleId ?? DESIGN_SYSTEM_STYLE_ID
  const target = options.target
  const doc: Document | null =
    target instanceof Document
      ? target
      : target instanceof HTMLElement
        ? target.ownerDocument
        : document

  if (!doc) {
    return cssText
  }

  const existing = doc.getElementById(styleId) as HTMLStyleElement | null
  if (existing) {
    existing.textContent = cssText
    return cssText
  }

  const style = doc.createElement('style')
  style.id = styleId
  style.textContent = cssText
  ;(doc.head ?? doc.getElementsByTagName('head')[0] ?? doc.documentElement).appendChild(style)

  return cssText
}
