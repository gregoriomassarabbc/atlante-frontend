// @vitest-environment node
import { spawnSync } from 'node:child_process'
import {
  mkdtempSync,
  mkdirSync,
  rmSync,
  writeFileSync,
  cpSync,
  readFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it } from 'vitest'

it('rejects cross-feature and core-to-app imports while allowing own-feature and core imports', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'atlante-boundaries-'))
  try {
    cpSync('.oxlintrc.json', path.join(root, '.oxlintrc.json'))
    mkdirSync(path.join(root, 'lint'))
    cpSync('lint/architecture.js', path.join(root, 'lint/architecture.mjs'))
    const config = JSON.parse(readFileSync('.oxlintrc.json', 'utf8'))
    config.jsPlugins[0].specifier = './lint/architecture.mjs'
    delete config.$schema
    writeFileSync(path.join(root, '.oxlintrc.json'), JSON.stringify(config))
    const files: Record<string, string> = {
      'src/features/one/components/forbidden.ts':
        "import x from '../../two/x'; export default x",
      'src/features/one/components/alias.ts':
        "import x from '@/features/two/x'; export default x",
      'src/features/one/components/dynamic.ts':
        "export const load = () => import('../../two/x')",
      'src/features/one/components/reexport.ts': "export * from '../../two/x'",
      'src/features/one/components/allowed.ts':
        "import x from '../x'; import y from '@/core/x'; export {x, y}",
      'src/features/one/components/nested/allowed.ts':
        "import x from '../../x'; export default x",
      'src/core/domain/forbidden.ts':
        "import x from '../../app/x'; export default x",
      'src/core/domain/dynamic.ts':
        "export const load = () => import('../../features/two/x')",
    }
    for (const [file, contents] of Object.entries(files)) {
      const target = path.join(root, file)
      mkdirSync(path.dirname(target), { recursive: true })
      writeFileSync(target, contents)
    }
    const result = spawnSync(
      path.resolve('node_modules/.bin/oxlint'),
      ['--format', 'json', 'src'],
      {
        cwd: root,
        encoding: 'utf8',
      },
    )
    expect(result.status).toBe(1)
    const output = JSON.parse(result.stdout)
    const paths = output.diagnostics.map(
      (item: { filename: string }) => item.filename,
    )
    expect(
      paths.some((name: string) => name.endsWith('components/forbidden.ts')),
    ).toBe(true)
    expect(
      paths.some((name: string) => name.endsWith('components/alias.ts')),
    ).toBe(true)
    expect(
      paths.some((name: string) => name.endsWith('components/dynamic.ts')),
    ).toBe(true)
    expect(
      paths.some((name: string) => name.endsWith('components/reexport.ts')),
    ).toBe(true)
    expect(
      paths.some((name: string) => name.endsWith('domain/forbidden.ts')),
    ).toBe(true)
    expect(
      paths.some((name: string) => name.endsWith('domain/dynamic.ts')),
    ).toBe(true)
    expect(
      paths.some((name: string) => name.endsWith('components/allowed.ts')),
    ).toBe(false)
    expect(
      paths.some((name: string) => name.endsWith('nested/allowed.ts')),
    ).toBe(false)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
