import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import fs from 'node:fs'
import path from 'node:path'

const nextAuthSecret = process.env.NEXTAUTH_SECRET
const adminUsername = process.env.ADMIN_USERNAME

const PLACEHOLDER_VALUES = new Set(['<your-bcrypt-hash>', '<bcrypt-hash>'])

function readEnvLocalValue(key: string): string | undefined {
  if (process.env.NODE_ENV === 'production') return undefined
  try {
    const envPath = path.join(process.cwd(), '.env.local')
    if (!fs.existsSync(envPath)) return undefined
    const content = fs.readFileSync(envPath, 'utf8')
    const line = content
      .split(/\r?\n/)
      .find((raw) => raw.trim().startsWith(`${key}=`))
    if (!line) return undefined
    const value = line.slice(line.indexOf('=') + 1).trim()
    return value || undefined
  } catch {
    return undefined
  }
}

function resolveAdminPasswordHash(): string | undefined {
  const envValue = process.env.ADMIN_PASSWORD_HASH
  if (envValue && !PLACEHOLDER_VALUES.has(envValue)) return envValue
  const localValue = readEnvLocalValue('ADMIN_PASSWORD_HASH')
  if (localValue && !PLACEHOLDER_VALUES.has(localValue)) return localValue
  return envValue
}

const adminPasswordHash = resolveAdminPasswordHash()

if (!nextAuthSecret || nextAuthSecret.length < 32) {
  throw new Error('NEXTAUTH_SECRET must be set and at least 32 characters long')
}

if (!adminUsername) {
  throw new Error('ADMIN_USERNAME must be set')
}

if (!adminPasswordHash) {
  throw new Error('ADMIN_PASSWORD_HASH must be set')
}

if (PLACEHOLDER_VALUES.has(adminPasswordHash)) {
  throw new Error('ADMIN_PASSWORD_HASH must be a real bcrypt hash, not a placeholder')
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Admin Login',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (credentials?.username === adminUsername) {
          const isValid = await bcrypt.compare(credentials?.password || '', adminPasswordHash)
          if (isValid) {
            return { id: '1', name: 'Admin' }
          }
        }
        return null
      },
    }),
  ],
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: nextAuthSecret,
}
