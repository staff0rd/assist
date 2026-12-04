// @vitest-environment jsdom
import { ThemeProvider } from "@mui/material/styles";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDesignTheme } from "../designSystem/createDesignTheme";
import { PhonePinCard } from "./PhonePinCard";
import { pinCardStore, usePinCard } from "./PhonePinCard/pinCardStore";

afterEach(() => {
	cleanup();
	pinCardStore.clear();
});

const handlers = () => ({
	onApprove: vi.fn(),
	onDismiss: vi.fn(),
	onClose: vi.fn(),
});

function StoreCard(props: ReturnType<typeof handlers>) {
	const card = usePinCard("3");
	return card ? (
		<PhonePinCard card={card} keyboardOpen={false} {...props} />
	) : null;
}

function renderCard() {
	const props = handlers();
	render(
		<ThemeProvider theme={createDesignTheme("dark")}>
			<StoreCard {...props} />
		</ThemeProvider>,
	);
	return props;
}

const showPin = () =>
	act(() =>
		pinCardStore.show({
			type: "unlock-pin",
			cardId: "c1",
			sessionId: "3",
			area: "schema",
			pin: "482",
			phase: 2,
			label: "a1 Story (phase 2, Claude)",
		}),
	);

describe("PhonePinCard", () => {
	it("shows the area, phase and PIN from the unlock message", () => {
		renderCard();
		showPin();

		expect(screen.getByText("Schema unlock")).toBeTruthy();
		expect(screen.getByText("phase 2")).toBeTruthy();
		expect(screen.getByText("Approve database schema changes")).toBeTruthy();
		expect(screen.getByTestId("phone-pin-value").textContent).toBe("482");
	});

	it("approves and dismisses through its buttons", () => {
		const props = renderCard();
		showPin();

		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

		expect(props.onApprove).toHaveBeenCalledOnce();
		expect(props.onDismiss).toHaveBeenCalledOnce();
	});

	it("drops the PIN once the daemon settles the approval", () => {
		renderCard();
		showPin();

		act(() => pinCardStore.resolve("c1", "approved"));

		expect(screen.queryByTestId("phone-pin-value")).toBeNull();
		expect(screen.getByRole("status").textContent).toContain("Approved");
		expect(pinCardStore.get("3")?.pin).toBe("");
	});

	it("clears when the unlock is confirmed elsewhere", () => {
		renderCard();
		showPin();

		act(() => pinCardStore.closeCard("c1"));

		expect(screen.queryByTestId("phone-pin-card")).toBeNull();
		expect(pinCardStore.get("3")).toBeUndefined();
	});
});
