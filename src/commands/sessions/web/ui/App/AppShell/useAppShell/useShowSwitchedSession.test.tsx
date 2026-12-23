// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { makeSessionInfo } from "../../../../../../../test/mothers/makeSessionInfo";
import type { SessionSocket } from "../../../useSessionSocket";
import { useSwitchRequest } from "../../../useSessionSocket/useWsConnection/useSwitchRequest";
import { useOpenCard } from "../../CardBoard/useOpenCard";
import { useShowSwitchedSession } from "./useShowSwitchedSession";

afterEach(cleanup);

const sessions = [makeSessionInfo({ id: "1" }), makeSessionInfo({ id: "2" })];

function Board({ socket }: { socket: SessionSocket }) {
	const { openSession, close } = useOpenCard(socket);
	return (
		<button type="button" data-testid="open-card" onClick={close}>
			{openSession?.id ?? "none"}
		</button>
	);
}

function renderDashboard(path: string, cardMode: boolean) {
	let requestSwitch: (id: string) => void = () => {};
	let showCards: (on: boolean) => void = () => {};
	function Dashboard() {
		const [activeId, setActiveId] = useState<string | null>(null);
		const [cards, setCards] = useState(cardMode);
		const switching = useSwitchRequest();
		requestSwitch = switching.setSwitchRequest;
		showCards = setCards;
		const socket = {
			sessions,
			selectSession: setActiveId,
			...switching,
		} as unknown as SessionSocket;
		useShowSwitchedSession(socket);
		return (
			<>
				<div data-testid="active">{activeId}</div>
				{cards && router.state.location.pathname === "/sessions" && (
					<Board socket={socket} />
				)}
			</>
		);
	}
	const router = createMemoryRouter([{ path: "*", element: <Dashboard /> }], {
		initialEntries: [path],
	});
	render(<RouterProvider router={router} />);
	return {
		path: () => router.state.location.pathname,
		switchTo: (id: string) => act(async () => requestSwitch(id)),
		setCards: (on: boolean) => act(async () => showCards(on)),
	};
}

const text = (id: string) => screen.getByTestId(id).textContent;

describe("useShowSwitchedSession", () => {
	it("activates the session from another page in the sidebar layout", async () => {
		const dashboard = renderDashboard("/backlog", false);

		await dashboard.switchTo("2");

		expect(dashboard.path()).toBe("/sessions");
		expect(text("active")).toBe("2");
	});

	it.each(["/sessions", "/backlog"])(
		"opens the session's card from %s in card mode",
		async (path) => {
			const dashboard = renderDashboard(path, true);

			await dashboard.switchTo("2");

			expect(dashboard.path()).toBe("/sessions");
			expect(text("active")).toBe("2");
			expect(text("open-card")).toBe("2");
		},
	);

	it("reopens a card closed since the last switch to it", async () => {
		const dashboard = renderDashboard("/sessions", true);
		await dashboard.switchTo("2");
		await act(async () => screen.getByTestId("open-card").click());
		expect(text("open-card")).toBe("none");

		await dashboard.switchTo("2");

		expect(text("open-card")).toBe("2");
	});

	it("leaves no request behind to open a card when card mode is turned on later", async () => {
		const dashboard = renderDashboard("/sessions", false);
		await dashboard.switchTo("2");

		await dashboard.setCards(true);

		expect(text("open-card")).toBe("none");
	});
});
