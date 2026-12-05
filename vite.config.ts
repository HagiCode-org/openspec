// vp migrate: merged .oxlintrc.json (f9caf2dae686f16ae21061268c734765).
import { defineConfig } from "vite-plus"

export default defineConfig({
  fmt: { semi: false, printWidth: 200, ignorePatterns: ["**/*.md", "**/*.json", "**/*.toml", "**/*.jsonc", "**/*.yaml", "**/*.yml", "pnpm-lock.yaml"] },
  lint: {
    plugins: ["oxc", "typescript", "unicorn"],
    categories: {
      correctness: "warn",
    },
    env: {
      builtin: true,
      node: true,
    },
    ignorePatterns: ["dist/**", "node_modules/**", "*.js", "*.mjs"],
    overrides: [
      {
        files: ["src/**/*.ts"],
        rules: {
          "constructor-super": "off",
          "getter-return": "off",
          "no-class-assign": "off",
          "no-const-assign": "off",
          "no-dupe-class-members": "off",
          "no-dupe-keys": "off",
          "no-func-assign": "off",
          "no-import-assign": "off",
          "no-new-native-nonconstructor": "off",
          "no-obj-calls": "off",
          "no-redeclare": "off",
          "no-setter-return": "off",
          "no-this-before-super": "off",
          "no-undef": "off",
          "no-unreachable": "off",
          "no-unsafe-negation": "off",
          "no-var": "error",
          "no-with": "off",
          "prefer-const": "off",
          "prefer-rest-params": "error",
          "prefer-spread": "error",
          "no-array-constructor": "error",
          "no-unused-expressions": "error",
          "no-unused-vars": "off",
          "typescript/ban-ts-comment": "error",
          "typescript/no-duplicate-enum-values": "error",
          "typescript/no-empty-object-type": "error",
          "typescript/no-explicit-any": "off",
          "typescript/no-extra-non-null-assertion": "error",
          "typescript/no-misused-new": "error",
          "typescript/no-namespace": "error",
          "typescript/no-non-null-asserted-optional-chain": "error",
          "typescript/no-require-imports": "error",
          "typescript/no-this-alias": "error",
          "typescript/no-unnecessary-type-constraint": "error",
          "typescript/no-unsafe-declaration-merging": "error",
          "typescript/no-unsafe-function-type": "error",
          "typescript/no-wrapper-object-types": "error",
          "typescript/prefer-as-const": "error",
          "typescript/prefer-namespace-keyword": "error",
          "typescript/triple-slash-reference": "error",
          "no-restricted-imports": [
            "error",
            {
              patterns: [
                {
                  group: ["@inquirer/*"],
                  message: "Use dynamic import() for @inquirer modules to prevent pre-commit hook hangs. See #367.",
                },
              ],
            },
          ],
          "no-empty": "off",
        },
      },
      {
        files: ["src/core/init.ts"],
        rules: {
          "no-restricted-imports": "off",
        },
      },
    ],
    options: {
      typeAware: true,
    },
    jsPlugins: [
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
    },
  },
})
