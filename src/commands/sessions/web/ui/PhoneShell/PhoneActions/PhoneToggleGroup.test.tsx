// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../test/mothers/makeSessionInfo";
import type { SessionSocket } from "../../useSessionSocket";
import { PhoneToggleGroup } from "./PhoneToggleGroup";

afterEach(cleanup);

const backlogActivity = {
	kind: "backlog" as const,
	startedAt: 0,
	phase: 1,
	totalPhases: 3,
};

function renderGroup(yolo: boolean) {
	const socket = {
		setAutoApprove: vi.fn(),
		setAutoAdvance: vi.fn(),
		setYolo: vi.fn(),
	} as unknown as SessionSocket;
	const session = makeSessionInfo({
		commandType: "assist",
		activity: backlogActivity,
		yolo,
	});
	render(<PhoneToggleGroup session={session} socket={socket} />);
	return { socket, session };
}

function yoloSwitch() {
	return screen.getByRole("switch", { name: "Yolo" }) as HTMLInputElement;
}

describe("PhoneToggleGroup backlog run", () => {
	it("shows a checked Yolo switch that turns yolo off", () => {
		const { socket, session } = renderGroup(true);
		expect(screen.getByText("Auto-advance phases")).toBeTruthy();
		expect(yoloSwitch().checked).toBe(true);

		fireEvent.click(yoloSwitch());

		expect(socket.setYolo).toHaveBeenCalledWith(session.id, false);
	});

	it("shows an unchecked Yolo switch when the run is not yolo", () => {
		renderGroup(false);
		expect(yoloSwitch().checked).toBe(false);
	});
});
