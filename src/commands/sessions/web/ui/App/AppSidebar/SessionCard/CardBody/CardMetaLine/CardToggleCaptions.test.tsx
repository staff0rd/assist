// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { makeSessionInfo } from "../../../../../../../../../test/mothers/makeSessionInfo";
import { sessionToggles } from "../../../../sessionToggles";
import { CardToggleCaptions } from "./CardToggleCaptions";

afterEach(cleanup);

function renderCaptions(yolo: boolean) {
	const session = makeSessionInfo({
		commandType: "assist",
		assistArgs: ["draft"],
		yolo,
	});
	return render(<CardToggleCaptions toggles={sessionToggles(session)} />);
}

describe("CardToggleCaptions", () => {
	it("captions a draft card yolo while its yolo switch is on", () => {
		renderCaptions(true);
		expect(screen.getByText("yolo")).toBeTruthy();
	});

	it("shows no yolo caption while the switch is off", () => {
		const { container } = renderCaptions(false);
		expect(screen.queryByText("yolo")).toBeNull();
		expect(container.innerHTML).toBe("");
	});
});
