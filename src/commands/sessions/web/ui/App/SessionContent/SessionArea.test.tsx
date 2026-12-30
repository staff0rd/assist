// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../../shared/SessionInfoBase";
import { makeSessionInfo } from "../../../../../../test/mothers/makeSessionInfo";
import { SessionArea } from "./SessionArea";
import type { SessionInfo, SessionListHandlers } from "../../types";
import { DiffPanelsProvider, useDiffPanels } from "../useDiffPanels";
import { StarredSessionsProvider } from "../useStarredSessions";

// The real terminal pane wires up xterm, which cannot run in jsdom; stub it so
// the test can focus on the loading overlay behaviour.
vi.mock("./SessionArea/TerminalArea/TerminalPanes/TerminalPane", () => ({
	TerminalPane: ({ sessionId }: { sessionId: string }) => (
		<div data-testid={`pane-${sessionId}`} />
	),
}));

vi.mock("./PrPreviewSlideInPane/PrPreviewPane", () => ({
	PrPreviewPane: () => <div data-testid="preview-pane" />,
}));

vi.mock("../DiffContent", () => ({
	DiffContent: ({
		mode,
		onToggleMode,
	}: {
		mode?: string;
		onToggleMode?: () => void;
	}) => (
		<div data-testid="diff" data-mode={mode}>
			<button type="button" onClick={onToggleMode}>
				toggle mode
			</button>
		</div>
	),
}));

afterEach(() => {
	cleanup();
});

const sessions = [
	makeSessionInfo({ id: "1", status: "running" }),
	makeSessionInfo({ id: "2", status: "running" }),
];

function area(
	activeId: string | null,
	initialized: Set<string>,
	list: SessionInfo[] = sessions,
) {
	return (
		<StarredSessionsProvider sessions={[]} setSessionStarred={() => {}}>
			<DiffPanelsProvider sessionIds={[]} onActivateSession={() => {}}>
				<SessionArea
					sessions={list}
					activeId={activeId}
					initialized={initialized}
					onOutput={() => () => {}}
					sendInput={() => {}}
					sendResize={() => {}}
					lifecycle={{
						onRetry: () => {},
						onRestart: () => {},
						onDismiss: () => {},
						onSetAutoApprove: () => {},
						onSetAutoAdvance: () => {},
						onSetYolo: () => {},
					}}
					viewingTranscriptSessionId={null}
					transcript={null}
					liveTranscripts={{}}
					sendPrDecision={() => true}
					fetchSessionTranscript={() => {}}
					interruptSession={() => {}}
				/>
			</DiffPanelsProvider>
		</StarredSessionsProvider>
	);
}

function renderArea(...args: Parameters<typeof area>) {
	return render(area(...args));
}

