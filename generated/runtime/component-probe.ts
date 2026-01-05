import * as React from 'react'

export interface ComponentProbeMeta {
  id: string
  type?: string
  region?: string | null
  loaderKey?: string | null
}

export function withComponentProbe(element: React.ReactNode, meta: ComponentProbeMeta): React.ReactNode {
  if (process.env.HEAD_RUNTIME_COMPONENT_PROBE !== '1') {
    return element
  }

  return React.createElement(
    'div',
    {
      'data-catalyst-component-id': meta.id,
      'data-catalyst-component-type': meta.type ?? 'unknown',
      'data-catalyst-region': meta.region ?? 'none',
      'data-catalyst-loader': meta.loaderKey ?? 'none'
    },
    element
  )
}
