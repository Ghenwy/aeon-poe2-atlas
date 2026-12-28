// Avisos de código que GitHub cuenta en cada propuesta y compara con herramientas/linea-base.json. No bloquea.
// Sin dependencias: las reglas van escritas una a una. No se mira no-undef, porque las páginas comparten nombres entre archivos por el orden en que se cargan.
const reglas = {
  complexity: ['warn', 15],
  eqeqeq: ['warn', 'smart'],
  'no-unused-vars': ['warn', {args: 'after-used', caughtErrors: 'none'}],
  'array-callback-return': 'warn', 'no-cond-assign': 'warn', 'no-const-assign': 'warn', 'no-constant-binary-expression': 'warn',
  'no-dupe-args': 'warn', 'no-dupe-else-if': 'warn', 'no-dupe-keys': 'warn', 'no-duplicate-case': 'warn', 'no-empty': 'warn',
  'no-fallthrough': 'warn', 'no-func-assign': 'warn', 'no-import-assign': 'warn', 'no-loss-of-precision': 'warn',
  'no-promise-executor-return': 'warn', 'no-redeclare': 'warn', 'no-regex-spaces': 'warn', 'no-self-assign': 'warn', 'no-self-compare': 'warn',
  'no-unreachable': 'warn', 'no-unreachable-loop': 'warn', 'no-unsafe-finally': 'warn',
  'no-unsafe-negation': 'warn', 'no-useless-escape': 'warn', 'use-isnan': 'warn', 'valid-typeof': 'warn',
};
const como = sourceType => ({languageOptions: {ecmaVersion: 'latest', sourceType}, rules: reglas});

export default [
  // Fuera lo que se genera, los datos y lo que no es de este repositorio
  {ignores: ['**/node_modules/**', '**/datos/**', '**/datos-*.js', '**/*-data.js', '**/price-names.js', 'optimizador/js/motor.js',
    '_web/**', '**/site/**', '**/dist/**', '**/local/**', '**/target/**', '**/captures/**', 'atlas/**', '.claude/**']},
  {files: ['**/*.js'], ...como('script')},
  {files: ['**/*.cjs'], ...como('commonjs')},
  {files: ['**/*.mjs'], ...como('module')},
];
