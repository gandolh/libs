import { houseStyle } from "./vendor/house-style/eslint.config.js";

export default houseStyle({
  root: import.meta.dirname,
  web: "packages/*/src",
  tests: ["**/*.test.{ts,tsx}"],
  ignores: ["ward/**", "test/fixtures/**"],
});
