import preset from "./vendor/house-style/knip.json" with { type: "json" };

export default {
  ...preset,
  ignore: [...preset.ignore, "ward/**", "test/fixtures/**"],
  workspaces: {
    ".": { entry: ["scripts/*.{js,mjs,ts}"] },
    "packages/*": { entry: ["src/*.ts"] },
  },
};
