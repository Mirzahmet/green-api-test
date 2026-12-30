import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const layers = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']

const forbiddenUpperLayers = (layer) => layers.slice(0, layers.indexOf(layer))

export default defineConfig([
  globalIgnores(['dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@/*/*/*',
                '!@/shared/ui/*',
                '!@/shared/lib/*',
                '!@/shared/api/*',
                '!@/shared/config/*',
              ],
              message: 'Import slices only through their public API (index.ts).',
            },
          ],
        },
      ],
    },
  },
  ...layers.slice(1).map((layer) => ({
    files: [`src/${layer}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: forbiddenUpperLayers(layer).map((upper) => `@/${upper}/*`),
              message: `FSD: layer "${layer}" must not import from upper layers.`,
            },
            {
              group: [
                '@/*/*/*',
                '!@/shared/ui/*',
                '!@/shared/lib/*',
                '!@/shared/api/*',
                '!@/shared/config/*',
              ],
              message: 'Import slices only through their public API (index.ts).',
            },
          ],
        },
      ],
    },
  })),
  {
    files: ['src/shared/ui/**/*.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
