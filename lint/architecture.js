import path from 'node:path'

export default {
  meta: { name: 'architecture' },
  rules: {
    'feature-boundaries': {
      meta: {
        type: 'problem',
        schema: [],
        messages: {
          forbidden: 'Features must not import from another feature or app.',
        },
      },
      create(context) {
        const sourceFile = context.filename
        const marker = `${path.sep}src${path.sep}features${path.sep}`
        const index = sourceFile.lastIndexOf(marker)
        if (index < 0) return {}
        const featureRoot = sourceFile.slice(0, index + marker.length)
        const feature = sourceFile
          .slice(index + marker.length)
          .split(path.sep)[0]
        const srcRoot = sourceFile.slice(0, index + `${path.sep}src`.length)

        function check(node) {
          const value = node.source?.value
          if (typeof value !== 'string') return
          const target = value.startsWith('@/')
            ? path.resolve(srcRoot, value.slice(2))
            : value.startsWith('.')
              ? path.resolve(path.dirname(sourceFile), value)
              : null
          if (!target) return
          const appRoot = path.join(srcRoot, 'app')
          const otherFeature =
            target.startsWith(featureRoot) &&
            target.slice(featureRoot.length).split(path.sep)[0] !== feature
          if (
            otherFeature ||
            target === appRoot ||
            target.startsWith(`${appRoot}${path.sep}`)
          ) {
            context.report({ node, messageId: 'forbidden' })
          }
        }

        return {
          ImportDeclaration: check,
          ExportNamedDeclaration: check,
          ExportAllDeclaration: check,
          ImportExpression: check,
        }
      },
    },
  },
}
