import base from "@tx-factory/config/stryker";

// Only the specced modules: the pages are covered by E2E tests, which
// mutation runs skip. Planning lists each module here as it is specced.
export default {
  ...base,
  mutate: ["src/**/*.ts", "!src/**/*.test.ts", "!src/testing/**"],
};
