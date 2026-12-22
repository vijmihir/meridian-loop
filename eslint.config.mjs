import tseslint from 'typescript-eslint';
import globals from 'globals';
import hooks from 'eslint-plugin-react-hooks';
export default [
  { ignores: ['.next/**','node_modules/**','dist/**','.claude/**','.agents/**','.taste-skill/**','client/public/**','public/**','test-results/**','playwright-report/**','next-env.d.ts'] },
  { files: ['client/src/**/*.jsx'], plugins: { 'react-hooks': hooks }, rules: { 'react-hooks/exhaustive-deps': 'off' }, linterOptions: { reportUnusedDisableDirectives: 'off' } },
  { files: ['**/*.{js,mjs,jsx,ts,tsx}'], languageOptions: { parser: tseslint.parser, parserOptions: { ecmaVersion:'latest',sourceType:'module',ecmaFeatures:{jsx:true} }, globals:{ ...globals.node,...globals.browser } }, rules:{
    'no-dupe-keys':'error','no-unreachable':'error','no-constant-binary-expression':'error','valid-typeof':'error','no-unsafe-finally':'error'
  } },
];
