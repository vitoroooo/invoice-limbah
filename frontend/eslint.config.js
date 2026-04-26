import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // The new react-hooks plugin (v6) flags any setState inside useEffect,
      // even for valid one-shot data fetches. Acceptable trade-off here.
      'react-hooks/set-state-in-effect': 'off',
      // We intentionally export hooks/utilities from .tsx files (e.g. useAuth
      // alongside AuthProvider). Disable to allow this pattern.
      'react-refresh/only-export-components': 'off',
    },
  },
])
