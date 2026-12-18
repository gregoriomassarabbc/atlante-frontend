import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const root = new URL('../', import.meta.url)
const output = new URL('src/core/design-system/tokens.css', root)
const entries = (value) =>
  Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
const cssName = (name) => name.replaceAll('/', '-')
const rem = (value) => `${value / 16}rem`

export function generateTokenCss({ tokenText, schemaText, pin }) {
  for (const [text, expected] of [
    [tokenText, pin.tokensSha256],
    [schemaText, pin.schemaSha256],
  ]) {
    if (createHash('sha256').update(text).digest('hex') !== expected) {
      throw new Error(
        'Changed pinned snapshot; adopt a validated source revision first',
      )
    }
  }
  const document = JSON.parse(tokenText)
  const schema = JSON.parse(schemaText)
  if (
    pin.schemaVersion !== '1.0.0' ||
    document.schemaVersion !== pin.schemaVersion ||
    schema.properties.schemaVersion.const !== pin.schemaVersion
  ) {
    throw new Error('Unsupported token schema version')
  }

  function resolve(alias) {
    const groups = [
      ['primitives.colors.', document.primitives.colors],
      ...entries(document.primitives.typography).map(([name, tokens]) => [
        `primitives.typography.${name}.`,
        tokens,
      ]),
    ]
    for (const [prefix, tokens] of groups) {
      if (alias.ref.startsWith(prefix)) {
        const token = tokens[alias.ref.slice(prefix.length)]
        if (token) return token.value
      }
    }
    throw new Error(`Unknown primitive alias: ${alias.ref}`)
  }

  const colors = (mode, indent) =>
    entries(document.semantic.colors).map(
      ([name, token]) =>
        `${indent}--${cssName(name)}: ${resolve(token[mode])};`,
    )
  const dimensions = ['spacing', 'radius'].flatMap((category) =>
    entries(document.primitives[category]).map(
      ([name, token]) => `  --${cssName(name)}: ${token.value}px;`,
    ),
  )
  const typography = entries(document.semantic.typography).flatMap(
    ([name, token]) => [
      '',
      `.text-${cssName(name)} {`,
      `  font-family: ${JSON.stringify(resolve(token.fontFamily))}, system-ui, sans-serif;`,
      `  font-size: ${rem(resolve(token.fontSize))};`,
      `  font-weight: ${resolve(token.fontWeight)};`,
      `  line-height: ${resolve(token.lineHeight) / resolve(token.fontSize)};`,
      `  letter-spacing: ${rem(resolve(token.letterSpacing))};`,
      '}',
    ],
  )

  return [
    `/* Generated from ${pin.repository}@${pin.revision}; do not edit. */`,
    ':root {',
    '  color-scheme: light;',
    ...colors('light', '  '),
    ...dimensions,
    '}',
    '',
    '@media (prefers-color-scheme: dark) {',
    '  :root {',
    '    color-scheme: dark;',
    ...colors('dark', '    '),
    '  }',
    '}',
    ...typography,
    '',
  ].join('\n')
}

async function main() {
  const [tokenText, schemaText, pinText] = await Promise.all(
    ['tokens.json', 'design-tokens.schema.json', 'source.json'].map((name) =>
      readFile(new URL(`design-tokens/${name}`, root), 'utf8'),
    ),
  )
  const css = generateTokenCss({
    tokenText,
    schemaText,
    pin: JSON.parse(pinText),
  })
  if (process.argv.includes('--check')) {
    if ((await readFile(output, 'utf8')) !== css) {
      throw new Error('Generated tokens are stale; run npm run tokens:generate')
    }
    console.log('Generated tokens are current')
  } else {
    await mkdir(new URL('src/core/design-system/', root), { recursive: true })
    await writeFile(output, css)
    console.log('Generated src/core/design-system/tokens.css')
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    await main()
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
