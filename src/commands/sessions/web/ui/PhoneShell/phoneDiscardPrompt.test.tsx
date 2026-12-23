// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../test/mothers/makeSessionInfo";
import type { PrPreview } from "../../../shared/SessionInfoBase";
import {
	loadPersistedComments,
	savePersistedComments,
} from "../App/SessionContent/PrPreviewSlideInPane/PrPreviewPane/PersistedComment";
import { usePreviewCloseState } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PrPreviewSplit/PrPreviewSlideIn/TabbedPreviewPane/usePreviewCloseState";
import { useSessionPreviewTabs } from "../App/SessionContent/SessionArea/SessionPreviewSplit/PreviewTabs/useSessionPreviewTabs";
import { PreviewCloseContext } from "../App/SessionContent/usePreviewCloseContext";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import type { SessionSocket } from "../useSessionSocket";
import { PhoneSessionAsk } from "./PhoneSessionAsk";
import { PhoneSessionPills } from "./PhoneSessionPills";
import type { usePhoneSessionIo } from "./usePhoneSessionIo";

const ask: PrPreview = {
	requestId: "ask-1",
	title: "Plan",
	body: "Ship behind the flag",
	prNumber: null,
	kind: "ask",
};
const check: PrPreview = {
	...ask,
	requestId: "check-1",
	title: "Export works",
	body: JSON.stringify({ title: "Export works", steps: ["Look"] }),
	kind: "check",
};
const question: PrPreview = {
	...ask,
	requestId: "question-1",
	title: "Storage",
	body: JSON.stringify({
		questions: [
			{
				question: "Where?",
				header: "Storage",
				multiSelect: false,
				options: [
					{ label: "Disk", description: "Local" },
					{ label: "Bucket", description: "Remote" },
				],
			},
		],
	}),
	kind: "question",
};
const highLevel: PrPreview = {
	...ask,
	requestId: "hl-1",
	title: "Review",
	body: JSON.stringify({ checks: [] }),
	kind: "high-level-review",
};

const comment = { quote: "Ship", note: "when?", start: 0, end: 4 };
const closed = expect.objectContaining({ dismissed: true });

beforeEach(() => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => ({
			ok: true,
			status: 200,
			json: async () => ({ rules: [] }),
		})),
	);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	localStorage.clear();
});

function Body({
	previews,
	sessionId,
	socket,
}: {
	previews: PrPreview[];
	sessionId: string;
	socket: SessionSocket;
}) {
	const session = makeSessionInfo({ id: sessionId, openPreviews: previews });
	const tabbed = useSessionPreviewTabs(session);
	return (
		<>
			<PhoneSessionPills
				sessionId={sessionId}
				tabbed={tabbed}
				socket={socket}
			/>
			<PhoneSessionAsk
				session={session}
				selected={tabbed.preview ?? undefined}
				socket={socket}
				io={{} as ReturnType<typeof usePhoneSessionIo>}
				keyboardOpen={false}
			/>
		</>
	);
}

function Screen(props: Parameters<typeof Body>[0]) {
	return (
		<PreviewCloseContext.Provider value={usePreviewCloseState()}>
			<Body {...props} />
		</PreviewCloseContext.Provider>
	);
}

let sessionCount = 0;

function open(...previews: PrPreview[]) {
	sessionCount += 1;
	const sessionId = `phone-discard-${sessionCount}`;
	const sendPrDecision = vi.fn(() => true);
	render(
		<ThemeProvider theme={createDesignTheme("dark", "touch")}>
			<Screen
				previews={previews}
				sessionId={sessionId}
				socket={{ sendPrDecision } as unknown as SessionSocket}
			/>
		</ThemeProvider>,
	);
	return {
		sendPrDecision,
		expectClosed: (requestId: string) =>
			expect(sendPrDecision).toHaveBeenCalledExactlyOnceWith(
				sessionId,
				requestId,
				"reject",
				closed,
			),
	};
}

