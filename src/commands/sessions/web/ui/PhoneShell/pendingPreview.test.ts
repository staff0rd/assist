import { describe, expect, it } from "vitest";
import type { PrPreview, PreviewKind } from "../../../shared/SessionInfoBase";
import { pendingPreview } from "./pendingPreview";

const preview = (kind: PreviewKind): PrPreview => ({
	requestId: kind,
	title: kind,
	body: "",
	prNumber: null,
	kind,
});

describe("pendingPreview", () => {
	it("returns a selected non-question preview", () => {
		const pr = preview("backlog-item");
		expect(pendingPreview(pr)).toBe(pr);
	});

	it("returns a selected show", () => {
		const show = preview("show");
		expect(pendingPreview(show)).toBe(show);
	});

	it("leaves question, check and browser request previews to their native cards", () => {
		for (const kind of ["question", "check", "browser-request"] as const)
			expect(pendingPreview(preview(kind))).toBeUndefined();
	});

	it("returns nothing when no preview is selected", () => {
		expect(pendingPreview(undefined)).toBeUndefined();
	});
});
