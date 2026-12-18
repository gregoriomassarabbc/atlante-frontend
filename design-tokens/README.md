# Pinned web design tokens

`tokens.json` and `design-tokens.schema.json` are byte-for-byte copies from the
`atlante-design-tokens` revision in `source.json`. That revision's schema validation
and nine source tests passed before adoption. Source-node evidence remains in the
token document. Neither builds nor the application contact that repository or Figma.

The dependency-free adapter accepts only these fingerprinted, upstream-validated
files and schema version 1.0.0. It is not a general JSON Schema validator. Do not edit
the snapshots or update a fingerprint to accept locally invented data.

To adopt a reviewed source update:

1. Check out the approved source revision and run its `npm test` and
   `npm run validate`. Review its schema compatibility and Figma provenance.
2. Copy its canonical `tokens.json` and `schema/design-tokens.schema.json` here
   without reformatting. Update the source revision, schema version, and SHA-256
   file fingerprints in `source.json`. A schema change requires reviewing the
   adapter before adoption.
3. Run `npm run tokens:generate`, `npm test -- scripts/generateTokens.test.mjs`,
   and `npm run tokens:check`. Review and commit the snapshot, source metadata,
   adapter changes, and generated CSS together.

Semantic color names become CSS variables by replacing `/` with `-`. Spacing and
radii preserve design pixels. Semantic Graphite text styles become `.text-*`
utilities, with sizes and letter spacing in `rem` (16px browser default) and
proportional line heights; the adapter never fixes the browser's root font size.
The unresolved display primitive has no semantic utility. Inter is metadata with
system fallbacks only: this change does not bundle font binaries or establish
redistribution approval. Domain-label palette mappings remain absent.
