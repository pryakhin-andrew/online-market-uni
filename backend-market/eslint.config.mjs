import js from "@eslint/js"
import globals from "globals"
import { defineConfig } from "eslint/config"

export default defineConfig([
    {
        files: ["**/*.js"],
        plugins: { js },
        extends: ["js/recommended"],
        languageOptions: {
            sourceType: "commonjs",
            globals: globals.node
        },
        rules: {
            "no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
            "prefer-const": "warn",
            "consistent-return": "warn",
            "no-use-before-define": "warn",

            "no-undef": "error",
            "no-redeclare": "error",
            "no-unreachable": "error",
            "eqeqeq": "error",
            "valid-typeof": "error",
            "use-isnan": "error",
            "no-case-declarations": "error",

            "no-console": "off"
        }
    },
    {
        files: ["**/__tests__/**/*.js", "**/*.test.js"],
        languageOptions: {
            globals: {
                ...globals.node,
                ...globals.jest
            }
        }
    }
])
