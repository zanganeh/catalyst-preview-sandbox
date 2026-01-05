import { ComponentType, createElement, Profiler, ProfilerOnRenderCallback } from 'react'
import { render, RenderResult } from '@testing-library/react'
import { performance } from 'perf_hooks'

export interface ComponentMetric {
  name: string
  category: string
  renderTime: number
  memoryUsage: number
  bundleSize?: number
  rerenders: number
  timestamp: number
}

export interface PerformanceTestResult {
  component: string
  metrics: {
    avgRenderTime: number
    minRenderTime: number
    maxRenderTime: number
    medianRenderTime: number
    p95RenderTime: number
    memoryUsage: number
    rerenders: number
  }
  samples: number
  passesThreshold: boolean
}

export class PerformanceTestHarness {
  private metrics: Map<string, ComponentMetric[]> = new Map()
  private readonly renderThreshold = 50 // 50ms threshold
  private readonly sampleSize = 10

  async measureComponent<P extends Record<string, any>>(
    Component: ComponentType<P>,
    props: P,
    category: string,
    componentName: string
  ): Promise<PerformanceTestResult> {
    const samples: ComponentMetric[] = []

    for (let i = 0; i < this.sampleSize; i++) {
      const metric = await this.measureSingleRender(
        Component,
        props,
        category,
        componentName
      )
      samples.push(metric)
      
      // Clean up between renders
      if (global.gc) {
        global.gc()
      }
    }

    this.metrics.set(componentName, samples)

    const renderTimes = samples.map(s => s.renderTime).sort((a, b) => a - b)
    const avgRenderTime = renderTimes.reduce((a, b) => a + b, 0) / renderTimes.length
    const minRenderTime = renderTimes[0]
    const maxRenderTime = renderTimes[renderTimes.length - 1]
    const medianRenderTime = renderTimes[Math.floor(renderTimes.length / 2)]
    const p95Index = Math.floor(renderTimes.length * 0.95)
    const p95RenderTime = renderTimes[p95Index] || maxRenderTime

    const avgMemory = samples.reduce((a, b) => a + b.memoryUsage, 0) / samples.length
    const avgRerenders = samples.reduce((a, b) => a + b.rerenders, 0) / samples.length

    return {
      component: componentName,
      metrics: {
        avgRenderTime,
        minRenderTime,
        maxRenderTime,
        medianRenderTime,
        p95RenderTime,
        memoryUsage: avgMemory,
        rerenders: avgRerenders
      },
      samples: this.sampleSize,
      passesThreshold: p95RenderTime < this.renderThreshold
    }
  }

  private async measureSingleRender<P>(
    Component: ComponentType<P>,
    props: P,
    category: string,
    componentName: string
  ): Promise<ComponentMetric> {
    let renderTime = 0
    let rerenders = 0
    const startMemory = process.memoryUsage().heapUsed

    const onRender: ProfilerOnRenderCallback = (
      id,
      phase,
      actualDuration
    ) => {
      if (phase === 'mount') {
        renderTime = actualDuration
      } else {
        rerenders++
      }
    }

    const startTime = performance.now()
    
    const { unmount } = render(
      createElement(
        Profiler,
        {
          id: componentName,
          onRender
        },
        createElement(Component as React.ComponentType<any>, props)
      )
    )

    const endTime = performance.now()
    const totalTime = endTime - startTime

    // Force a re-render to check for unnecessary renders
    const { rerender } = render(
      createElement(
        Profiler,
        {
          id: componentName,
          onRender
        },
        createElement(Component as React.ComponentType<any>, props)
      )
    )

    unmount()
    
    const endMemory = process.memoryUsage().heapUsed
    const memoryUsage = endMemory - startMemory

    return {
      name: componentName,
      category,
      renderTime: renderTime || totalTime,
      memoryUsage: memoryUsage / 1024 / 1024, // Convert to MB
      rerenders,
      timestamp: Date.now()
    }
  }

  async measureAllComponents(
    components: Array<{
      Component: ComponentType<any>
      props: any
      name: string
      category: string
    }>
  ): Promise<Map<string, PerformanceTestResult>> {
    const results = new Map<string, PerformanceTestResult>()

    for (const { Component, props, name, category } of components) {
      if (process.env.NODE_ENV === 'development') {
      console.log(`Measuring ${name}...`)
      }
      const result = await this.measureComponent(
        Component,
        props,
        category,
        name
      )
      results.set(name, result)
    }

    return results
  }

  generateReport(results: Map<string, PerformanceTestResult>): string {
    const categories = new Map<string, Array<{ name: string; result: PerformanceTestResult }>>()
    
    results.forEach((result, name) => {
      if (!result || !name) return
      
      const category = name.includes('-') ? name.split('-')[0] : name.replace(/([A-Z])/g, '-$1').toLowerCase().split('-')[0]
      if (!categories.has(category)) {
        categories.set(category, [])
      }
      categories.get(category)!.push({ name, result })
    })

    let report = '# Performance Test Results\n\n'
    report += `Generated: ${new Date().toISOString()}\n\n`
    report += '## Summary\n\n'
    
    const passing = Array.from(results.values()).filter(r => r.passesThreshold)
    const failing = Array.from(results.values()).filter(r => !r.passesThreshold)
    
    report += `- Total Components: ${results.size}\n`
    report += `- Passing (<50ms P95): ${passing.length}\n`
    report += `- Failing (>50ms P95): ${failing.length}\n\n`

    report += '## Results by Category\n\n'

    categories.forEach((categoryResults, category) => {
      report += `### ${category}\n\n`
      report += '| Component | Avg (ms) | P95 (ms) | Min (ms) | Max (ms) | Memory (MB) | Status |\n'
      report += '|-----------|----------|----------|----------|----------|-------------|--------|\n'

      categoryResults.forEach(({ name, result }) => {
        const status = result.passesThreshold ? '✅ PASS' : '❌ FAIL'
        const componentName = result.component || name
        report += `| ${componentName} | ${result.metrics.avgRenderTime.toFixed(2)} | ${result.metrics.p95RenderTime.toFixed(2)} | ${result.metrics.minRenderTime.toFixed(2)} | ${result.metrics.maxRenderTime.toFixed(2)} | ${result.metrics.memoryUsage.toFixed(2)} | ${status} |\n`
      })
      report += '\n'
    })

    if (failing.length > 0) {
      report += '## Components Requiring Optimization\n\n'
      report += '### Top 10 Slowest Components\n\n'
      
      const slowest = failing
        .sort((a, b) => b.metrics.p95RenderTime - a.metrics.p95RenderTime)
        .slice(0, 10)

      slowest.forEach((result, i) => {
        report += `${i + 1}. **${result.component}** - P95: ${result.metrics.p95RenderTime.toFixed(2)}ms (${(result.metrics.p95RenderTime - 50).toFixed(2)}ms over threshold)\n`
      })
    }

    return report
  }

  exportMetrics(): ComponentMetric[] {
    const allMetrics: ComponentMetric[] = []
    this.metrics.forEach(metrics => {
      allMetrics.push(...metrics)
    })
    return allMetrics
  }
}

export const harness = new PerformanceTestHarness()