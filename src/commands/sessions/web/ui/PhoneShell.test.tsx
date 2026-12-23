// @vitest-environment jsdom
import Dialog from "@mui/material/Dialog";
import { ThemeProvider } from "@mui/material/styles";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import { type Location, MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../test/mothers/makeSessionInfo";
import { createDesignTheme } from "./designSystem/createDesignTheme";
import { PhoneShell } from "./PhoneShell";
import { PhoneMoreButton } from "./PhoneShell/PhoneActions/PhoneMoreButton";
import { PhoneBackButton } from "./PhoneShell/PhoneBackButton";
import { canStartSwipeBack } from "./PhoneShell/PhoneNavStack/canStartSwipeBack";
import type { SessionSocket } from "./useSessionSocket";
import { useSwitchRequest } from "./useSessionSocket/useWsConnection/useSwitchRequest";

const sessions = [
	makeSessionInfo({ id: "s1", title: "First" }),
	makeSessionInfo({ id: "node:2", title: "Second" }),
];

let requestSwitch: (id: string) => void;

vi.mock("./useSessionSocket", () => ({
	useSessionSocket: () => {
		const switching = useSwitchRequest();
		requestSwitch = switching.setSwitchRequest;
		return {
			...switching,
			sessions,
			history: [],
			sessionsLoaded: true,
			reconnecting: false,
			nodes: { local: "mac", links: [] },
			nodeSelection: { names: [], visible: false },
			setStarred: () => {},
			requestHistory: () => {},
		} as unknown as SessionSocket;
	},
}));

vi.mock("./App/useStarredSessions/loadStarredKeys", () => ({
	backlogCwds: () => [],
	loadStarredKeys: async () => new Set<string>(),
}));

function SessionPage({ id }: { id: string }) {
	const session = sessions.find((s) => s.id === id);
	return (
		<>
			<PhoneBackButton />
			<h1>{session?.title}</h1>
			{session && <PhoneMoreButton session={session} />}
			{id === "s1" && (
				<Dialog open={sheet.open}>
					<input aria-label="Review note" />
				</Dialog>
			)}
		</>
	);
}

const sheet = vi.hoisted(() => ({ open: false }));

vi.mock("./PhoneShell/PhoneRoutes", () => ({
	PhoneRoutes: ({
		location,
		onNewSession,
	}: {
		location: Location;
		onNewSession: () => void;
	}) => (
		<Routes location={location}>
			<Route
				path="/"
				element={
					<>
						<h1>Sessions list</h1>
						<button type="button" onClick={onNewSession}>
							New
						</button>
					</>
				}
			/>
			<Route path="/backlog" element={<h1>Backlog list</h1>} />
			<Route
				path="/session/:id"
				element={
					<SessionPage id={decodeURIComponent(location.pathname.slice(9))} />
				}
			/>
		</Routes>
	),
}));

beforeEach(() => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () => ({ ok: true, status: 200, json: async () => ({}) })),
	);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
	localStorage.clear();
	sheet.open = false;
});

function renderAt(...entries: string[]) {
	render(
		<ThemeProvider theme={createDesignTheme("dark", "touch")}>
			<MemoryRouter initialEntries={entries}>
				<PhoneShell />
			</MemoryRouter>
		</ThemeProvider>,
	);
}

const switchTo = (id: string) => act(async () => requestSwitch(id));

const currentPage = () =>
	[...document.querySelectorAll("h1")].find((h) => !h.closest("[inert]"))
		?.textContent;

const back = (label: string) =>
	fireEvent.click(
		screen
			.getAllByRole("button", { name: `Back to ${label}`, hidden: true })
			.find((button) => !button.closest("[inert]")) as HTMLElement,
	);

describe("PhoneShell session switch", () => {
	it("opens the session from the list, and Back returns to the list", async () => {
		renderAt("/");
		await switchTo("node:2");
		expect(currentPage()).toBe("Second");
		back("Sessions");
		expect(currentPage()).toBe("Sessions list");
	});

	it("opens the session from another session, and Back retraces to the list", async () => {
		renderAt("/");
		await switchTo("s1");
		await switchTo("node:2");
		expect(currentPage()).toBe("Second");
		back("First");
		expect(currentPage()).toBe("First");
		back("Sessions");
		expect(currentPage()).toBe("Sessions list");
	});

	it("opens the session from another tab, and Back returns to that tab", async () => {
		renderAt("/backlog");
		await switchTo("s1");
		expect(currentPage()).toBe("First");
		back("Backlog");
		expect(currentPage()).toBe("Backlog list");
	});

	it("falls back to the list when Back has nothing beneath it", async () => {
		renderAt("/session/s1");
		await switchTo("s1");
		back("Sessions");
		expect(currentPage()).toBe("Sessions list");
	});

	it("does not stack a session that is already open", async () => {
		renderAt("/");
		await switchTo("s1");
		await switchTo("s1");
		back("Sessions");
		expect(currentPage()).toBe("Sessions list");
	});

	it("reopens a session left since the last switch to it", async () => {
		renderAt("/");
		await switchTo("s1");
		back("Sessions");
		await switchTo("s1");
		expect(currentPage()).toBe("First");
	});

	it("closes the new session sheet and the action sheet", async () => {
		renderAt("/");
		fireEvent.click(screen.getByRole("button", { name: "New" }));
		expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
		await switchTo("s1");
		await waitFor(() =>
			expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull(),
		);

		const shell = within(screen.getByTestId("phone-shell"));
		fireEvent.click(shell.getByRole("button", { name: /actions/i }));
		expect(document.querySelector(".MuiDrawer-paper")).not.toBeNull();
		await switchTo("node:2");
		await waitFor(() =>
			expect(document.querySelector(".MuiDrawer-paper")).toBeNull(),
		);
		expect(currentPage()).toBe("Second");
	});

	it("leaves a sheet open in the session behind, with its typed text", async () => {
		sheet.open = true;
		renderAt("/");
		await switchTo("s1");
		const note = () => screen.getByLabelText<HTMLInputElement>("Review note");
		fireEvent.change(note(), { target: { value: "half a note" } });
		const swipe = {
			state: { stack: [], seq: 0 },
			target: { current: () => {} },
		} as unknown as Parameters<typeof canStartSwipeBack>[0];
		expect(canStartSwipeBack(swipe)).toBe(false);

		await switchTo("node:2");
		expect(note().closest("[inert]")).not.toBeNull();
		expect(canStartSwipeBack(swipe)).toBe(true);

		back("First");
		expect(note().closest("[inert]")).toBeNull();
		expect(note().value).toBe("half a note");
	});
});
