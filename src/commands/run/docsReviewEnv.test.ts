import { describe, expect, it } from "vitest";
import { docsReviewEnv } from "./docsReviewEnv";

describe("docsReviewEnv", () => {
	it("names the plugin for an entry that serves docs, beside its own env", () => {
		expect(docsReviewEnv({ server: "docs", env: { A: "1" } })).toEqual({
			ASSIST_DOCS_REVIEW: expect.stringMatching(
				/^file:.*\/dist\/docsReview\/plugin\.js$/,
			),
			A: "1",
		});
	});

	it("leaves other entries' env alone", () => {
		expect(docsReviewEnv({ server: true, env: { A: "1" } })).toEqual({
			A: "1",
		});
		expect(docsReviewEnv({ server: "web" })).toBeUndefined();
		expect(docsReviewEnv({})).toBeUndefined();
	});
});
