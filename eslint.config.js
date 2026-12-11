import js from '@eslint/js';
import globals from 'globals';
import html from '@html-eslint/eslint-plugin';
import htmlPlugin from 'eslint-plugin-html';

export default [
  {
    ignores: [
      'node_modules/',
      'public/data/',
      'dist/',
      'build/',
      'coverage/',
      'playwright-report/',
      'test-results/',
    ],
  },
  js.configs.recommended,
  {
    files: ['eslint.config.js'],
    languageOptions: {
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
      },
    },
    rules: {
      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      'no-undef': 'error',
      eqeqeq: 'error',
      curly: 'error',
    },
  },
  {
    files: ['**/*.html'],
    plugins: {
      htmlPlugin,
    },
    ...html.configs['flat/recommended'],
    rules: {
      '@html-eslint/indent': 'off',
      '@html-eslint/attrs-newline': 'off',
      '@html-eslint/element-newline': 'off',
      '@html-eslint/element-per-line': 'off',
      '@html-eslint/quotes': 'off',
      '@html-eslint/attrs-quotes': 'off',
    },
  },
];
