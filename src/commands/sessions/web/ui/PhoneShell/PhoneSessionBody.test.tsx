// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../test/mothers/makeSessionInfo";
import { tooVerboseMessage } from "../App/SessionContent/SessionArea/tooVerboseMessage";
import { tooVerbosePrompt } from "../App/SessionContent/SessionArea/tooVerbosePrompt";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import type { SessionSocket } from "../useSessionSocket";
import { PhoneSessionBody } from "./PhoneSessionBody";
import type { usePhoneSessionIo } from "./usePhoneSessionIo";

vi.mock("./PhoneSessionPin", () => ({ PhoneSessionPin: () => null }));
vi.mock("./PhoneTerminal", () => ({
	PhoneTerminal: () => <div data-testid="phone-terminal" />,
}));

beforeAll(() => {
	Element.prototype.scrollIntoView = vi.fn();
});

afterEach(cleanup);

const LABEL = "Too verbose: say it again, shorter";
const earlier = "an earlier long reply\n\nsecond\n\nthird";
const latest = "a long reply\n\nsecond\n\nthird";

const conversation = [
	{ role: "assistant", text: earlier },
	{ role: "user", text: "next" },
	{ role: "assistant", text: latest },
];

function body(
	session: Parameters<typeof makeSessionInfo>[0],
	messages = conversation,
	onSend = vi.fn(),
) {
	const socket = {
		liveTranscripts: { s1: { sessionId: "s1", messages } },
		fetchSessionTranscript: vi.fn(),
	} as unknown as SessionSocket;
	const io = { onSend } as unknown as ReturnType<typeof usePhoneSessionIo>;
	return (
		<ThemeProvider theme={createDesignTheme("dark", "touch")}>
			<PhoneSessionBody
				session={makeSessionInfo({ id: "s1", ...session })}
				selected={undefined}
				socket={socket}
				io={io}
				keyboardOpen={false}
			/>
		</ThemeProvider>
	);
}

function renderBody(sdk: boolean, messages = conversation) {
	const onSend = vi.fn();
	render(body({ sdk }, messages, onSend));
	return onSend;
}

describe("PhoneSessionBody", () => {
	it("shows the concise button on long replies", () => {
		renderBody(true);
		expect(screen.getAllByRole("button", { name: LABEL })).toHaveLength(2);
	});

	it("sends the quoted excerpt for an earlier reply and hides its button", () => {
		const onSend = renderBody(true);
		fireEvent.click(screen.getAllByRole("button", { name: LABEL })[0]);
		expect(onSend).toHaveBeenCalledWith(tooVerboseMessage(earlier, false));
		expect(screen.getAllByRole("button", { name: LABEL })).toHaveLength(1);
	});

	it("sends the bare prompt for the last reply", () => {
		const onSend = renderBody(true);
		fireEvent.click(screen.getAllByRole("button", { name: LABEL })[1]);
		expect(onSend).toHaveBeenCalledWith(tooVerbosePrompt);
	});

	it("hides the button on short replies", () => {
		renderBody(true, [{ role: "assistant", text: "short" }]);
		expect(screen.queryByRole("button", { name: LABEL })).toBeNull();
	});

	it("doesn't show the button in a terminal session", () => {
		renderBody(false);
		expect(screen.queryByRole("button", { name: LABEL })).toBeNull();
	});

	it("sizes the button to the touch target", () => {
		renderBody(true);
		const button = screen.getAllByRole("button", { name: LABEL })[0];
		expect(getComputedStyle(button).width).toBe("48px");
	});

	it("shows command startup in the same terminal as the install until the agent attaches", () => {
		const startup = {
			sdk: true,
			sdkWorkflow: {
				command: "assist backlog run a1",
				startedAt: Date.now() - 65_000,
				lines: [{ stream: "stderr" as const, text: "keychain" }],
			},
		};
		const { rerender } = render(
			body({
				sdk: true,
				status: "running",
				seeding: "Installing dependencies…",
				seedingInstall: { startedAt: Date.now(), lines: [] },
			}),
		);
		const output = screen.getByLabelText("Startup output");

		rerender(body({ ...startup, status: "running" }));
		expect(screen.getByLabelText("Startup output")).toBe(output);
		expect(output.textContent).toBe("keychain");
		expect(screen.getByRole("status").textContent).toBe(
			"Working · assist backlog run a1",
		);
		expect(screen.getByLabelText("Startup time").textContent).toBe("1m 5s");
		expect(screen.queryByText("next")).toBeNull();

		rerender(body({ sdk: true, status: "running" }));
		expect(screen.queryByLabelText("Startup output")).toBeNull();
		expect(screen.getByText("next")).toBeTruthy();

		rerender(body({ ...startup, status: "done" }));
		expect(screen.queryByLabelText("Startup output")).toBeNull();
	});

	describe.each([
		["SDK", true],
		["terminal", false],
	])("in a %s session", (_, sdk) => {
		const normalView = () =>
			sdk ? screen.queryByText("next") : screen.queryByTestId("phone-terminal");

		it("shows the install in place of the normal view until it ends", () => {
			const { rerender } = render(
				body({
					sdk,
					seeding: "Installing dependencies in the repo root…",
					seedingInstall: {
						startedAt: Date.now() - 65_000,
						lines: [
							{ stream: "stdout", text: "resolved 412" },
							{ stream: "stderr", text: "keychain" },
						],
					},
				}),
			);
			expect(screen.getByLabelText("Startup output").textContent).toBe(
				"resolved 412\nkeychain",
			);
			expect(screen.getByRole("status").textContent).toBe(
				"Installing dependencies in the repo root…",
			);
			expect(screen.getByLabelText("Startup time").textContent).toBe("1m 5s");
			expect(normalView()).toBeNull();

			rerender(body({ sdk }));
			expect(screen.queryByLabelText("Startup output")).toBeNull();
			expect(normalView()).not.toBeNull();
		});

		it("keeps the normal view while seeding without install output", () => {
			render(body({ sdk, seeding: "Waiting for api…" }));
			expect(screen.queryByLabelText("Startup output")).toBeNull();
			expect(normalView()).not.toBeNull();
		});
	});
});
