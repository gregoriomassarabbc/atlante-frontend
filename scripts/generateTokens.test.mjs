// @vitest-environment node

import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'

const root = new URL('../design-tokens/', import.meta.url)
const tokenText = await readFile(new URL('tokens.json', root), 'utf8')
const schemaText = await readFile(
  new URL('design-tokens.schema.json', root),
  'utf8',
)
const pin = JSON.parse(await readFile(new URL('source.json', root), 'utf8'))
const hash = (text) => createHash('sha256').update(text).digest('hex')

async function generate(input = {}) {
  const { generateTokenCss } = await import('./generateTokens.mjs')
  return generateTokenCss({ tokenText, schemaText, pin, ...input })
}

describe('pinned token generation', () => {
  it('resolves semantic aliases in both system themes', async () => {
    const css = await generate()
    expect(css).toContain('--color-bg-canvas: #F5F6F8;')
    expect(css).toContain('@media (prefers-color-scheme: dark)')
    expect(css).toContain('--color-bg-canvas: #13171D;')
    expect(css).toContain('--color-feedback-danger: #983E40;')
    expect(css).toContain('--color-feedback-danger: #F0B2B4;')
    expect(css).toContain('--spacing-md: 12px;')
    expect(css).toContain('--radius-lg: 14px;')
  })

  it('converts approved typography to scalable metrics without exposing display', async () => {
    const css = await generate()
    expect(css).toContain('.text-body-default {')
    expect(css).toContain('font-size: 0.875rem;')
    expect(css).toContain('line-height: 1.5;')
    expect(css).toContain('letter-spacing: -0.0525rem;')
    expect(css).toContain('system-ui, sans-serif;')
    expect(css).not.toContain('display')
    expect(css).not.toContain('@font-face')
  })

  it.each(['tokenText', 'schemaText'])(
    'rejects a changed %s rather than consuming unvalidated local data',
    async (field) => {
      await expect(
        generate({
          [field]: (field === 'tokenText' ? tokenText : schemaText) + '\n',
        }),
      ).rejects.toThrow(/pinned snapshot/)
    },
  )

  it('rejects a different schema version even when its bytes are pinned', async () => {
    const text = tokenText.replace('"1.0.0"', '"2.0.0"')
    await expect(
      generate({
        tokenText: text,
        pin: { ...pin, tokensSha256: hash(text) },
      }),
    ).rejects.toThrow(/schema version/)
  })

  it('does not depend on JSON object ordering', async () => {
    const document = JSON.parse(tokenText)
    document.semantic.colors = Object.fromEntries(
      Object.entries(document.semantic.colors).reverse(),
    )
    const reordered = JSON.stringify(document)
    expect(
      await generate({
        tokenText: reordered,
        pin: { ...pin, tokensSha256: hash(reordered) },
      }),
    ).toBe(await generate())
  })
})
