import { defineConfig, exports } from "cf/config";

export default defineConfig({
	worker: {
		name: "durable-job-lab",
		compatibilityDate: "2026-10-13",
		entrypoint: "./worker.mjs",
		exports: {
			Job: exports.durableObject({
				storage: "sqlite",
			}),
		},
	},
});
