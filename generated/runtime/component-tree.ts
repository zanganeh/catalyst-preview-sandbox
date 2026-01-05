import type { ComponentInstance } from '@/lib/premium/types/site-builder/component-instance'

export interface ComponentTreeNode {
  instance: ComponentInstance
  depth: number
  region: string | null
  children: ComponentTreeNode[]
}

function extractRegion(instance: ComponentInstance): string | null {
  const regionValue = instance?.props?.region
  if (typeof regionValue !== 'string') {
    return null
  }
  const normalized = regionValue.trim()
  return normalized.length > 0 ? normalized : null
}

export function buildComponentTree(instances: readonly ComponentInstance[]): ComponentTreeNode[] {
  if (!Array.isArray(instances) || instances.length === 0) {
    return []
  }

  const nodesById = new Map<string, ComponentTreeNode>()
  const roots: ComponentTreeNode[] = []
  const sorted = Array.from(instances).sort((a, b) => a.position - b.position)

  sorted.forEach(instance => {
    const node: ComponentTreeNode = {
      instance,
      depth: 0,
      region: extractRegion(instance),
      children: []
    }
    nodesById.set(instance.id, node)
  })

  sorted.forEach(instance => {
    const node = nodesById.get(instance.id)
    if (!node) {
      return
    }

    if (instance.parentId && nodesById.has(instance.parentId)) {
      const parent = nodesById.get(instance.parentId)!
      node.depth = parent.depth + 1
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  })

  const sortChildren = (nodes: ComponentTreeNode[]): void => {
    nodes.sort((a, b) => a.instance.position - b.instance.position)
    nodes.forEach(child => {
      if (child.children.length > 0) {
        sortChildren(child.children)
      }
    })
  }

  sortChildren(roots)
  return roots
}

export function getChildren(node: ComponentTreeNode, region?: string): ComponentTreeNode[] {
  if (!region) {
    return node.children.slice()
  }
  return node.children.filter(child => child.region === region)
}

export function flattenTree(nodes: ComponentTreeNode[]): ComponentTreeNode[] {
  const result: ComponentTreeNode[] = []
  const visit = (node: ComponentTreeNode): void => {
    result.push(node)
    node.children.forEach(visit)
  }
  nodes.forEach(visit)
  return result
}
