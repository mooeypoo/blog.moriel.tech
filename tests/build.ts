import { execFileSync } from 'node:child_process'
import { MODES, folderOf } from './site'

/** One after the other: both write to the same Astro cache. */
export default function build() {
  for (const mode of MODES) {
    execFileSync('npx', ['astro', 'build', '--force', '--outDir', folderOf(mode)], { env: { ...process.env, COUNT_VISITS: mode }, stdio: 'pipe' })
  }
  // Temporary: src/experiments/reading-type.
  execFileSync('npx', ['astro', 'build', '--force', '--outDir', folderOf('trial')], { env: { ...process.env, COUNT_VISITS: 'off', READING_TYPE: 'on' }, stdio: 'pipe' })
}
