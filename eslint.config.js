// Keeps every link going through `Link`, which is the only thing ESLint checks in this project
import * as typescriptParser from "@typescript-eslint/parser";

const message = "Use `Link` or `LinkButton` from `~/components` instead.";

export default [
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: [
      "src/components/Link.tsx",
      "src/modules/ContactFormModule/ContactEmail.tsx",
    ],
    languageOptions: { parser: typescriptParser },
    rules: {
      "no-restricted-syntax": [
        "error",
        { selector: "JSXOpeningElement[name.name=/^(a|A)$/]", message },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "@solidjs/router", importNames: ["A"], message }],
        },
      ],
    },
  },
];
