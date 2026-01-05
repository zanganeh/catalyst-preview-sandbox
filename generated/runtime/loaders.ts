import type { ComponentTreeNode } from './component-tree'
import type { RenderContext } from './render-context'

export type ComponentLoaderKey = string

export interface LoaderDescriptor {
  key: ComponentLoaderKey
  description?: string
  version?: string
}

export interface ComponentLoader<T = unknown> {
  key: ComponentLoaderKey
  resolve(node: ComponentTreeNode, context: RenderContext): Promise<T>
  describe?(): LoaderDescriptor
}

const registry = new Map<ComponentLoaderKey, ComponentLoader<any>>()

export function registerComponentLoader<T>(loader: ComponentLoader<T>): void {
  registry.set(loader.key, loader)
}

export function getRegisteredLoader<T = unknown>(key: ComponentLoaderKey): ComponentLoader<T> | undefined {
  return registry.get(key)
}

export function listComponentLoaderKeys(): ComponentLoaderKey[] {
  return Array.from(registry.keys()).sort()
}
