import { resolveRoute } from '@/generated/runtime/routing'
import { renderPage } from '@/generated/page-renderer'
import { siteSnapshot } from '@/data/site'
import { renderToString } from 'react-dom/server'
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'parse5'

// Parse5 types for HTML parsing
interface Element {
  nodeName: string
  attrs?: Array<{ name: string; value: string }>
  childNodes?: Element[]
}

interface Document {
  childNodes?: Element[]
}

// Simple interface for the validation report
interface HeadValidationReport {
  websiteId: string
  slug: string
  pageId: string
  expectedCount: number
  renderedCount: number
  missingIds: Array<{ id: string; type: string; region?: string | null }>
  unexpectedIds: Array<{ id: string; type?: string }>
  typeMismatches: Array<{ id: string; expectedType: string; renderedType: string }>
  generatorDiagnostics: any[]
  runtimeDiagnostics: any[]
  generatedAt: string
}

// Parse5 implementation for proper DOM traversal
interface Parse5Node {
  nodeName: string
  attrs?: Array<{ name: string; value: string }>
  childNodes?: Parse5Node[]
}

function parseHTML(html: string): Element {
  const document = parse(html) as Parse5Node

  function convertParse5Node(node: Parse5Node): Element {
    const attrs = node.attrs?.map(attr => ({ name: attr.name, value: attr.value })) || []
    const childNodes = node.childNodes?.map(convertParse5Node) || []

    return {
      nodeName: node.nodeName.toLowerCase(),
      attrs,
      childNodes
    }
  }

  // Find the body element
  let bodyNode = document.childNodes?.find(node => node.nodeName === 'body')
  if (!bodyNode) {
    // If no body found, create a synthetic one with all children
    bodyNode = {
      nodeName: 'body',
      childNodes: document.childNodes || []
    }
  }

  return convertParse5Node(bodyNode)
}

function findElementsWithAttribute(root: Element, attributeName: string): Element[] {
  const results: Element[] = []

  function traverse(node: Element) {
    if (node.attrs && node.attrs.some(attr => attr.name === attributeName)) {
      results.push(node)
    }

    if (node.childNodes) {
      node.childNodes.forEach(traverse)
    }
  }

  traverse(root)
  return results
}

function getAttributeValue(element: Element, attributeName: string): string {
  if (!element.attrs) return ''
  const attr = element.attrs.find(attr => attr.name === attributeName)
  return attr ? attr.value : ''
}