describe("SessionArea loading state", () => {
	it("shows a loading indicator for an active session that has not initialized", () => {
		renderArea("2", new Set(["1"]));
		expect(screen.getByText("Starting session…")).toBeTruthy();
	});

	it("hides the loading indicator once the active session has initialized", () => {
		renderArea("2", new Set(["1", "2"]));
		expect(screen.queryByText("Starting session…")).toBeNull();
	});

	it("does not show a loading indicator when there is no active session", () => {
		renderArea(null, new Set());
		expect(screen.queryByText("Starting session…")).toBeNull();
	});

	it("does not show a loading indicator for a stopped session with no process", () => {
		renderArea("3", new Set(), [
			makeSessionInfo({
				id: "3",
				status: "stopped",
				undurable: { reason: "uncommitted changes" },
			}),
		]);
		expect(screen.queryByText("Starting session…")).toBeNull();
	});

	it("says a closing session with no output is closing, not starting", () => {
		renderArea("3", new Set(), [makeSessionInfo({ id: "3", closing: true })]);
		expect(screen.getByText("Closing session…")).toBeTruthy();
		expect(screen.getByRole("progressbar")).toBeTruthy();
		expect(screen.queryByText("Starting session…")).toBeNull();
	});

	it("says a session closed while seeding is closing, without the install output", () => {
		renderArea("3", new Set(), [
			makeSessionInfo({
				id: "3",
				closing: true,
				seeding: "Installing dependencies…",
				seedingInstall: { startedAt: Date.now(), lines: [] },
			}),
		]);
		expect(screen.getByText("Closing session…")).toBeTruthy();
		expect(screen.queryByText("Installing dependencies…")).toBeNull();
		expect(screen.queryByLabelText("Startup output")).toBeNull();
	});

	it.each(["stopped", "error", "done"] as const)(
		"says a %s session with no output is closing while it is dismissed",
		(status) => {
			renderArea("3", new Set(), [
				makeSessionInfo({ id: "3", status, closing: true }),
			]);
			expect(screen.getByText("Closing session…")).toBeTruthy();
		},
	);

	it("leaves a closing session's terminal output uncovered", () => {
		renderArea("3", new Set(["3"]), [
			makeSessionInfo({ id: "3", closing: true }),
		]);
		expect(screen.queryByText("Closing session…")).toBeNull();
	});

	it("names the seeding step for a session held for its worktree", () => {
		renderArea("3", new Set(), [
			makeSessionInfo({
				id: "3",
				seeding: "Installing dependencies in member-app…",
			}),
		]);
		expect(
			screen.getByText("Installing dependencies in member-app…"),
		).toBeTruthy();
		expect(screen.getByRole("progressbar")).toBeTruthy();
		expect(screen.queryByLabelText("Startup output")).toBeNull();
	});

	it("shows the running install's output and time over a held terminal", () => {
		renderArea("3", new Set(), [
			makeSessionInfo({
				id: "3",
				seeding: "Installing dependencies in the repo root…",
				seedingInstall: {
					startedAt: Date.now() - 5_000,
					lines: [{ stream: "stderr", text: "WARN deprecated" }],
				},
			}),
		]);
		expect(
			screen.getByText("Installing dependencies in the repo root…"),
		).toBeTruthy();
		expect(screen.getByLabelText("Startup time").textContent).toBe("5s");
		expect(screen.queryByRole("progressbar")).toBeNull();
		expect(screen.getByLabelText("Startup output").textContent).toBe(
			"WARN deprecated",
		);
	});

	it("reveals the terminal once the install ends and the agent starts", () => {
		const { rerender } = renderArea("3", new Set(), [
			makeSessionInfo({
				id: "3",
				seeding: "Installing dependencies…",
				seedingInstall: { startedAt: Date.now(), lines: [] },
			}),
		]);
		expect(screen.getByLabelText("Startup output")).toBeTruthy();
		rerender(area("3", new Set(["3"]), [makeSessionInfo({ id: "3" })]));
		expect(screen.queryByLabelText("Startup output")).toBeNull();
		expect(screen.getByTestId("pane-3")).toBeTruthy();
	});
});

describe("SessionArea transcript view", () => {
	it("renders the transcript instead of terminals when one is being viewed", () => {
		render(
			<SessionArea
				sessions={sessions}
				activeId="1"
				initialized={new Set(["1"])}
				onOutput={() => () => {}}
				sendInput={() => {}}
				sendResize={() => {}}
				viewingTranscriptSessionId="abc"
				liveTranscripts={{}}
				sendPrDecision={() => true}
				fetchSessionTranscript={() => {}}
				interruptSession={() => {}}
				lifecycle={{
					onRetry: () => {},
					onRestart: () => {},
					onDismiss: () => {},
					onSetAutoApprove: () => {},
					onSetAutoAdvance: () => {},
					onSetYolo: () => {},
				}}
				transcript={{
					sessionId: "abc",
					messages: [
						{ role: "user", text: "hello there" },
						{ role: "tool", tool: "Read", target: "/tmp/x.ts" },
						{ role: "assistant", text: "done" },
					],
				}}
			/>,
		);
		expect(screen.getByText("hello there")).toBeTruthy();
		expect(screen.getByText("x.ts")).toBeTruthy();
		expect(screen.getByText("done")).toBeTruthy();
		expect(screen.queryByTestId("pane-1")).toBeNull();
	});

	it("shows a spinner until the transcript for the viewed session arrives", () => {
		render(
			<SessionArea
				sessions={sessions}
				activeId="1"
				initialized={new Set(["1"])}
				onOutput={() => () => {}}
				sendInput={() => {}}
				sendResize={() => {}}
				viewingTranscriptSessionId="abc"
				liveTranscripts={{}}
				sendPrDecision={() => true}
				fetchSessionTranscript={() => {}}
				interruptSession={() => {}}
				lifecycle={{
					onRetry: () => {},
					onRestart: () => {},
					onDismiss: () => {},
					onSetAutoApprove: () => {},
					onSetAutoAdvance: () => {},
					onSetYolo: () => {},
				}}
				transcript={null}
			/>,
		);
		expect(screen.queryByText("No transcript available")).toBeNull();
		expect(screen.queryByTestId("pane-1")).toBeNull();
	});
});

const bar = {
	id: "1",
	status: "running",
	runningMs: 5_000,
	runningSince: null,
	subtitle: "first subtitle",
} satisfies Partial<SessionInfo>;

