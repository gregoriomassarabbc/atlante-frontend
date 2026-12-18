// @vitest-environment node

import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { checkProductionShowcase } from './checkProductionShowcase.mjs'

const directories = []
afterEach(async () => {
  for (const directory of directories.splice(0))
    await rm(directory, { recursive: true, force: true })
})

async function output(name, content) {
  const directory = await mkdtemp(join(tmpdir(), 'atlante-production-'))
  directories.push(directory)
  await mkdir(join(directory, 'assets'))
  await writeFile(join(directory, 'assets', name), content)
  return directory
}

it('allows a production bundle containing only application code', async () => {
  await expect(
    checkProductionShowcase(await output('app.js', 'application()')),
  ).resolves.toBeUndefined()
})

it.each([
  ['lazy.js', 'const path = "/__design-system"'],
  ['future.js', 'const title = "Atlante component showcase"'],
  ['preview.css', '.ds-showcase {display: grid}'],
  ['ComponentShowcaseScreen-lazy.js', 'unused()'],
])('rejects showcase code in any emitted file: %s', async (name, content) => {
  await expect(
    checkProductionShowcase(await output(name, content)),
  ).rejects.toThrow(/showcase/i)
})
