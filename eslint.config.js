import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      'dist',
      '.next',
      'coverage',
      'node_modules',
      'playwright-report',
      'test-results',
      'drizzle/meta',
      'scripts/**/*.mjs',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  {
    files: [
      '*.config.{js,ts}',
      'drizzle.config.ts',
      'vitest.config.ts',
      'next.config.ts',
      'playwright.config.ts',
      'scripts/**/*.{js,mjs,ts}',
    ],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['e2e/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  // Plain JS files (this config) are outside the TS program, so type-aware rules cannot run on them.
  { files: ['**/*.js'], ...tseslint.configs.disableTypeChecked },
  // Prettier owns formatting; this turns off ESLint rules that would fight it. Keep last.
  prettier,
);