const pendingPreview: PrPreview = {
	requestId: "req-1",
	title: "a preview",
	body: "body",
	prNumber: null,
};

function OpenDiffButton({ sessionId }: { sessionId: string }) {
	const { togglePanel } = useDiffPanels();
	return (
		<button
			type="button"
			onClick={() => togglePanel(sessionId, { cwd: "/repo", scope: "all" })}
		>
			open diff
		</button>
	);
}

function renderWithTopBar(
	list: SessionInfo[],
	activeId: string,
	{
		lifecycle = {},
		viewingTranscriptSessionId = null,
	}: {
		lifecycle?: Partial<SessionListHandlers>;
		viewingTranscriptSessionId?: string | null;
	} = {},
) {
	render(
		<StarredSessionsProvider sessions={[]} setSessionStarred={() => {}}>
			<DiffPanelsProvider
				sessionIds={list.map((s) => s.id)}
				onActivateSession={() => {}}
			>
				<OpenDiffButton sessionId={activeId} />
				<SessionArea
					sessions={list}
					activeId={activeId}
					initialized={new Set(list.map((s) => s.id))}
					onOutput={() => () => {}}
					sendInput={vi.fn()}
					sendResize={vi.fn()}
					viewingTranscriptSessionId={viewingTranscriptSessionId}
					transcript={null}
					liveTranscripts={{}}
					sendPrDecision={vi.fn()}
					fetchSessionTranscript={() => {}}
					interruptSession={() => {}}
					lifecycle={{
						onRetry: vi.fn(),
						onRestart: vi.fn(),
						onDismiss: vi.fn(),
						onSetAutoApprove: vi.fn(),
						onSetAutoAdvance: vi.fn(),
						onSetYolo: vi.fn(),
						...lifecycle,
					}}
				/>
			</DiffPanelsProvider>
		</StarredSessionsProvider>,
	);
}

function nearestAncestorOfTerminalAndPreview(): HTMLElement {
	const terminal = screen.getByTestId("pane-1");
	let node = screen.getByTestId("preview-pane").parentElement;
	while (node && !node.contains(terminal)) node = node.parentElement;
	if (node === null) throw new Error("terminal and preview share no ancestor");
	return node;
}

