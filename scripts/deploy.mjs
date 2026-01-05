#!/usr/bin/env node
/**
 * Vercel Deployment Script
 *
 * Usage:
 *   pnpm deploy:vercel   # Deploy to production
 *   pnpm deploy:preview  # Deploy to preview environment
 *
 * This script handles:
 *   1. Initial Vercel project setup (if needed)
 *   2. Pushing environment variables from .env
 *   3. Deploying to Vercel
 */

import { execSync, spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  dim: '\x1b[2m'
}

function log(message, color = COLORS.reset) {
  console.log(`${color}${message}${COLORS.reset}`)
}

function logStep(step, message) {
  log(`\n[${step}] ${message}`, COLORS.cyan)
}

function logSuccess(message) {
  log(`✓ ${message}`, COLORS.green)
}

function logError(message) {
  log(`✗ ${message}`, COLORS.red)
}

function logWarning(message) {
  log(`⚠ ${message}`, COLORS.yellow)
}

function execCommand(command, options = {}) {
  try {
    return execSync(command, {
      encoding: 'utf8',
      stdio: options.silent ? 'pipe' : 'inherit',
      ...options
    })
  } catch (error) {
    if (!options.ignoreError) {
      throw error
    }
    return null
  }
}

function checkVercelCli() {
  try {
    execSync('npx vercel --version', { stdio: 'pipe' })
    return true
  } catch {
    return false
  }
}

/**
 * Parse .env file into key-value pairs
 */
function parseEnvFile(filePath) {
  const content = readFileSync(filePath, 'utf8')
  const vars = {}

  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    // Skip empty lines and comments
    if (!trimmed || trimmed.startsWith('#')) continue

    const match = trimmed.match(/^([^=]+)=(.*)$/)
    if (match) {
      const key = match[1].trim()
      let value = match[2].trim()
      // Remove surrounding quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1)
      }
      vars[key] = value
    }
  }

  return vars
}

/**
 * Push a single environment variable to Vercel (cross-platform)
 */
function pushEnvVar(key, value, environment) {
  return new Promise((resolve, reject) => {
    const child = spawn('npx', ['--yes', 'vercel', 'env', 'add', key, environment], {
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true
    })

    let stdout = ''
    let stderr = ''

    child.stdout.on('data', (data) => { stdout += data.toString() })
    child.stderr.on('data', (data) => { stderr += data.toString() })

    // Write the value to stdin and close it
    child.stdin.write(value)
    child.stdin.end()

    child.on('close', (code) => {
      if (code === 0) {
        resolve({ key, success: true })
      } else {
        // Check if it's just a "already exists" warning
        if (stderr.includes('already exists') || stdout.includes('already exists')) {
          resolve({ key, success: true, skipped: true })
        } else {
          reject(new Error(`Failed to add ${key}: ${stderr || stdout}`))
        }
      }
    })

    child.on('error', (err) => {
      reject(new Error(`Failed to spawn process for ${key}: ${err.message}`))
    })
  })
}

/**
 * Sync all environment variables to Vercel (cross-platform)
 */
async function syncEnvVars(envFile, environment) {
  const vars = parseEnvFile(envFile)
  const keys = Object.keys(vars)

  if (keys.length === 0) {
    log('No environment variables found in file', COLORS.dim)
    return { success: 0, failed: 0 }
  }

  log(`Found ${keys.length} environment variables to sync`, COLORS.dim)

  let success = 0
  let failed = 0

  for (const key of keys) {
    try {
      const result = await pushEnvVar(key, vars[key], environment)
      if (result.skipped) {
        log(`  → ${key}: already exists (skipped)`, COLORS.dim)
      } else {
        log(`  ✓ ${key}: added`, COLORS.green)
      }
      success++
    } catch (error) {
      log(`  ✗ ${key}: ${error.message}`, COLORS.red)
      failed++
    }
  }

  return { success, failed }
}

function isVercelLinked() {
  return existsSync(resolve(process.cwd(), '.vercel/project.json'))
}

function getEnvFile() {
  const envPath = resolve(process.cwd(), '.env')
  const envLocalPath = resolve(process.cwd(), '.env.local')

  if (existsSync(envPath)) return envPath
  if (existsSync(envLocalPath)) return envLocalPath
  return null
}

async function deploy() {
  const args = process.argv.slice(2)
  const environment = args[0] || 'production'
  const isPreview = environment === 'preview'

  log('\n🚀 Vercel Deployment Script', COLORS.cyan)
  log('=' .repeat(40), COLORS.dim)

  // Step 1: Check Vercel CLI
  logStep('1/4', 'Checking Vercel CLI...')
  if (!checkVercelCli()) {
    logError('Vercel CLI not found. Installing...')
    execCommand('npm install -g vercel')
  }
  logSuccess('Vercel CLI available')

  // Step 2: Link project if needed
  logStep('2/4', 'Checking Vercel project link...')
  const wasLinked = isVercelLinked()

  if (!wasLinked) {
    logWarning('Project not linked to Vercel. Creating new project...')
    // First deploy creates the project
    log('Running initial deployment to create project...', COLORS.dim)
    execCommand(`npx vercel ${isPreview ? '' : '--prod'} --yes`)
    logSuccess('Vercel project created')
  } else {
    logSuccess('Project already linked to Vercel')
  }

  // Step 3: Push environment variables
  logStep('3/4', 'Syncing environment variables...')
  const envFile = getEnvFile()

  if (envFile) {
    log(`Found env file: ${envFile}`, COLORS.dim)
    try {
      const targetEnv = isPreview ? 'preview' : 'production'
      const result = await syncEnvVars(envFile, targetEnv)
      if (result.failed > 0) {
        logWarning(`Synced ${result.success} env vars, ${result.failed} failed`)
      } else {
        logSuccess(`Environment variables synced to ${targetEnv} (${result.success} vars)`)
      }
    } catch (error) {
      logWarning('Could not sync env vars automatically. You may need to add them manually.')
      log(`Error: ${error.message}`, COLORS.dim)
    }
  } else {
    logWarning('No .env file found. Skipping env var sync.')
  }

  // Step 4: Deploy
  logStep('4/4', `Deploying to ${environment}...`)
  const deployCmd = isPreview ? 'npx vercel --yes' : 'npx vercel --prod --yes'
  execCommand(deployCmd)

  log('\n' + '=' .repeat(40), COLORS.dim)
  logSuccess(`Deployment to ${environment} complete!`)

  // Show project URL
  try {
    const projectJson = JSON.parse(readFileSync(resolve(process.cwd(), '.vercel/project.json'), 'utf8'))
    const projectName = projectJson.projectId ? `Project ID: ${projectJson.projectId}` : ''
    if (projectName) {
      log(`${projectName}`, COLORS.dim)
    }
  } catch {
    // Ignore if can't read project.json
  }
}

deploy().catch(error => {
  logError(`Deployment failed: ${error.message}`)
  process.exit(1)
})
