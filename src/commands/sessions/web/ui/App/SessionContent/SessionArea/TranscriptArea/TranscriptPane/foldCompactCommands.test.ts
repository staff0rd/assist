import { describe, expect, it } from "vitest";
import type { TranscriptMessage } from "../../../../../types";
import { foldCompactCommands } from "./foldCompactCommands";

const user = (text: string): TranscriptMessage => ({ role: "user", text });
const summary: TranscriptMessage = { role: "compaction", text: "Summary" };
const reply: TranscriptMessage = { role: "assistant", text: "done" };

describe("foldCompactCommands", () => {
	it.each(["/compact", "/compact keep the API notes", "/compact\nkeep it"])(
		"drops %j directly after a summary",
		(command) => {
			expect(
				foldCompactCommands([reply, summary, user(command), user("next")]),
			).toEqual([reply, summary, user("next")]);
		},
	);

	it("keeps a /compact with no summary before it", () => {
		const messages = [user("/compact"), reply, user("/compact")];

		expect(foldCompactCommands(messages)).toEqual(messages);
	});

	it("keeps a /compact sent later in the conversation than the summary", () => {
		const messages = [summary, reply, user("/compact")];

		expect(foldCompactCommands(messages)).toEqual(messages);
	});

	it("folds only one /compact into each summary", () => {
		expect(
			foldCompactCommands([summary, user("/compact"), user("/compact")]),
		).toEqual([summary, user("/compact")]);
	});

	it.each(["carry on", "/compactor", "why did /compact run?"])(
		"keeps the ordinary message %j after a context-full summary",
		(text) => {
			const messages = [summary, user(text)];

			expect(foldCompactCommands(messages)).toEqual(messages);
		},
	);
});
