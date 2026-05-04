import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

const logPath = path.resolve(process.cwd(), 'dev.log')
const logStream = fs.createWriteStream(logPath, { flags: 'a' })
const timestamp = new Date().toISOString()
logStream.write(`\n[${timestamp}] Starting dev server\n`)

const nextBin = require.resolve('next/dist/bin/next')
const args = [nextBin, 'dev', '-p', '3000', ...process.argv.slice(2)]

const child = spawn(process.execPath, args, {
  stdio: ['inherit', 'pipe', 'pipe'],
  env: process.env,
})

child.stdout.on('data', (chunk) => {
  process.stdout.write(chunk)
  logStream.write(chunk)
})

child.stderr.on('data', (chunk) => {
  process.stderr.write(chunk)
  logStream.write(chunk)
})

const shutdown = (signal) => {
  if (!child.killed) {
    child.kill(signal)
  }
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

child.on('close', (code) => {
  logStream.write(`[${new Date().toISOString()}] Dev server exited with code ${code}\n`)
  logStream.end(() => process.exit(code ?? 0))
})
