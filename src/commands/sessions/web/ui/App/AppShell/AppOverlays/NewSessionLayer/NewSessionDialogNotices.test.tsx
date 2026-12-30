// @vitest-environment jsdom
import { act, cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { HarnessKind } from "../../../../../../../../shared/harnesses";
import { renderWithTheme } from "../../../../../../../../test/renderWithTheme";
import { NodeSelectionContext } from "../../../../useNodeSelectionContext";
import { RepoSelectionContext } from "../../../../useRepoSelectionContext";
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

const macClone = "/Users/me/git/home";
const untrusted = {
	available: false,
	reasons: [
		{
			capability: "intercept.command",
			reason: "assist's codex-hook is installed but not trusted in Codex",
			remediation: "run `assist sync` to trust the hook",
		},
	],
};
const claudeOnly = {
	features: {
		session: { "claude-sdk": { available: true }, "codex-sdk": untrusted },
	},
};
const bothHarnesses = {
	features: {
		session: {
			"claude-sdk": { available: true },
			"codex-sdk": { available: true },
		},
	},
};

type Setup = {
	node?: string;
	origin?: string;
	pin?: string;
	reposLoading?: boolean;
	harness?: HarnessKind;
	location?: () => Promise<Response>;
	capabilities?: Record<string, () => Promise<Response>>;
};

function Dialog({ harness }: { harness: HarnessKind }) {
	const draft = useNewSessionDraft(0, () => ({
		mode: "prompt",
		harnesses: { prompt: harness },
		pending: false,
	}));
	return (
		draft && (
			<NewSessionDialog
				draft={draft}
				launchers={{
					onCreateDesign: vi.fn(),
					onCreateHarness: vi.fn(),
					onCreateAssist: vi.fn(),
				}}
				onClose={vi.fn()}
			/>
		)
	);
}

function dialogOn({
	node = "work-win",
	origin,
	pin,
	reposLoading,
	harness = "claude-sdk",
}: Setup) {
	return (
		<NodeSelectionContext.Provider
			value={{
				nodes: {
					local: "mac",
					links: [{ name: "work-win", url: "ws://win", state: "connected" }],
				},
				names: ["mac", "work-win"],
				visible: true,
				selected: node,
				select: () => {},
			}}
		>
			<RepoSelectionContext.Provider
				value={{
					repos: [macClone],
					selectedCwd: macClone,
					worktreeCwd: macClone,
					setSelectedCwd: () => {},
					cloneOn: (cwd, on) => (on === "mac" ? cwd : undefined),
					originOf: () => origin,
					pinOf: () => pin,
					reposLoading,
				}}
			>
				<Dialog harness={harness} />
			</RepoSelectionContext.Provider>
		</NodeSelectionContext.Provider>
	);
}

async function renderDialog(setup: Setup) {
	vi.stubGlobal(
		"fetch",
		vi.fn(async (path: string) => {
			const url = new URL(path, "http://localhost");
			if (url.pathname === "/api/repo-location" && setup.location)
				return setup.location();
			if (url.pathname === "/api/harness") {
				const answer =
					setup.capabilities?.[url.searchParams.get("node") ?? "mac"];
				if (answer) return answer();
			}
			return Response.json({});
		}),
	);
	const { rerender } = renderWithTheme(dialogOn(setup));
	await act(async () => {});
	return {
		moveTo: async (node: string) => {
			rerender(dialogOn({ ...setup, node }));
			await act(async () => {});
		},
	};
}

function deferredResponse() {
	let resolve: (response: Response) => void = () => {};
	const promise = new Promise<Response>((settle) => {
		resolve = settle;
	});
	return { promise, resolve };
}

const startButton = () => screen.getByRole("button", { name: /Start session/ });
const notFound =
	"Can't start: no clone of home was found on work-win. Pick another node or repo.";

describe("the clone notice", () => {
	it("says it is looking until the node answers, then that nothing was found", async () => {
		const answer = deferredResponse();
		await renderDialog({
			origin: "github.com/x/home",
			location: () => answer.promise,
		});

		expect(screen.getByRole("status").textContent).toBe(
			"Looking for home on work-win…",
		);
		expect(screen.queryByRole("alert")).toBeNull();
		expect(startButton()).toHaveProperty("disabled", true);

		await act(async () => answer.resolve(Response.json({})));

		expect(screen.getByRole("alert").textContent).toBe(notFound);
		expect(screen.queryByText(/Looking for/)).toBeNull();
		expect(startButton()).toHaveProperty("disabled", true);
	});

	it("does not wait on a lookup for a repo with no origin", async () => {
		await renderDialog({});

		expect(screen.getByRole("alert").textContent).toBe(notFound);
	});

	it("says it is looking for an unknown repo until session history arrives", async () => {
		await renderDialog({ reposLoading: true });

		expect(screen.getByRole("status").textContent).toBe(
			"Looking for home on work-win…",
		);
		expect(screen.queryByRole("alert")).toBeNull();
		expect(startButton()).toHaveProperty("disabled", true);
	});

	it("does not suggest another node for a pinned repo", async () => {
		await renderDialog({ pin: "work-win" });

		expect(screen.getByRole("alert").textContent).toBe(
			"Can't start: no clone of home was found on work-win. Pick another repo.",
		);
	});

	it("is not shown when the repo is cloned on the node", async () => {
		await renderDialog({ node: "mac" });

		expect(screen.queryByRole("alert")).toBeNull();
		expect(screen.queryByRole("status")).toBeNull();
		expect(startButton()).toHaveProperty("disabled", false);
	});
});

describe("the harness notice", () => {
	const swapped = /^Codex \(SDK\) isn't available on/;

	it("names both harnesses and gives the node's reason", async () => {
		await renderDialog({
			node: "mac",
			harness: "codex-sdk",
			capabilities: { mac: async () => Response.json(claudeOnly) },
		});

		const notice = screen.getByRole("status");
		expect(notice.textContent).toBe(
			"Codex (SDK) isn't available on mac. This session will use Claude (SDK)." +
				"Why" +
				"assist's codex-hook is installed but not trusted in Codex. Run assist sync to trust the hook.",
		);
		expect(notice.querySelector("code")?.textContent).toBe("assist sync");
		expect(startButton()).toHaveProperty("disabled", false);
	});

	it("is not shown when the node can run the wanted harness", async () => {
		await renderDialog({
			node: "mac",
			harness: "codex-sdk",
			capabilities: { mac: async () => Response.json(bothHarnesses) },
		});

		expect(screen.queryByText(swapped)).toBeNull();
	});

	it("never blames a node for another node's answer", async () => {
		const answer = deferredResponse();
		const { moveTo } = await renderDialog({
			node: "mac",
			harness: "codex-sdk",
			capabilities: {
				mac: async () => Response.json(claudeOnly),
				"work-win": () => answer.promise,
			},
		});
		expect(screen.getByText(swapped)).toBeTruthy();

		await moveTo("work-win");
		expect(screen.queryByText(swapped)).toBeNull();

		await act(async () => answer.resolve(Response.json(bothHarnesses)));
		expect(screen.queryByText(swapped)).toBeNull();
	});
});
