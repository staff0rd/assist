// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../../test/mothers/makeSessionInfo";
import type { TranscriptMessage } from "../../../../types";
import { SdkTail } from "./SdkTail";
import { TranscriptPane } from "./TranscriptPane";

afterEach(cleanup);

const sent = "/compact keep the API notes";

function renderLive(messages: TranscriptMessage[]) {
	Element.prototype.scrollIntoView = vi.fn();
	const session = makeSessionInfo({
		id: "s1",
		sdk: true,
		status: "running",
		sdkPending: [sent],
	});
	render(
		<TranscriptPane
			messages={messages}
			loading={false}
			term=""
			tail={
				<SdkTail session={session} transcript={{ sessionId: "s1", messages }} />
			}
		/>,
	);
}

describe("a sent /compact in the live transcript", () => {
	it("shows as pending while the conversation is compacting", () => {
		renderLive([{ role: "assistant", text: "earlier reply" }]);

		expect(screen.getByText(sent)).toBeTruthy();
	});

	it("shows only the divider once recorded, even before the daemon clears it", () => {
		renderLive([
			{ role: "assistant", text: "earlier reply" },
			{ role: "compaction", text: "Summary" },
			{ role: "user", text: sent },
		]);

		expect(
			screen.getByRole("button", { name: "Conversation compacted" }),
		).toBeTruthy();
		expect(screen.queryByText(sent)).toBeNull();
	});
});
