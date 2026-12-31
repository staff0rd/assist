// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../../../../../../../../../test/mothers/makeSessionInfo";
import { RemoteServingBanner } from "./RemoteServingBanner";

afterEach(cleanup);

const serving = makeSessionInfo({
	name: "dev",
	commandType: "run",
	server: true,
	status: "running",
	cwd: "/home/me/repo",
});

describe("RemoteServingBanner", () => {
	it("links the port to localhost in a new tab", () => {
		render(
			<RemoteServingBanner
				serving={{ ...serving, port: 5173 }}
				onJump={vi.fn()}
			/>,
		);

		const link = screen.getByRole("link", { name: ":5173" });
		expect(link.getAttribute("href")).toBe("http://localhost:5173");
		expect(link.getAttribute("target")).toBe("_blank");
		expect(link.getAttribute("rel")).toBe("noopener noreferrer");
	});

	it("keeps the full label as the title", () => {
		render(
			<RemoteServingBanner
				serving={{ ...serving, port: 5173 }}
				onJump={vi.fn()}
			/>,
		);

		expect(screen.getByTitle("serving :5173 · repo · dev")).toBeTruthy();
	});

	it("names the Tailscale host in the label and link", () => {
		render(
			<RemoteServingBanner
				serving={{
					...serving,
					port: 4174,
					tailscaleUrl: "http://deskt0p.tail1.ts.net:4173",
				}}
				onJump={vi.fn()}
			/>,
		);

		expect(screen.getByTitle("serving deskt0p:4173 · repo · dev")).toBeTruthy();
		expect(
			screen.getByRole("link", { name: "deskt0p:4173" }).getAttribute("href"),
		).toBe("http://deskt0p.tail1.ts.net:4173");
	});

	it("shows plain serving without a link when no port is known", () => {
		render(<RemoteServingBanner serving={serving} onJump={vi.fn()} />);

		expect(screen.getByTitle("serving · repo · dev")).toBeTruthy();
		expect(screen.queryByRole("link")).toBeNull();
	});

	it("does not trigger Jump when the port is clicked", () => {
		const onJump = vi.fn();
		const onParentClick = vi.fn();
		render(
			<div onClick={onParentClick}>
				<RemoteServingBanner
					serving={{ ...serving, port: 5173 }}
					onJump={onJump}
				/>
			</div>,
		);

		fireEvent.click(screen.getByRole("link", { name: ":5173" }));

		expect(onJump).not.toHaveBeenCalled();
		expect(onParentClick).not.toHaveBeenCalled();
	});
});
