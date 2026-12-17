import base from "@tx-factory/config/vitest";
import { defineConfig, mergeConfig } from "vitest/config";

// Unit and property tests for the modules behind the pages. They run in
// Node. The pages themselves are checked by the E2E tests.
export default mergeConfig(base, defineConfig({}));
