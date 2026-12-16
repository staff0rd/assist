import { describe, expect, it } from "vitest";
import { makeSessionInfo } from "../../../../../test/mothers/makeSessionInfo";
import type { PrPreview, PreviewKind } from "../../../shared/SessionInfoBase";
import { attentionMessage } from "./attentionMessage";

const preview = (requestId: string, kind: PreviewKind): PrPreview => ({
	requestId,
	title: `${requestId} title`,
	body: "",
	prNumber: null,
	kind,
});

describe("attentionMessage", () => {
	it("names the newest decision over a newer show", () => {
		const session = makeSessionInfo({
			openPreviews: [preview("s", "show"), preview("q", "question")],
		});
		expect(attentionMessage(session)).toBe("q title");
	});

	it("names a show when no decision is open", () => {
		const session = makeSessionInfo({ openPreviews: [preview("s", "show")] });
		expect(attentionMessage(session)).toBe("s title");
	});

	it("falls back to the last assistant message", () => {
		const session = makeSessionInfo({
			openPreviews: [],
			lastAssistantMessage: "done",
		});
		expect(attentionMessage(session)).toBe("done");
	});
});
