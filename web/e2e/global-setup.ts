import { execSync } from 'node:child_process'

export default function globalSetup() {
  execSync('node scripts/seed.mjs --db mise_test', { stdio: 'inherit' })
}