describe("SessionArea top bar", () => {
	it("shows the active session's phase and elapsed", () => {
		renderWithTopBar([makeSessionInfo(bar)], "1");

		expect(screen.getByText("first subtitle")).toBeTruthy();
		expect(screen.getByText("5s")).toBeTruthy();
	});

	it("renders no top bar when no session is active", () => {
		renderWithTopBar([makeSessionInfo(bar)], "other");

		expect(screen.queryByText("first subtitle")).toBeNull();
	});

	it("renders no top bar in the transcript view", () => {
		renderWithTopBar([makeSessionInfo(bar)], "1", {
			viewingTranscriptSessionId: "abc",
		});

		expect(screen.queryByText("first subtitle")).toBeNull();
		expect(
			screen.queryByTitle("Restart session 1 (Shift skips confirmation)"),
		).toBeNull();
	});

	it("follows the active session when it changes", () => {
		const list = [
			makeSessionInfo(bar),
			makeSessionInfo({
				...bar,
				id: "2",
				subtitle: "second subtitle",
				runningMs: 65_000,
			}),
		];
		renderWithTopBar(list, "2");

		expect(screen.getByText("second subtitle")).toBeTruthy();
		expect(screen.getByText("1m 5s")).toBeTruthy();
		expect(screen.queryByText("first subtitle")).toBeNull();
	});

	it("sits above the split rather than inside it when a preview is open", () => {
		renderWithTopBar(
			[makeSessionInfo({ ...bar, pendingPrPreview: pendingPreview })],
			"1",
		);

		const split = nearestAncestorOfTerminalAndPreview();
		const caption = screen.getByText("first subtitle");

		expect(split.contains(caption)).toBe(false);
		expect(
			caption.compareDocumentPosition(split) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});
});

describe("SessionArea last message", () => {
	it("shows the active session's last prompt beside the bar", () => {
		renderWithTopBar(
			[makeSessionInfo({ ...bar, lastUserMessage: "fix the failing test" })],
			"1",
		);

		expect(screen.getByTestId("session-last-message").textContent).toBe(
			"fix the failing test",
		);
	});

	it("collapses a multi-line prompt onto one line", () => {
		renderWithTopBar(
			[
				makeSessionInfo({
					...bar,
					lastUserMessage: "first line\n\nsecond line",
				}),
			],
			"1",
		);

		expect(screen.getByTestId("session-last-message").textContent).toBe(
			"first line second line",
		);
	});

	it("renders nothing when the session has no prompt yet", () => {
		renderWithTopBar([makeSessionInfo(bar)], "1");

		expect(screen.queryByTestId("session-last-message")).toBeNull();
	});
});

function terminalColumn(): HTMLElement {
	const diff = screen.getByTestId("diff");
	let column = screen.getByTestId("pane-1");
	while (column.parentElement && !column.parentElement.contains(diff))
		column = column.parentElement;
	return column;
}

function openDiff() {
	fireEvent.click(screen.getByRole("button", { name: "open diff" }));
}

describe("SessionArea last message beside the diff panel", () => {
	it("stays within the terminal column so the diff toolbar keeps its controls", () => {
		renderWithTopBar(
			[makeSessionInfo({ ...bar, lastUserMessage: "fix the failing test" })],
			"1",
		);

		openDiff();

		const column = terminalColumn();
		expect(column.contains(screen.getByTestId("session-last-message"))).toBe(
			true,
		);
		expect(column.contains(screen.getByTestId("diff"))).toBe(false);
	});

	it("goes away with the terminal when the diff fills the area", () => {
		renderWithTopBar(
			[makeSessionInfo({ ...bar, lastUserMessage: "fix the failing test" })],
			"1",
		);

		openDiff();
		fireEvent.click(screen.getByRole("button", { name: "toggle mode" }));

		const column = terminalColumn();
		expect(column.contains(screen.getByTestId("session-last-message"))).toBe(
			true,
		);
		expect(getComputedStyle(column).width).toBe("0%");
	});

	it("hugs the left edge of the terminal, away from every right-hand panel", () => {
		renderWithTopBar(
			[makeSessionInfo({ ...bar, lastUserMessage: "fix the failing test" })],
			"1",
		);

		openDiff();

		const readout = screen.getByTestId("session-last-message");
		expect(getComputedStyle(readout).top).toBe("18px");
		expect(getComputedStyle(readout).left).toBe("18px");
		expect(getComputedStyle(readout).right).toBe("auto");
	});
});

describe("SessionArea top bar actions", () => {
	it("restarts the active session", () => {
		const onRestart = vi.fn();
		renderWithTopBar(
			[makeSessionInfo(bar), makeSessionInfo({ ...bar, id: "2" })],
			"2",
			{ lifecycle: { onRestart } },
		);

		fireEvent.click(
			screen.getByTitle("Restart session 2 (Shift skips confirmation)"),
		);
		fireEvent.click(screen.getByRole("button", { name: "Restart" }));

		expect(onRestart).toHaveBeenCalledWith("2");
	});

	it("retries the active session", () => {
		const onRetry = vi.fn();
		renderWithTopBar([makeSessionInfo({ ...bar, commandType: "run" })], "1", {
			lifecycle: { onRetry },
		});

		fireEvent.click(screen.getByRole("button", { name: "Retry session 1" }));

		expect(onRetry).toHaveBeenCalledWith("1", undefined);
	});

	it("retries an active server session with replace on shift+click", () => {
		const onRetry = vi.fn();
		renderWithTopBar(
			[makeSessionInfo({ ...bar, commandType: "run", server: true })],
			"1",
			{ lifecycle: { onRetry } },
		);

		fireEvent.click(screen.getByRole("button", { name: /^Retry session 1/ }), {
			shiftKey: true,
		});

		expect(onRetry).toHaveBeenCalledWith("1", true);
	});

	it("offers no retry on a session that cannot be retried", () => {
		renderWithTopBar([makeSessionInfo(bar)], "1");

		expect(screen.queryByTitle("Retry session 1")).toBeNull();
	});

	it("advances the active session's continue switch", () => {
		const onSetAutoAdvance = vi.fn();
		const backlog = (id: string) =>
			makeSessionInfo({
				...bar,
				id,
				activity: { kind: "backlog", startedAt: 0, phase: 1, totalPhases: 3 },
			});
		renderWithTopBar([backlog("1"), backlog("2")], "2", {
			lifecycle: { onSetAutoAdvance },
		});

		fireEvent.click(screen.getByRole("switch", { name: "Continue" }));

		expect(onSetAutoAdvance).toHaveBeenCalledWith("2", false);
	});

	it("dismisses the active session from the bar", () => {
		const onDismiss = vi.fn();
		renderWithTopBar([makeSessionInfo({ ...bar, status: "done" })], "1", {
			lifecycle: { onDismiss },
		});

		fireEvent.click(
			screen.getByTitle("Dismiss session 1 (Shift skips confirmation)"),
		);

		expect(onDismiss).toHaveBeenCalledWith("1", undefined);
	});
});
