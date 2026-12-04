import { describe, expect, it } from "vitest";
import { claudeConversationReader as reader } from "./claudeConversationReader";

const prompt = (uuid: string, parentUuid: string | null, text: string) => ({
	type: "user",
	uuid,
	parentUuid,
	message: { role: "user", content: text },
});
const attachment = (uuid: string, parentUuid: string | null) => ({
	type: "attachment",
	uuid,
	parentUuid,
	attachment: { type: "hook_additional_context" },
});
const reply = (uuid: string, parentUuid: string, text: string) => ({
	type: "assistant",
	uuid,
	parentUuid,
	message: { role: "assistant", content: [{ type: "text", text }] },
});

const entries = [
	attachment("a1", null),
	prompt("u1", "a1", "first"),
	reply("r1", "u1", "one"),
	{
		type: "system",
		subtype: "stop_hook_summary",
		uuid: "s1",
		parentUuid: "r1",
	},
	attachment("a2", "s1"),
	attachment("a3", "a2"),
	prompt("u2", "a3", "second"),
	reply("r2", "u2", "two"),
	prompt("u3", "r2", "third"),
];

describe("claude rewind points", () => {
	const users = reader
		.events(entries)
		.filter((event) => event.kind === "message" && event.role === "user");

	it("carries each prompt's entry uuid", () => {
		expect(users.map((event) => "uuid" in event && event.uuid)).toEqual([
			"u1",
			"u2",
			"u3",
		]);
	});

	it("rewinds to the nearest ancestor before the prompt's own attachments", () => {
		expect(users.map((event) => "rewindTo" in event && event.rewindTo)).toEqual(
			[false, "s1", "r2"],
		);
	});

	it("leaves assistant replies without rewind ids", () => {
		const replies = reader
			.events(entries)
			.filter(
				(event) => event.kind === "message" && event.role === "assistant",
			);
		expect(replies.every((event) => !("uuid" in event))).toBe(true);
	});
});
