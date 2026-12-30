// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, expect, it, vi } from "vitest";
import type { CloneBaseRepo } from "../../../../../../shared/CloneBaseRepo";
import type { HistoricalSession } from "../../../../types";
import type { NodeSelection } from "../../../../useNodeSelection";
import { NodeSelectionContext } from "../../../../useNodeSelectionContext";
import { RepoSelectionContext } from "../../../../useRepoSelectionContext";
import { useRepoSelection } from "../../useAppShell/useRepoSelection";
import { NewSessionDialog } from "./NewSessionDialog";
import { useNewSessionDraft } from "./useNewSessionDraft";

vi.mock("../../../../slashSuggestions/useSlashCommands", () => ({
	useSlashCommands: () => [],
}));

afterEach(() => {
	cleanup();
	localStorage.clear();
	vi.unstubAllGlobals();
});

const origin = "github.com/x/home";
const macClone = "/Users/me/git/home";
const forward = "C:/git/home";
const backslash = String.raw`C:\git\home`;

const windowsHistory: HistoricalSession[] = [
	{
		sessionId: "s",
		name: "s",
		project: "home",
		cwd: backslash,
		timestamp: "2026-01-01",
		repoGroup: { origin, clone: forward },
		node: "work-win",
	},
];
const macRepos: CloneBaseRepo[] = [{ cwd: macClone, origin }];
const nodeSelection: NodeSelection = {
	nodes: {
		local: "mac",
		links: [{ name: "work-win", url: "ws://win", state: "connected" }],
	},
	names: ["mac", "work-win"],
	visible: true,
	selected: "work-win",
	select: () => {},
};

function Dialog({
	cwd,
	onCreateHarness,
}: {
	cwd: string;
	onCreateHarness: () => void;
}) {
	const draft = useNewSessionDraft(0);
	const setCwd = draft?.setCwd;
	useEffect(() => setCwd?.(cwd), [setCwd, cwd]);
	return (
		draft && (
			<NewSessionDialog
				draft={draft}
				launchers={{
					onCreateDesign: vi.fn(),
					onCreateHarness,
					onCreateAssist: vi.fn(),
				}}
				onClose={vi.fn()}
			/>
		)
	);
}

function Host({
	history,
	...props
}: {
	history: HistoricalSession[];
	cwd: string;
	onCreateHarness: () => void;
}) {
	const selection = useRepoSelection(
		macClone,
		history,
		null,
		[],
		nodeSelection,
		macRepos,
	);
	return (
		<NodeSelectionContext.Provider value={nodeSelection}>
			<RepoSelectionContext.Provider value={selection}>
				<Dialog {...props} />
			</RepoSelectionContext.Provider>
		</NodeSelectionContext.Provider>
	);
}

function stubNode() {
	vi.stubGlobal(
		"fetch",
		vi.fn(async (path: string) => {
			const url = new URL(path, "http://localhost");
			const cwd = url.searchParams.get("cwd");
			if (url.pathname === "/api/new-session-defaults")
				return Response.json({ mode: cwd === backslash ? "prompt" : "draft" });
			if (url.pathname === "/api/repo-location")
				return Response.json({ cwd: backslash });
			return Response.json({});
		}),
	);
}

it.each([
	["a forward-slash path", forward, windowsHistory],
	["a backslash path", backslash, windowsHistory],
	["another machine's path", macClone, windowsHistory],
	["a clone only the node knows about", macClone, []],
])(
	"starts in the node's clone with its defaults from %s",
	async (_, cwd, history) => {
		stubNode();
		const onCreateHarness = vi.fn();
		render(
			<Host history={history} cwd={cwd} onCreateHarness={onCreateHarness} />,
		);

		const start = await screen.findByRole("button", { name: /Start session/ });
		await waitFor(() => expect(start).toHaveProperty("disabled", false));
		fireEvent.click(start);

		await waitFor(() =>
			expect(onCreateHarness).toHaveBeenCalledWith(
				"claude",
				"",
				backslash,
				"work-win",
			),
		);
	},
);