function slugToKey(slug: string): string {
  return slug === '/' ? 'root' : slug.replace(/^\//, '').replace(/\//g, '-')
}

async function runValidation(slug: string = '/'): Promise<void> {
  // Enable probe
  process.env.HEAD_RUNTIME_COMPONENT_PROBE = process.env.HEAD_RUNTIME_COMPONENT_PROBE ?? '1'

  console.log(`Running validation for slug: ${slug}`)
  console.log(`Environment check:`)
  console.log(`  DATABASE_URL: ${process.env.DATABASE_URL ? '[SET - ' + process.env.DATABASE_URL.substring(0, 50) + '...]' : '[NOT SET]'}`)
  console.log(`  DIRECT_URL: ${process.env.DIRECT_URL ? '[SET - ' + process.env.DIRECT_URL.substring(0, 50) + '...]' : '[NOT SET]'}`)
  console.log(`  HEAD_RUNTIME_WEBSITE_ID: ${process.env.HEAD_RUNTIME_WEBSITE_ID}`)

  try {
    // Resolve route - handle slug parsing correctly
    const slugSegments = slug === '/' ? [] : slug.replace(/^\/+/, '').split('/').filter(Boolean)
    const resolution = await resolveRoute(slugSegments)

    if (!resolution.payload) {
      console.error(`No payload found for slug: ${slug}`)
      process.exit(1)
    }

    console.log(`Found page: ${resolution.payload.page.title} (ID: ${resolution.payload.page.id})`)

    // Render page to HTML
    const element = await renderPage(resolution)
    const html = renderToString(element)

    // Write HTML file for debugging
    const slugKey = slugToKey(slug)
    const htmlPath = join(process.cwd(), 'generated', 'validation', `${slugKey}.html`)

    // Ensure directory exists
    const { mkdirSync } = await import('node:fs')
    const { dirname } = await import('node:path')

    try {
      mkdirSync(dirname(htmlPath), { recursive: true })
    } catch (error) {
      // Directory might already exist
    }

    writeFileSync(htmlPath, html, 'utf8')
    console.log(`HTML written to: ${htmlPath}`)

    // Parse HTML and collect component markers
    const parsed = parseHTML(html)
    const markedElements = findElementsWithAttribute(parsed, 'data-catalyst-component-id')

    const renderedComponents = new Map<string, { type: string; region: string }>()

    markedElements.forEach(element => {
      const id = getAttributeValue(element, 'data-catalyst-component-id')
      const type = getAttributeValue(element, 'data-catalyst-component-type')
      const region = getAttributeValue(element, 'data-catalyst-region')

      if (id) {
        renderedComponents.set(id, { type, region })
      }
    })

    // Get expected components from site snapshot
    if (!siteSnapshot) {
      console.error('Static snapshot not available. This validation requires --include-static-snapshot during generation.')
      process.exit(1)
    }
    const pageId = resolution.payload.page.id
    const snapshotPage = siteSnapshot.pages.find(p => p.id === pageId)

    if (!snapshotPage) {
      console.error(`Page ${pageId} not found in site snapshot`)
      process.exit(1)
    }

    const expectedComponents = new Map<string, { type: string; region?: string | null }>()

    snapshotPage.components.forEach(component => {
      expectedComponents.set(component.id, {
        type: component.type || 'unknown',
        region: component.props?.region || 'main'
      })
    })

    // Build comparison result
    const expectedIds = Array.from(expectedComponents.keys())
    const renderedIds = Array.from(renderedComponents.keys())

    const missingIds = expectedIds.filter(id => !renderedComponents.has(id)).map(id => ({
      id,
      type: expectedComponents.get(id)!.type,
      region: expectedComponents.get(id)!.region
    }))

    const unexpectedIds = renderedIds.filter(id => !expectedComponents.has(id)).map(id => ({
      id,
      type: renderedComponents.get(id)!.type
    }))

    const typeMismatches = expectedIds.filter(id => {
      if (!renderedComponents.has(id)) return false
      const expected = expectedComponents.get(id)!
      const rendered = renderedComponents.get(id)!
      return expected.type !== rendered.type
    }).map(id => ({
      id,
      expectedType: expectedComponents.get(id)!.type,
      renderedType: renderedComponents.get(id)!.type
    }))

    // Load generator diagnostics
    let generatorDiagnostics: any[] = []
    try {
      const diagnosticsPath = join(process.cwd(), 'generated', 'diagnostics.json')
      if (existsSync(diagnosticsPath)) {
        const diagnosticsContent = readFileSync(diagnosticsPath, 'utf8')
        const diagnosticsData = JSON.parse(diagnosticsContent)
        generatorDiagnostics = diagnosticsData.diagnostics || []
      }
    } catch (error) {
      console.warn('Failed to load generator diagnostics:', error instanceof Error ? error.message : String(error))
    }

    // Create report
    const report: HeadValidationReport = {
      websiteId: process.env.HEAD_RUNTIME_WEBSITE_ID || 'unknown',
      slug,
      pageId,
      expectedCount: expectedIds.length,
      renderedCount: renderedIds.length,
      missingIds,
      unexpectedIds,
      typeMismatches,
      generatorDiagnostics,
      runtimeDiagnostics: resolution.payload?.diagnostics || [],
      generatedAt: new Date().toISOString()
    }

    // Write JSON report
    const reportPath = join(process.cwd(), 'generated', 'validation', 'report.json')
    try {
      mkdirSync(dirname(reportPath), { recursive: true })
    } catch (error) {
      // Directory might already exist
    }
    writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8')
    console.log(`JSON report written to: ${reportPath}`)

    // Write human-readable report
    const txtLines = [
      `Head Validation Report for ${slug}`,
      `Generated: ${report.generatedAt}`,
      '',
      `Website ID: ${report.websiteId}`,
      `Page ID: ${report.pageId}`,
      '',
      `Summary:`,
      `  Expected components: ${report.expectedCount}`,
      `  Rendered components: ${report.renderedCount}`,
      ''
    ]

    if (missingIds.length > 0) {
      txtLines.push('Missing Components:')
      missingIds.forEach(item => {
        txtLines.push(`  MISSING ${item.id} (type=${item.type}, region=${item.region || 'none'})`)
      })
      txtLines.push('')
    }

    if (unexpectedIds.length > 0) {
      txtLines.push('Unexpected Components:')
      unexpectedIds.forEach(item => {
        txtLines.push(`  UNEXPECTED ${item.id} (type=${item.type || 'unknown'})`)
      })
      txtLines.push('')
    }

    if (typeMismatches.length > 0) {
      txtLines.push('Type Mismatches:')
      typeMismatches.forEach(item => {
        txtLines.push(`  TYPE_MISMATCH ${item.id} (expected=${item.expectedType}, rendered=${item.renderedType})`)
      })
      txtLines.push('')
    }

    if (missingIds.length === 0 && unexpectedIds.length === 0 && typeMismatches.length === 0) {
      txtLines.push('✅ All components validated successfully!')
    }

    const txtPath = join(process.cwd(), 'generated', 'validation', 'report.txt')
    writeFileSync(txtPath, txtLines.join('\n'), 'utf8')
    console.log(`Text report written to: ${txtPath}`)

    // Log summary to console
    console.log('\nValidation Summary:')
    console.log(`  Expected: ${report.expectedCount}`)
    console.log(`  Rendered: ${report.renderedCount}`)
    console.log(`  Missing: ${missingIds.length}`)
    console.log(`  Unexpected: ${unexpectedIds.length}`)
    console.log(`  Type Mismatches: ${typeMismatches.length}`)

    // Set exit code
    if (missingIds.length > 0 || unexpectedIds.length > 0 || typeMismatches.length > 0) {
      console.log('\n❌ Validation failed with discrepancies')
      process.exit(2)
    } else {
      console.log('\n✅ Validation passed')
      process.exit(0)
    }

  } catch (error) {
    console.error('Validation failed with error:', error)
    process.exit(1)
  }
}

// CLI interface
if (require.main === module) {
  const args = process.argv.slice(2)
  const slugIndex = args.findIndex(arg => arg === '--slug')
  let slug = slugIndex >= 0 && args[slugIndex + 1] ? args[slugIndex + 1] : '/'

  // Handle Windows path issue where '/' gets resolved to current directory
  if (process.platform === 'win32' && (slug.includes('Program Files') || slug.includes(':'))) {
    console.warn('Detected Windows path interpretation, using root slug "/"')
    slug = '/'
  }

  runValidation(slug).catch(error => {
    console.error('Validation runner failed:', error)
    process.exit(1)
  })
}

export { runValidation as default }
