import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function checkProductionShowcase(directory) {
  const forbidden =
    /__design-system|Atlante component showcase|ds-showcase|ComponentShowcaseScreen/i
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) await checkProductionShowcase(path)
    else if (
      forbidden.test(entry.name) ||
      forbidden.test(await readFile(path, 'utf8'))
    ) {
      throw new Error(
        `Development showcase found in production output: ${path}`,
      )
    }
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  await checkProductionShowcase(resolve(process.argv[2] ?? 'dist'))
  console.log('Production output excludes the development showcase.')
}