const press = (name: string) =>
	fireEvent.click(screen.getByRole("button", { name }));
const closeFromCard = () => press("Close without deciding");
const prompt = () => screen.queryByText(/^Close and discard/)?.textContent;
const typeNote = (value: string) =>
	fireEvent.change(screen.getByRole("textbox", { name: "Note" }), {
		target: { value },
	});

describe("phone discard prompt", () => {
	it("asks before discarding queued comments, then drops them", () => {
		savePersistedComments("ask-1", [comment, { ...comment, note: "how?" }]);
		const { sendPrDecision, expectClosed } = open(ask);

		closeFromCard();
		expect(prompt()).toBe("Close and discard 2 comments?");
		press("Keep open");
		expect(prompt()).toBeUndefined();
		expect(sendPrDecision).not.toHaveBeenCalled();
		expect(loadPersistedComments("ask-1")).toHaveLength(2);

		closeFromCard();
		press("Discard and close");
		expectClosed("ask-1");
		expect(loadPersistedComments("ask-1")).toEqual([]);
	});

	it("keeps the comments when the close could not be sent", () => {
		savePersistedComments("ask-1", [comment]);
		open(ask).sendPrDecision.mockReturnValue(false);

		closeFromCard();
		press("Discard and close");

		expect(loadPersistedComments("ask-1")).toHaveLength(1);
	});

	it("asks for a reject reason typed in the review sheet", async () => {
		const { sendPrDecision } = open(ask);
		press("Review");
		fireEvent.change(
			within(screen.getByTestId("phone-review-sheet")).getByPlaceholderText(
				"Optional",
			),
			{ target: { value: "Too soon" } },
		);
		press("Back");
		await waitFor(() =>
			expect(screen.queryByTestId("phone-review-sheet")).toBeNull(),
		);

		closeFromCard();

		expect(prompt()).toBe("Close and discard your reason?");
		expect(sendPrDecision).not.toHaveBeenCalled();
	});

	it("asks for a typed check note but not for a blank one", () => {
		const { expectClosed } = open(check);

		typeNote("it failed");
		closeFromCard();
		expect(prompt()).toBe("Close and discard your note?");
		press("Keep open");

		typeNote("  ");
		closeFromCard();
		expect(prompt()).toBeUndefined();
		expectClosed("check-1");
	});

	it("asks for a typed question answer", () => {
		const { sendPrDecision } = open(question);

		fireEvent.click(screen.getByRole("radio", { name: /Other/ }));
		fireEvent.change(
			screen.getByRole("textbox", { name: "Other answer for Storage" }),
			{ target: { value: "Tape" } },
		);
		closeFromCard();

		expect(prompt()).toBe("Close and discard your typed answer?");
		expect(sendPrDecision).not.toHaveBeenCalled();
	});

	it.each([
		["ask", ask],
		["question", question],
		["check", check],
		["high-level review", highLevel],
	])("closes an untouched %s at once", (_, preview) => {
		const { expectClosed } = open(preview);
		closeFromCard();
		expect(prompt()).toBeUndefined();
		expectClosed(preview.requestId);
	});
});

describe("phone discard prompt from a pill", () => {
	it("selects a background preview with comments and asks on its card", () => {
		savePersistedComments("ask-1", [comment]);
		const { sendPrDecision } = open(check, ask);

		press("Close Plan");

		expect(prompt()).toBe("Close and discard 1 comment?");
		expect(
			screen.getByRole("tab", { name: /Plan/ }).getAttribute("aria-selected"),
		).toBe("true");
		expect(sendPrDecision).not.toHaveBeenCalled();
	});

	it("closes a background preview at once when it has nothing unsent", () => {
		const { expectClosed } = open(check, ask);
		typeNote("still typing");

		press("Close Plan");

		expect(prompt()).toBeUndefined();
		expectClosed("ask-1");
	});
});
