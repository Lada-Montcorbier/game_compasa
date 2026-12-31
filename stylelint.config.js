// Why this file exists: rule 17 says colours, sizes, fonts and radii come only from the tokens
// file. This config makes that a CI failure instead of a review comment.
const tokenOnly = [
  '/color/',
  'background',
  'border',
  'border-radius',
  'font-family',
  'font-size',
  'gap',
  'margin',
  'padding',
  'box-shadow',
  'transition-duration',
];

export default {
  extends: ['stylelint-config-standard'],
  plugins: ['stylelint-declaration-strict-value'],
  rules: {
    'color-no-hex': true,
    'color-named': 'never',
    'scale-unlimited/declaration-strict-value': [
      tokenOnly,
      { ignoreValues: ['inherit', 'transparent', 'currentcolor', 'none', '0', 'auto'] },
    ],
  },
  overrides: [
    {
      // The tokens file is the one place raw values are allowed: it is where they are defined.
      files: ['packages/ui/src/tokens.css'],
      rules: {
        'color-no-hex': null,
        'scale-unlimited/declaration-strict-value': null,
      },
    },
  ],
};
