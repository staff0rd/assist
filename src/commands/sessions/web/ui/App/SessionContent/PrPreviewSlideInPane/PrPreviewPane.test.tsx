// @vitest-environment jsdom
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import { makeSessionInfo } from "../../../../../../../test/mothers/makeSessionInfo";
import { SplitPanelContext } from "../../SplitPanel/useSplitPanelContext";
import { PrPreviewPane } from "./PrPreviewPane";

if (!Range.prototype.getBoundingClientRect) {
	Range.prototype.getBoundingClientRect = () =>
		({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }) as DOMRect;
}
if (!Range.prototype.getClientRects) {
	Range.prototype.getClientRects = () =>
		({
			length: 0,
			item: () => null,
			[Symbol.iterator]: [][Symbol.iterator],
		}) as unknown as DOMRectList;
}
if (!Element.prototype.setPointerCapture) {
	Element.prototype.setPointerCapture = () => {};
}
if (!URL.createObjectURL) {
	URL.createObjectURL = () => "blob:test";
}
if (!URL.revokeObjectURL) {
	URL.revokeObjectURL = () => {};
}

type CaretDoc = {
	caretRangeFromPoint?: ((x: number, y: number) => Range | null) | undefined;
	elementFromPoint?: ((x: number, y: number) => Element | null) | undefined;
};

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	(document as CaretDoc).caretRangeFromPoint = undefined;
	(document as CaretDoc).elementFromPoint = undefined;
	localStorage.clear();
});

const preview: PrPreview = {
	requestId: "r1",
	title: "feat: x",
	body: "## What\n\nAdds x to the thing",
	prNumber: null,
};

function caretAt(node: Node, offset: number): Range {
	const range = document.createRange();
	range.setStart(node, offset);
	range.collapse(true);
	return range;
}

function selectText(container: HTMLElement, text: string) {
	const root = container.querySelector(".markdown") as HTMLElement;
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	let node: Node | null = walker.nextNode();
	while (node) {
		const idx = (node.textContent ?? "").indexOf(text);
		if (idx !== -1) break;
		node = walker.nextNode();
	}
	if (!node) throw new Error(`text not found: ${text}`);
	const found = node;
	const idx = (found.textContent ?? "").indexOf(text);

	(document as CaretDoc).elementFromPoint = vi
		.fn()
		.mockReturnValue(found.parentElement as Element);
	(document as CaretDoc).caretRangeFromPoint = vi
		.fn()
		.mockReturnValueOnce(caretAt(found, idx))
		.mockReturnValue(caretAt(found, idx + text.length));

	fireEvent.mouseDown(root, { clientX: 1, clientY: 1 });
	act(() => {
		globalThis.dispatchEvent(
			new MouseEvent("mouseup", { clientX: 2, clientY: 1, bubbles: true }),
		);
	});
}

function addComment(container: HTMLElement, quote: string, note: string) {
	selectText(container, quote);
	fireEvent.change(screen.getByPlaceholderText("Add a note…"), {
		target: { value: note },
	});
	fireEvent.click(screen.getByRole("button", { name: "Add to review" }));
}

describe("PrPreviewPane inline comments", () => {
	it("attaches a selected span + note and sends them with a reject on Request changes", () => {
		const onDecision = vi.fn();
		const { container } = render(
			<PrPreviewPane preview={preview} onDecision={onDecision} />,
		);

		addComment(container, "Adds x", "say what x is");

		expect(screen.getByText("Comments (1)")).toBeTruthy();
		const mark = container.querySelector("mark.pr-comment");
		expect(mark?.textContent).toBe("Adds x");
		fireEvent.click(
			screen.getByRole("button", { name: /Request changes \(1\)/ }),
		);

		expect(onDecision).toHaveBeenCalledWith("reject", {
			comments: [{ quote: "Adds x", note: "say what x is" }],
			screenshots: [],
			reviewAfter: false,
			announceAfter: false,
			draft: false,
			autoMerge: false,
		});
	});

	it("gives each highlighted span a distinct colour", () => {
		const { container } = render(
			<PrPreviewPane preview={preview} onDecision={vi.fn()} />,
		);

		addComment(container, "Adds x", "first");
		addComment(container, "the thing", "second");

		const marks = Array.from(
			container.querySelectorAll<HTMLElement>("mark.pr-comment"),
		);
		expect(marks).toHaveLength(2);
		expect(marks[0].style.backgroundColor).toBeTruthy();
		expect(marks[1].style.backgroundColor).toBeTruthy();
		expect(marks[0].style.backgroundColor).not.toBe(
			marks[1].style.backgroundColor,
		);
	});

	it("removes an attached comment", () => {
		const { container } = render(
			<PrPreviewPane preview={preview} onDecision={vi.fn()} />,
		);

		addComment(container, "Adds x", "say what x is");
		expect(screen.getByText("Comments (1)")).toBeTruthy();

		expect(container.querySelector("mark.pr-comment")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Remove comment" }));
		expect(screen.queryByText("Comments (1)")).toBeNull();
		expect(
			screen.queryByRole("button", { name: /Request changes/ }),
		).toBeNull();
		expect(container.querySelector("mark.pr-comment")).toBeNull();
	});

	it("carries matching unsent comments over to a superseding preview", () => {
		const first = render(
			<PrPreviewPane preview={preview} onDecision={vi.fn()} />,
		);
		addComment(first.container, "Adds x", "say what x is");
		addComment(first.container, "the thing", "which thing");
		first.unmount();

		const revised: PrPreview = {
			...preview,
			requestId: "r2",
			supersedes: "r1",
			body: "## What\n\nNow it Adds x to the widget",
		};
		const { container } = render(
			<PrPreviewPane preview={revised} onDecision={vi.fn()} />,
		);

		expect(screen.getByText("Comments (1)")).toBeTruthy();
		const marks = container.querySelectorAll("mark.pr-comment");
		expect(marks).toHaveLength(1);
		expect(marks[0].textContent).toBe("Adds x");
		expect(localStorage.getItem("assist:pr-preview-comments:r1")).toBeNull();
		expect(
			localStorage.getItem("assist:pr-preview-comments:r2"),
		).not.toBeNull();
	});

	it("plain Approve and Reject send no comments", () => {
		const onDecision = vi.fn();
		render(<PrPreviewPane preview={preview} onDecision={onDecision} />);

		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		expect(onDecision).toHaveBeenCalledWith("approve", {
			comments: [],
			screenshots: [],
			reviewAfter: true,
			announceAfter: true,
			draft: false,
			autoMerge: false,
		});

		fireEvent.click(screen.getByRole("button", { name: "Reject" }));
		expect(onDecision).toHaveBeenCalledWith("reject", {
			comments: [],
			screenshots: [],
			reviewAfter: false,
			announceAfter: false,
			draft: false,
			autoMerge: false,
		});
	});

	describe("Review and Post chain toggles", () => {
		const toggle = (label: string) =>
			screen.getByLabelText(label) as HTMLInputElement;
		const approve = () =>
			fireEvent.click(screen.getByRole("button", { name: "Approve" }));

		it("are both checked by default and approve with the whole chain on", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={preview} onDecision={onDecision} />);

			expect(toggle("Review PR").checked).toBe(true);
			expect(toggle("Post to Slack").checked).toBe(true);

			approve();
			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ reviewAfter: true, announceAfter: true }),
			);
		});

		it("keeps the announce when only Review is unchecked", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={preview} onDecision={onDecision} />);

			fireEvent.click(toggle("Review PR"));
			expect(toggle("Review PR").checked).toBe(false);
			expect(toggle("Post to Slack").checked).toBe(true);

			approve();
			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ reviewAfter: false, announceAfter: true }),
			);
		});

		it("keeps the review when only Post is unchecked", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={preview} onDecision={onDecision} />);

			fireEvent.click(toggle("Post to Slack"));

			approve();
			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ reviewAfter: true, announceAfter: false }),
			);
		});

		it("approves with nothing chained when both are unchecked", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={preview} onDecision={onDecision} />);

			fireEvent.click(toggle("Review PR"));
			fireEvent.click(toggle("Post to Slack"));

			approve();
			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ reviewAfter: false, announceAfter: false }),
			);
		});

		const retry: PrPreview = { ...preview, requestId: "r2" };

		it("restores the chosen toggles when the same session re-raises under a new requestId", () => {
			const first = render(
				<PrPreviewPane preview={preview} sessionId="s1" onDecision={vi.fn()} />,
			);
			fireEvent.click(toggle("Post to Slack"));
			fireEvent.click(screen.getByRole("button", { name: "Reject" }));
			first.unmount();

			render(
				<PrPreviewPane preview={retry} sessionId="s1" onDecision={vi.fn()} />,
			);

			expect(toggle("Review PR").checked).toBe(true);
			expect(toggle("Post to Slack").checked).toBe(false);
		});

		it("starts a different session at the defaults", () => {
			const first = render(
				<PrPreviewPane preview={preview} sessionId="s1" onDecision={vi.fn()} />,
			);
			fireEvent.click(toggle("Post to Slack"));
			first.unmount();

			render(
				<PrPreviewPane preview={retry} sessionId="s2" onDecision={vi.fn()} />,
			);

			expect(toggle("Review PR").checked).toBe(true);
			expect(toggle("Post to Slack").checked).toBe(true);
		});

		it("prunes a chain older than the 24h TTL and falls back to the defaults", () => {
			const key = "assist:pr-preview-chain:s1";
			const dayAgo = Date.now() - 25 * 60 * 60 * 1000;
			localStorage.setItem(
				key,
				JSON.stringify({
					savedAt: dayAgo,
					items: [{ reviewAfter: false, announceAfter: false }],
				}),
			);
			localStorage.setItem(
				"assist:pr-preview-chain:stale-other",
				JSON.stringify({
					savedAt: dayAgo,
					items: [{ reviewAfter: false, announceAfter: false }],
				}),
			);

			render(
				<PrPreviewPane preview={preview} sessionId="s1" onDecision={vi.fn()} />,
			);

			expect(toggle("Review PR").checked).toBe(true);
			expect(toggle("Post to Slack").checked).toBe(true);
			expect(localStorage.getItem(key)).toBeNull();
			expect(
				localStorage.getItem("assist:pr-preview-chain:stale-other"),
			).toBeNull();
		});

		it("keeps a chain saved within the TTL", () => {
			localStorage.setItem(
				"assist:pr-preview-chain:s1",
				JSON.stringify({
					savedAt: Date.now() - 60 * 60 * 1000,
					items: [{ reviewAfter: false, announceAfter: true }],
				}),
			);

			render(
				<PrPreviewPane preview={preview} sessionId="s1" onDecision={vi.fn()} />,
			);

			expect(toggle("Review PR").checked).toBe(false);
			expect(toggle("Post to Slack").checked).toBe(true);
		});

		it("clears the remembered choice once the preview is approved", () => {
			const first = render(
				<PrPreviewPane preview={preview} sessionId="s1" onDecision={vi.fn()} />,
			);
			fireEvent.click(toggle("Post to Slack"));
			approve();
			first.unmount();

			render(
				<PrPreviewPane preview={retry} sessionId="s1" onDecision={vi.fn()} />,
			);

			expect(toggle("Post to Slack").checked).toBe(true);
		});

		const reviewOff: PrPreview = { ...preview, reviewAfter: false };

		it("starts Review PR unchecked when the config default is off, and it can be ticked", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={reviewOff} onDecision={onDecision} />);

			expect(toggle("Review PR").checked).toBe(false);
			expect(toggle("Post to Slack").checked).toBe(true);

			fireEvent.click(toggle("Review PR"));
			approve();
			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ reviewAfter: true }),
			);
		});

		it("starts Review PR checked when the config default is on", () => {
			render(
				<PrPreviewPane
					preview={{ ...preview, reviewAfter: true }}
					onDecision={vi.fn()}
				/>,
			);

			expect(toggle("Review PR").checked).toBe(true);
		});

		it("lets a saved session choice override the config default", () => {
			localStorage.setItem(
				"assist:pr-preview-chain:s1",
				JSON.stringify({
					savedAt: Date.now(),
					items: [{ reviewAfter: true, announceAfter: true }],
				}),
			);

			render(
				<PrPreviewPane
					preview={reviewOff}
					sessionId="s1"
					onDecision={vi.fn()}
				/>,
			);

			expect(toggle("Review PR").checked).toBe(true);
		});
	});

	describe("Draft toggle", () => {
		const toggle = (label: string) =>
			screen.getByLabelText(label) as HTMLInputElement;
		const approve = () =>
			fireEvent.click(screen.getByRole("button", { name: "Approve" }));

		const readyPr: PrPreview = { ...preview, draft: false };
		const draftPr: PrPreview = { ...preview, draft: true };

		it("starts unchecked for a PR the CLI resolved as ready", () => {
			render(<PrPreviewPane preview={readyPr} onDecision={vi.fn()} />);

			expect(toggle("Draft").checked).toBe(false);
		});

		it("starts checked for a PR the CLI resolved as a draft", () => {
			render(<PrPreviewPane preview={draftPr} onDecision={vi.fn()} />);

			expect(toggle("Draft").checked).toBe(true);
		});

		it("approves a ready PR as a draft once ticked", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={readyPr} onDecision={onDecision} />);

			fireEvent.click(toggle("Draft"));
			approve();

			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ draft: true }),
			);
		});

		it("approves a resolved draft as ready once unticked", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={draftPr} onDecision={onDecision} />);

			fireEvent.click(toggle("Draft"));
			approve();

			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ draft: false }),
			);
		});

		it("is absent on an update to an existing PR", () => {
			render(
				<PrPreviewPane
					preview={{ ...preview, prNumber: 42 }}
					onDecision={vi.fn()}
				/>,
			);

			expect(screen.queryByLabelText("Draft")).toBeNull();
			expect(toggle("Review PR").checked).toBe(true);
			expect(toggle("Post to Slack").checked).toBe(true);
		});

		const retry: PrPreview = { ...readyPr, requestId: "r2" };

		it("remembers a manual tick across a reject and re-raise", () => {
			const first = render(
				<PrPreviewPane preview={readyPr} sessionId="s1" onDecision={vi.fn()} />,
			);
			fireEvent.click(toggle("Draft"));
			fireEvent.click(screen.getByRole("button", { name: "Reject" }));
			first.unmount();

			render(
				<PrPreviewPane preview={retry} sessionId="s1" onDecision={vi.fn()} />,
			);

			expect(toggle("Draft").checked).toBe(true);
		});

		it("falls back to the resolved state once the preview is approved", () => {
			const first = render(
				<PrPreviewPane preview={readyPr} sessionId="s1" onDecision={vi.fn()} />,
			);
			fireEvent.click(toggle("Draft"));
			approve();
			first.unmount();

			render(
				<PrPreviewPane preview={retry} sessionId="s1" onDecision={vi.fn()} />,
			);

			expect(toggle("Draft").checked).toBe(false);
		});

		it("flips the header chip as the toggle is ticked and unticked", () => {
			render(<PrPreviewPane preview={readyPr} onDecision={vi.fn()} />);
			expect(screen.getByText("New PR")).toBeTruthy();

			fireEvent.click(toggle("Draft"));
			expect(screen.getByText("New draft PR")).toBeTruthy();

			fireEvent.click(toggle("Draft"));
			expect(screen.getByText("New PR")).toBeTruthy();
		});

		it("uses the resolved state when a stored chain predates the Draft toggle", () => {
			localStorage.setItem(
				"assist:pr-preview-chain:s1",
				JSON.stringify({
					savedAt: Date.now() - 60 * 60 * 1000,
					items: [{ reviewAfter: false, announceAfter: true }],
				}),
			);

			render(
				<PrPreviewPane preview={draftPr} sessionId="s1" onDecision={vi.fn()} />,
			);

			expect(toggle("Draft").checked).toBe(true);
			expect(toggle("Review PR").checked).toBe(false);
		});
	});

	describe("Auto-merge toggle", () => {
		const toggle = (label: string) =>
			screen.getByLabelText(label) as HTMLInputElement;
		const autoMerge = () => toggle("Auto-merge (squash)");
		const approve = () =>
			fireEvent.click(screen.getByRole("button", { name: "Approve" }));

		const updatePr: PrPreview = { ...preview, prNumber: 42 };

		it("starts unticked on a new PR", () => {
			render(<PrPreviewPane preview={preview} onDecision={vi.fn()} />);

			expect(autoMerge().checked).toBe(false);
		});

		it("is offered on an update to an existing PR", () => {
			render(<PrPreviewPane preview={updatePr} onDecision={vi.fn()} />);

			expect(autoMerge().checked).toBe(false);
		});

		it("approves with auto-merge once ticked", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={preview} onDecision={onDecision} />);

			fireEvent.click(autoMerge());
			approve();

			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ autoMerge: true }),
			);
		});

		it("unticks Draft when Auto-merge is ticked", () => {
			render(
				<PrPreviewPane
					preview={{ ...preview, draft: true }}
					onDecision={vi.fn()}
				/>,
			);
			expect(toggle("Draft").checked).toBe(true);

			fireEvent.click(autoMerge());

			expect(toggle("Draft").checked).toBe(false);
			expect(autoMerge().checked).toBe(true);
		});

		it("unticks Auto-merge when Draft is ticked", () => {
			render(<PrPreviewPane preview={preview} onDecision={vi.fn()} />);

			fireEvent.click(autoMerge());
			fireEvent.click(toggle("Draft"));

			expect(autoMerge().checked).toBe(false);
			expect(toggle("Draft").checked).toBe(true);
		});

		it("remembers a tick across a reject and re-raise in the same session", () => {
			const first = render(
				<PrPreviewPane preview={preview} sessionId="s1" onDecision={vi.fn()} />,
			);
			fireEvent.click(autoMerge());
			fireEvent.click(screen.getByRole("button", { name: "Reject" }));
			first.unmount();

			render(
				<PrPreviewPane
					preview={{ ...preview, requestId: "r2" }}
					sessionId="s1"
					onDecision={vi.fn()}
				/>,
			);

			expect(autoMerge().checked).toBe(true);
		});

		it("stays unticked when a stored chain predates the toggle", () => {
			localStorage.setItem(
				"assist:pr-preview-chain:s1",
				JSON.stringify({
					savedAt: Date.now() - 60 * 60 * 1000,
					items: [{ reviewAfter: false, announceAfter: true }],
				}),
			);

			render(
				<PrPreviewPane preview={preview} sessionId="s1" onDecision={vi.fn()} />,
			);

			expect(autoMerge().checked).toBe(false);
		});

		it("is absent on a preview that offers no chain", () => {
			render(
				<PrPreviewPane
					preview={{ ...preview, kind: "backlog-item" }}
					onDecision={vi.fn()}
				/>,
			);

			expect(screen.queryByLabelText("Auto-merge (squash)")).toBeNull();
		});
	});

	it("restores persisted comments after a remount (page refresh)", () => {
		const first = render(
			<PrPreviewPane preview={preview} onDecision={vi.fn()} />,
		);
		addComment(first.container, "Adds x", "say what x is");
		expect(screen.getByText("Comments (1)")).toBeTruthy();

		first.unmount();

		render(<PrPreviewPane preview={preview} onDecision={vi.fn()} />);
		expect(screen.getByText("Comments (1)")).toBeTruthy();
		expect(screen.getByText("say what x is")).toBeTruthy();
	});

	function pasteImage(name: string) {
		const file = new File(["bytes"], name, { type: "image/png" });
		const event = new Event("paste", { bubbles: true }) as Event & {
			clipboardData: unknown;
		};
		event.clipboardData = {
			items: [{ kind: "file", type: "image/png", getAsFile: () => file }],
		};
		act(() => {
			globalThis.dispatchEvent(event);
		});
	}

	it("stages a pasted screenshot and shows it in the Screenshots section", async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ path: "/staged/u1/shot.png", alt: "shot" }),
		});
		vi.stubGlobal("fetch", fetchMock);

		render(
			<PrPreviewPane preview={preview} cwd="/repo" onDecision={vi.fn()} />,
		);
		pasteImage("shot.png");

		const img = (await screen.findByAltText("screenshot")) as HTMLImageElement;
		expect(img.getAttribute("src")).toMatch(/^blob:/);
		expect(screen.getByRole("heading", { name: "Screenshots" })).toBeTruthy();
		const url = fetchMock.mock.calls[0][0] as string;
		expect(url).toContain("/api/pr-preview/upload-image?");
		expect(url).toContain("cwd=%2Frepo");
	});

	type UploadResponse = { ok: boolean; json: () => Promise<unknown> };

	function deferredUpload() {
		let settle: (res: UploadResponse) => void = () => {};
		const promise = new Promise<UploadResponse>((resolve) => {
			settle = resolve;
		});
		return {
			promise,
			succeed: async (path: string) => {
				await act(async () => {
					settle({ ok: true, json: async () => ({ path, alt: "shot" }) });
				});
			},
			fail: async (error: string) => {
				await act(async () => {
					settle({ ok: false, json: async () => ({ error }) });
				});
			},
		};
	}

	function stubDeferredUploads() {
		const first = deferredUpload();
		const second = deferredUpload();
		vi.stubGlobal(
			"fetch",
			vi
				.fn()
				.mockReturnValueOnce(first.promise)
				.mockReturnValueOnce(second.promise),
		);
		return { first, second };
	}

	const uploadingIndicators = () =>
		screen.queryAllByText("Attaching screenshot or video…");

	it("shows an indicator per in-flight upload and keeps them independent", async () => {
		const { first, second } = stubDeferredUploads();
		render(
			<PrPreviewPane preview={preview} cwd="/repo" onDecision={vi.fn()} />,
		);

		pasteImage("one.png");
		pasteImage("two.png");
		expect(uploadingIndicators()).toHaveLength(2);

		await first.succeed("/staged/u1/one.png");
		expect(uploadingIndicators()).toHaveLength(1);
		expect(screen.getAllByAltText("screenshot")).toHaveLength(1);

		await second.succeed("/staged/u2/two.png");
		expect(uploadingIndicators()).toHaveLength(0);
		const images = screen.getAllByAltText("screenshot") as HTMLImageElement[];
		expect(images).toHaveLength(2);
		expect(images.map((img) => img.getAttribute("src"))).toEqual([
			expect.stringMatching(/^blob:/),
			expect.stringMatching(/^blob:/),
		]);
	});

	it("reports one upload's failure without disturbing a concurrent upload", async () => {
		const { first, second } = stubDeferredUploads();
		render(
			<PrPreviewPane preview={preview} cwd="/repo" onDecision={vi.fn()} />,
		);

		pasteImage("one.png");
		pasteImage("two.png");

		await first.fail("staging blew up");
		expect(screen.getByText("staging blew up")).toBeTruthy();
		expect(uploadingIndicators()).toHaveLength(1);

		await second.succeed("/staged/u2/two.png");
		expect(screen.getByText("staging blew up")).toBeTruthy();
		expect(screen.getAllByAltText("screenshot")).toHaveLength(1);
	});

	function nearestDeclaredUserSelect(el: HTMLElement) {
		for (let node: HTMLElement | null = el; node; node = node.parentElement) {
			const value = globalThis.getComputedStyle(node).userSelect;
			if (value === "text" || value === "none") return value;
		}
		return undefined;
	}

	it("leaves the upload error selectable despite the drag-select body", async () => {
		const { first } = stubDeferredUploads();
		const { container } = render(
			<PrPreviewPane preview={preview} cwd="/repo" onDecision={vi.fn()} />,
		);

		pasteImage("one.png");
		await first.fail("Image too large (max 25MB).");

		expect(
			nearestDeclaredUserSelect(
				screen.getByText("Image too large (max 25MB)."),
			),
		).toBe("text");
		expect(
			nearestDeclaredUserSelect(
				container.querySelector(".markdown") as HTMLElement,
			),
		).toBe("none");
	});

	it("appends staged screenshots to the decision on approve, but not reject", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({
				ok: true,
				json: async () => ({ path: "/staged/u1/shot.png", alt: "shot" }),
			}),
		);
		const onDecision = vi.fn();
		render(
			<PrPreviewPane preview={preview} cwd="/repo" onDecision={onDecision} />,
		);
		pasteImage("shot.png");
		await screen.findByAltText("screenshot");

		fireEvent.click(screen.getByRole("button", { name: "Reject" }));
		expect(onDecision).toHaveBeenLastCalledWith("reject", {
			comments: [],
			screenshots: [],
			reviewAfter: false,
			announceAfter: false,
			draft: false,
			autoMerge: false,
		});

		fireEvent.click(screen.getByRole("button", { name: "Approve" }));
		expect(onDecision).toHaveBeenLastCalledWith("approve", {
			comments: [],
			screenshots: [{ path: "/staged/u1/shot.png", alt: "shot" }],
			reviewAfter: true,
			announceAfter: true,
			draft: false,
			autoMerge: false,
		});
	});

	describe("screenshots across a re-proposed preview", () => {
		const retry: PrPreview = { ...preview, requestId: "r2" };
		const staged = "/staged/u1/shot.png";

		function stubUpload() {
			vi.stubGlobal(
				"fetch",
				vi.fn().mockResolvedValue({
					ok: true,
					json: async () => ({ path: staged, alt: "shot" }),
				}),
			);
		}

		function renderPane(target: PrPreview, onDecision = vi.fn()) {
			const result = render(
				<PrPreviewPane
					preview={target}
					sessionId="s1"
					cwd="/repo"
					onDecision={onDecision}
				/>,
			);
			return { ...result, onDecision };
		}

		async function attachScreenshot(target: PrPreview = preview) {
			stubUpload();
			const pane = renderPane(target);
			pasteImage("shot.png");
			await screen.findByAltText("screenshot");
			return pane;
		}

		async function attachThenReject() {
			const pane = await attachScreenshot();
			fireEvent.click(screen.getByRole("button", { name: "Reject" }));
			pane.unmount();
		}

		it("shows the attachment again in the preview re-proposed after a rejection", async () => {
			await attachThenReject();

			const { onDecision } = renderPane(retry);

			const img = (await screen.findByAltText(
				"screenshot",
			)) as HTMLImageElement;
			expect(img.getAttribute("src")).toBe(
				`/api/pr-preview/image?path=${encodeURIComponent(staged)}`,
			);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }));
			expect(onDecision).toHaveBeenLastCalledWith(
				"approve",
				expect.objectContaining({
					screenshots: [{ path: staged, alt: "shot" }],
				}),
			);
		});

		it("lets the reviewer remove a carried-over screenshot before approving", async () => {
			await attachThenReject();

			const { onDecision } = renderPane(retry);
			await screen.findByAltText("screenshot");

			fireEvent.click(
				screen.getByRole("button", { name: "Remove screenshot" }),
			);
			expect(screen.queryByAltText("screenshot")).toBeNull();

			fireEvent.click(screen.getByRole("button", { name: "Approve" }));
			expect(onDecision).toHaveBeenLastCalledWith(
				"approve",
				expect.objectContaining({ screenshots: [] }),
			);
		});

		it("forgets the attachment once a preview is approved", async () => {
			const pane = await attachScreenshot();
			fireEvent.click(screen.getByRole("button", { name: "Approve" }));
			pane.unmount();

			renderPane(retry);

			expect(screen.queryByAltText("screenshot")).toBeNull();
		});

		it("keeps an issue preview's screenshots out of a PR preview", async () => {
			const issue: PrPreview = {
				...preview,
				requestId: "i1",
				kind: "github-issue",
			};
			const pane = await attachScreenshot(issue);
			fireEvent.click(screen.getByRole("button", { name: "Reject" }));
			pane.unmount();

			renderPane(retry);

			expect(screen.queryByAltText("screenshot")).toBeNull();
		});
	});

	describe("backlog item previews", () => {
		const item: PrPreview = {
			requestId: "b1",
			title: "Preview never opens",
			body: "**Type:** bug\n\n## Description\n\nThe pane stays shut",
			prNumber: null,
			kind: "backlog-item",
			itemType: "bug",
		};

		it("shows a type chip instead of a PR chip", () => {
			render(<PrPreviewPane preview={item} onDecision={vi.fn()} />);

			expect(screen.getByText("Bug")).toBeTruthy();
			expect(screen.queryByText("New PR")).toBeNull();
		});

		it("shows a Story chip for a story", () => {
			render(
				<PrPreviewPane
					preview={{ ...item, itemType: "story" }}
					onDecision={vi.fn()}
				/>,
			);

			expect(screen.getByText("Story")).toBeTruthy();
		});

		it("Shift+click on Approve without the canStart marker sends no autostart", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={item} onDecision={onDecision} />);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }), {
				shiftKey: true,
			});
			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.not.objectContaining({ autostart: true }),
			);
		});

		it("Shift+click on Approve sends autostart on a startable preview", () => {
			const onDecision = vi.fn();
			render(
				<PrPreviewPane
					preview={{ ...item, canStart: true }}
					onDecision={onDecision}
				/>,
			);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }), {
				shiftKey: true,
			});
			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ autostart: true }),
			);
		});

		it("plain Approve on a startable preview sends no autostart", () => {
			const onDecision = vi.fn();
			render(
				<PrPreviewPane
					preview={{ ...item, canStart: true }}
					onDecision={onDecision}
				/>,
			);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }));
			expect(onDecision.mock.calls[0][1]).not.toHaveProperty("autostart");
		});

		it("offers no screenshot UI and ignores a pasted image", async () => {
			const fetchMock = vi.fn();
			vi.stubGlobal("fetch", fetchMock);

			render(<PrPreviewPane preview={item} cwd="/repo" onDecision={vi.fn()} />);
			expect(screen.queryByText(/attach a screenshot/)).toBeNull();

			pasteImage("shot.png");
			await Promise.resolve();

			expect(fetchMock).not.toHaveBeenCalled();
			expect(screen.queryByAltText("screenshot")).toBeNull();
		});

		it("supports drag-select inline commenting", () => {
			const onDecision = vi.fn();
			const { container } = render(
				<PrPreviewPane preview={item} onDecision={onDecision} />,
			);

			addComment(container, "stays shut", "which pane?");

			expect(container.querySelector("mark.pr-comment")?.textContent).toBe(
				"stays shut",
			);
			fireEvent.click(
				screen.getByRole("button", { name: /Request changes \(1\)/ }),
			);
			expect(onDecision).toHaveBeenCalledWith("reject", {
				comments: [{ quote: "stays shut", note: "which pane?" }],
				screenshots: [],
				reviewAfter: false,
				announceAfter: false,
				draft: false,
				autoMerge: false,
			});
		});

		it("offers no chain toggles", () => {
			render(<PrPreviewPane preview={item} onDecision={vi.fn()} />);

			expect(screen.queryByLabelText("Review PR")).toBeNull();
			expect(screen.queryByLabelText("Post to Slack")).toBeNull();
			expect(screen.queryByLabelText("Draft")).toBeNull();
		});
	});

	describe("pr comment previews", () => {
		const prComment: PrPreview = {
			requestId: "p1",
			title: "Comment on src/foo.ts:42",
			body: "This branch swallows the error silently",
			prNumber: null,
			kind: "pr-comment",
		};

		it("shows a neutral comment chip with no PR chain or screenshot UI", () => {
			render(<PrPreviewPane preview={prComment} onDecision={vi.fn()} />);

			expect(screen.getByText("PR comment")).toBeTruthy();
			expect(screen.queryByText("New PR")).toBeNull();
			expect(screen.queryByLabelText("Review PR")).toBeNull();
			expect(screen.queryByLabelText("Post to Slack")).toBeNull();
			expect(screen.queryByLabelText("Draft")).toBeNull();
			expect(screen.queryByText(/attach a screenshot/)).toBeNull();
		});

		it("stays neutral when the preview carries a PR number", () => {
			render(
				<PrPreviewPane
					preview={{ ...prComment, prNumber: 42 }}
					onDecision={vi.fn()}
				/>,
			);

			expect(screen.getByText("PR comment")).toBeTruthy();
			expect(screen.queryByText("Update #42")).toBeNull();
			expect(screen.queryByLabelText("Review PR")).toBeNull();
		});

		it("returns each inline comment with Request changes", () => {
			const onDecision = vi.fn();
			const { container } = render(
				<PrPreviewPane preview={prComment} onDecision={onDecision} />,
			);

			addComment(container, "swallows the error", "name the error");

			fireEvent.click(
				screen.getByRole("button", { name: /Request changes \(1\)/ }),
			);
			expect(onDecision).toHaveBeenCalledWith("reject", {
				comments: [{ quote: "swallows the error", note: "name the error" }],
				screenshots: [],
				reviewAfter: false,
				announceAfter: false,
				draft: false,
				autoMerge: false,
			});
		});
	});

	describe("github issue comment previews", () => {
		const issueComment: PrPreview = {
			requestId: "g1",
			title: "Comment on acme/widgets#42",
			body: "Fixed by the latest release",
			prNumber: null,
			kind: "github-issue-comment",
		};

		it("shows a neutral comment chip with no PR chain or screenshot UI", () => {
			render(<PrPreviewPane preview={issueComment} onDecision={vi.fn()} />);

			expect(screen.getByText("GitHub issue comment")).toBeTruthy();
			expect(screen.queryByText("New PR")).toBeNull();
			expect(screen.queryByLabelText("Review PR")).toBeNull();
			expect(screen.queryByLabelText("Post to Slack")).toBeNull();
			expect(screen.queryByLabelText("Draft")).toBeNull();
			expect(screen.queryByText(/attach a screenshot/)).toBeNull();
		});

		it("returns each inline comment with Request changes", () => {
			const onDecision = vi.fn();
			const { container } = render(
				<PrPreviewPane preview={issueComment} onDecision={onDecision} />,
			);

			addComment(container, "latest release", "name the version");

			fireEvent.click(
				screen.getByRole("button", { name: /Request changes \(1\)/ }),
			);
			expect(onDecision).toHaveBeenCalledWith("reject", {
				comments: [{ quote: "latest release", note: "name the version" }],
				screenshots: [],
				reviewAfter: false,
				announceAfter: false,
				draft: false,
				autoMerge: false,
			});
		});
	});

	describe("github issue create previews", () => {
		const newIssue: PrPreview = {
			requestId: "n1",
			title: "Crash on load",
			body: "Details about the crash",
			prNumber: null,
			kind: "github-issue",
			metadata: [
				{ label: "Repository", value: "acme/widgets" },
				{ label: "Type", value: "Epic" },
				{ label: "Labels", value: "bug, needs triage" },
			],
		};

		it("names the pane as a new issue and lists its metadata above the body", () => {
			const { container } = render(
				<PrPreviewPane preview={newIssue} onDecision={vi.fn()} />,
			);

			expect(screen.getByText("New GitHub issue")).toBeTruthy();
			expect(screen.getByText("acme/widgets")).toBeTruthy();
			expect(screen.getByText("bug, needs triage")).toBeTruthy();
			expect(container.querySelector(".markdown")?.textContent?.trim()).toBe(
				"Details about the crash",
			);
		});

		it("stages a pasted screenshot and shows it in the Screenshots section", async () => {
			const fetchMock = vi.fn().mockResolvedValue({
				ok: true,
				json: async () => ({ path: "/staged/u1/shot.png", alt: "shot" }),
			});
			vi.stubGlobal("fetch", fetchMock);

			render(
				<PrPreviewPane preview={newIssue} cwd="/repo" onDecision={vi.fn()} />,
			);
			pasteImage("shot.png");

			await screen.findByAltText("screenshot");
			expect(screen.getByRole("heading", { name: "Screenshots" })).toBeTruthy();
			expect(fetchMock.mock.calls[0][0] as string).toContain(
				"/api/pr-preview/upload-image?",
			);
		});

		it("sends the screenshots on approve but not on reject", async () => {
			vi.stubGlobal(
				"fetch",
				vi.fn().mockResolvedValue({
					ok: true,
					json: async () => ({ path: "/staged/u1/shot.png", alt: "shot" }),
				}),
			);
			const onDecision = vi.fn();
			render(
				<PrPreviewPane
					preview={newIssue}
					cwd="/repo"
					onDecision={onDecision}
				/>,
			);
			pasteImage("shot.png");
			await screen.findByAltText("screenshot");

			fireEvent.click(screen.getByRole("button", { name: "Reject" }));
			expect(onDecision).toHaveBeenLastCalledWith(
				"reject",
				expect.objectContaining({ screenshots: [] }),
			);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }));
			expect(onDecision).toHaveBeenLastCalledWith(
				"approve",
				expect.objectContaining({
					screenshots: [{ path: "/staged/u1/shot.png", alt: "shot" }],
				}),
			);
		});

		it("offers no chain toggles", () => {
			render(<PrPreviewPane preview={newIssue} onDecision={vi.fn()} />);

			expect(screen.queryByLabelText("Review PR")).toBeNull();
			expect(screen.queryByLabelText("Post to Slack")).toBeNull();
			expect(screen.queryByLabelText("Draft")).toBeNull();
		});
	});

	describe("previews without screenshot capture", () => {
		const kinds = [
			"backlog-item",
			"pr-comment",
			"miro-board",
			"slack-post",
		] as const;

		it.each(kinds)("offers no screenshot UI for %s", async (kind) => {
			const fetchMock = vi.fn();
			vi.stubGlobal("fetch", fetchMock);

			render(
				<PrPreviewPane
					preview={{ ...preview, requestId: `ns-${kind}`, kind }}
					cwd="/repo"
					onDecision={vi.fn()}
				/>,
			);
			expect(screen.queryByText(/attach a screenshot/)).toBeNull();

			pasteImage("shot.png");
			await Promise.resolve();

			expect(fetchMock).not.toHaveBeenCalled();
			expect(screen.queryByAltText("screenshot")).toBeNull();
		});
	});

	describe("Slack thread reply previews", () => {
		const reply: PrPreview = {
			...preview,
			kind: "slack-post",
			alsoToChannel: false,
		};
		const toggle = () =>
			screen.queryByLabelText<HTMLInputElement>("Also send to channel");

		it.each([true, false])(
			"starts the checkbox at %s and approves with the changed value",
			(requested) => {
				const onDecision = vi.fn();
				render(
					<PrPreviewPane
						preview={{ ...reply, alsoToChannel: requested }}
						onDecision={onDecision}
					/>,
				);
				expect(toggle()?.checked).toBe(requested);

				fireEvent.click(toggle() as HTMLInputElement);
				fireEvent.click(screen.getByRole("button", { name: "Approve" }));

				expect(onDecision).toHaveBeenCalledWith(
					"approve",
					expect.objectContaining({ alsoToChannel: !requested }),
				);
			},
		);

		it("shows no checkbox when the message is not a thread reply", () => {
			render(
				<PrPreviewPane
					preview={{ ...reply, alsoToChannel: undefined }}
					onDecision={vi.fn()}
				/>,
			);
			expect(toggle()).toBeNull();
		});
	});

	describe("github issue edit previews", () => {
		const issueEdit: PrPreview = {
			requestId: "e1",
			title: "Edit acme/widgets#42: Tidy the history",
			body: "## Notes\n\nlots of noise here",
			prNumber: null,
			kind: "github-issue-edit",
		};

		const collapse = () =>
			fireEvent.click(screen.getByRole("button", { name: "Collapse" }));

		it("shows a pre-staged screenshot beside the body and approves it with a pasted one", async () => {
			vi.stubGlobal(
				"fetch",
				vi.fn().mockResolvedValue({
					ok: true,
					json: async () => ({ path: "/staged/u1/shot.png", alt: "shot" }),
				}),
			);
			const onDecision = vi.fn();
			render(
				<PrPreviewPane
					preview={{
						...issueEdit,
						requestId: "e-shots",
						screenshots: [{ path: "/staged/crash.png", alt: "Crash" }],
					}}
					cwd="/repo"
					onDecision={onDecision}
				/>,
			);
			expect(screen.getByRole("heading", { name: "Screenshots" })).toBeTruthy();

			pasteImage("shot.png");
			await waitFor(() =>
				expect(screen.getAllByAltText("screenshot")).toHaveLength(2),
			);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }));
			expect(onDecision).toHaveBeenLastCalledWith(
				"approve",
				expect.objectContaining({
					body: issueEdit.body,
					screenshots: [
						{ path: "/staged/crash.png", alt: "Crash" },
						{ path: "/staged/u1/shot.png", alt: "shot" },
					],
				}),
			);
		});

		it("wraps the selection in a details block shown in the pane", () => {
			const { container } = render(
				<PrPreviewPane preview={issueEdit} onDecision={vi.fn()} />,
			);

			selectText(container, "lots of noise");
			collapse();

			const details = container.querySelector("details");
			expect(details?.querySelector("summary")?.textContent).toBe(
				"Click to expand",
			);
			expect(details?.textContent).toContain("lots of noise here");
			expect(screen.queryByText("Comments (1)")).toBeNull();
			expect(container.querySelector("mark.pr-comment")).toBeNull();
		});

		it("sends the collapsed markdown as the body on approve", () => {
			const onDecision = vi.fn();
			const { container } = render(
				<PrPreviewPane preview={issueEdit} onDecision={onDecision} />,
			);

			selectText(container, "lots of noise");
			collapse();
			fireEvent.click(screen.getByRole("button", { name: "Approve" }));

			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({
					body: "## Notes\n\n<details>\n<summary>Click to expand</summary>\n\nlots of noise here\n\n</details>",
				}),
			);
		});

		it("sends the edited body with Request changes alongside the comments", () => {
			const onDecision = vi.fn();
			const { container } = render(
				<PrPreviewPane preview={issueEdit} onDecision={onDecision} />,
			);

			selectText(container, "lots of noise");
			collapse();
			addComment(container, "Notes", "name the section");
			fireEvent.click(
				screen.getByRole("button", { name: /Request changes \(1\)/ }),
			);

			expect(onDecision).toHaveBeenCalledWith(
				"reject",
				expect.objectContaining({
					comments: [{ quote: "Notes", note: "name the section" }],
					body: expect.stringContaining("<summary>Click to expand</summary>"),
				}),
			);
		});

		it("still returns an unedited body when nothing was collapsed", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={issueEdit} onDecision={onDecision} />);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }));

			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ body: issueEdit.body }),
			);
		});

		it("links the issue reference in the title to GitHub", () => {
			render(
				<PrPreviewPane
					preview={{
						...issueEdit,
						title: "Edit staff0rd/sandbox#8: Tidy the history",
					}}
					onDecision={vi.fn()}
				/>,
			);

			const link = screen.getByRole("link", { name: "staff0rd/sandbox#8" });
			expect(link.getAttribute("href")).toBe(
				"https://github.com/staff0rd/sandbox/issues/8",
			);
			expect(screen.getByText(/Tidy the history/)).toBeTruthy();
		});

		it("shows an Edit GitHub issue chip with no PR chain or screenshot UI", () => {
			render(<PrPreviewPane preview={issueEdit} onDecision={vi.fn()} />);

			expect(screen.getByText("Edit GitHub issue")).toBeTruthy();
			expect(screen.queryByText("New PR")).toBeNull();
			expect(screen.queryByLabelText("Review PR")).toBeNull();
			expect(screen.queryByLabelText("Post to Slack")).toBeNull();
			expect(screen.queryByLabelText("Draft")).toBeNull();
			expect(screen.queryByText(/attach a screenshot/)).toBeNull();
		});
	});

	describe("acceptance criteria outliner", () => {
		const criteriaBody = [
			"## Background",
			"",
			"why",
			"",
			"## Acceptance criteria",
			"",
			"1. first",
			"   1. nested",
			"",
			"## Notes",
			"",
			"tail",
		].join("\n");

		const issueEdit: PrPreview = {
			requestId: "e2",
			title: "Edit acme/widgets#7: Tidy the criteria",
			body: criteriaBody,
			prNumber: null,
			kind: "github-issue-edit",
		};

		const row = (number: string) =>
			screen.getByLabelText(`Criterion ${number}`) as HTMLTextAreaElement;

		it("replaces the section with a row per criterion at its source depth", () => {
			const { container } = render(
				<PrPreviewPane preview={issueEdit} onDecision={vi.fn()} />,
			);

			expect(row("1").value).toBe("first");
			expect(row("1.1").value).toBe("nested");
			expect(screen.getByText("1.1.")).toBeTruthy();
			expect(container.querySelector("ol")).toBeNull();
			expect(container.textContent).toContain("Background");
			expect(container.textContent).toContain("tail");
		});

		it("rewrites only the criteria section when a row is edited", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={issueEdit} onDecision={onDecision} />);

			fireEvent.change(row("1"), { target: { value: "first edited" } });
			fireEvent.click(screen.getByRole("button", { name: "Approve" }));

			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({
					body: criteriaBody.replace("1. first", "1. first edited"),
				}),
			);
		});

		it("pushes the body unchanged when no criterion is touched", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={issueEdit} onDecision={onDecision} />);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }));

			expect(onDecision).toHaveBeenCalledWith(
				"approve",
				expect.objectContaining({ body: criteriaBody }),
			);
		});

		it("leaves a bulleted section rendered as markdown", () => {
			const { container } = render(
				<PrPreviewPane
					preview={{
						...issueEdit,
						requestId: "e3",
						body: "## Acceptance criteria\n\n- first\n- second",
					}}
					onDecision={vi.fn()}
				/>,
			);

			expect(screen.queryByLabelText("Criterion 1")).toBeNull();
			expect(container.querySelector("ul")).toBeTruthy();
		});

		const sectionBody = (...items: string[]) =>
			[
				"## Background",
				"",
				"why",
				"",
				"## Acceptance criteria",
				"",
				...items,
				"",
				"## Notes",
				"",
				"tail",
			].join("\n");

		const openWith = (requestId: string, ...items: string[]) => {
			const onDecision = vi.fn();
			render(
				<PrPreviewPane
					preview={{ ...issueEdit, requestId, body: sectionBody(...items) }}
					onDecision={onDecision}
				/>,
			);
			return onDecision;
		};

		const pushedBody = (onDecision: ReturnType<typeof vi.fn>) => {
			fireEvent.click(screen.getByRole("button", { name: "Approve" }));
			const [, payload] = onDecision.mock.calls[0] as [
				string,
				{ body: string },
			];
			return payload.body;
		};

		const caretEnd = (field: HTMLTextAreaElement) => {
			field.setSelectionRange(field.value.length, field.value.length);
		};

		it("Enter splits a criterion into a sibling at the same depth", () => {
			const onDecision = openWith("k1", "1. first");
			const field = row("1");
			caretEnd(field);

			fireEvent.keyDown(field, { key: "Enter" });
			fireEvent.change(row("2"), { target: { value: "second" } });

			expect(pushedBody(onDecision)).toBe(sectionBody("1. first", "1. second"));
		});

		it("Tab indents a criterion three spaces under the one above", () => {
			const onDecision = openWith("k2", "1. first", "1. second");

			fireEvent.keyDown(row("2"), { key: "Tab" });

			expect(screen.getByLabelText("Criterion 1.1")).toBeTruthy();
			expect(pushedBody(onDecision)).toBe(
				sectionBody("1. first", "   1. second"),
			);
		});

		it("Shift+Tab outdents a criterion and carries its children", () => {
			const onDecision = openWith(
				"k3",
				"1. first",
				"   1. second",
				"      1. third",
			);

			fireEvent.keyDown(row("1.1"), { key: "Tab", shiftKey: true });

			expect(pushedBody(onDecision)).toBe(
				sectionBody("1. first", "1. second", "   1. third"),
			);
		});

		it("Alt+Down moves a criterion below its next sibling with its children", () => {
			const onDecision = openWith("k4", "1. a", "   1. a1", "1. b");

			fireEvent.keyDown(row("1"), { key: "ArrowDown", altKey: true });

			expect(pushedBody(onDecision)).toBe(
				sectionBody("1. b", "1. a", "   1. a1"),
			);
		});

		it("Alt+Up moves a criterion above its previous sibling with its children", () => {
			const onDecision = openWith("k5", "1. a", "1. b", "   1. b1");

			fireEvent.keyDown(row("2"), { key: "ArrowUp", altKey: true });

			expect(pushedBody(onDecision)).toBe(
				sectionBody("1. b", "   1. b1", "1. a"),
			);
		});

		it("Backspace on an empty criterion removes the row", () => {
			const onDecision = openWith("k6", "1. a", "1.", "1. c");

			fireEvent.keyDown(row("2"), { key: "Backspace" });

			expect(pushedBody(onDecision)).toBe(sectionBody("1. a", "1. c"));
		});

		it("adds and deletes criteria from the row controls", () => {
			const onDecision = openWith("k7", "1. first");

			fireEvent.click(
				screen.getByRole("button", { name: "Add criterion after 1" }),
			);
			fireEvent.change(row("2"), { target: { value: "second" } });
			fireEvent.click(
				screen.getByRole("button", { name: "Delete criterion 1" }),
			);

			expect(pushedBody(onDecision)).toBe(sectionBody("1. second"));
		});

		it("drops a criterion dragged by its grip below the last row", () => {
			const onDecision = openWith("k8", "1. a", "1. b", "1. c");
			const grip = screen.getByRole("button", { name: "Reorder criterion 1" });

			fireEvent.pointerDown(grip, { clientX: 0, clientY: 0 });
			fireEvent.pointerMove(grip, { clientX: 0, clientY: 999 });
			fireEvent.pointerUp(grip, { clientX: 0, clientY: 999 });

			expect(pushedBody(onDecision)).toBe(sectionBody("1. b", "1. c", "1. a"));
		});

		it("opens the outliner on an issue create preview", () => {
			render(
				<PrPreviewPane
					preview={{ ...issueEdit, requestId: "e5", kind: "github-issue" }}
					onDecision={vi.fn()}
				/>,
			);

			expect(screen.getByLabelText("Criterion 1")).toBeTruthy();
		});

		it("shows no outliner on a preview that is not editable", () => {
			render(
				<PrPreviewPane
					preview={{
						...issueEdit,
						requestId: "e4",
						kind: "github-issue-comment",
					}}
					onDecision={vi.fn()}
				/>,
			);

			expect(screen.queryByLabelText("Criterion 1")).toBeNull();
		});
	});

	describe("Collapse is confined to the editable kind", () => {
		const noCollapse = (p: PrPreview) => {
			const { container, unmount } = render(
				<PrPreviewPane preview={p} onDecision={vi.fn()} />,
			);
			selectText(container, "Adds x");
			expect(
				screen.getByRole("button", { name: "Add to review" }),
			).toBeTruthy();
			expect(screen.queryByRole("button", { name: "Collapse" })).toBeNull();
			unmount();
		};

		it("offers no Collapse button on a PR preview", () => {
			noCollapse(preview);
		});

		it("offers no Collapse button on an issue comment preview", () => {
			noCollapse({ ...preview, requestId: "i1", kind: "github-issue-comment" });
		});

		it("sends no body on a PR preview decision", () => {
			const onDecision = vi.fn();
			render(<PrPreviewPane preview={preview} onDecision={onDecision} />);

			fireEvent.click(screen.getByRole("button", { name: "Approve" }));

			expect(onDecision.mock.calls[0][1]).not.toHaveProperty("body");
		});
	});

	it("clears persisted comments once a decision is made", () => {
		const { container, unmount } = render(
			<PrPreviewPane preview={preview} onDecision={vi.fn()} />,
		);
		addComment(container, "Adds x", "say what x is");
		fireEvent.click(
			screen.getByRole("button", { name: /Request changes \(1\)/ }),
		);
		unmount();

		render(<PrPreviewPane preview={preview} onDecision={vi.fn()} />);
		expect(screen.queryByText("Comments (1)")).toBeNull();
	});
});

describe("PrPreviewPane send to agent", () => {
	const kinds: PrPreview[] = [
		{ ...preview, requestId: "s1", kind: "ask" },
		{ ...preview, requestId: "s2" },
		{ ...preview, requestId: "s3", kind: "github-issue-edit" },
	];

	afterEach(() => vi.useRealTimers());

	function renderLive(p: PrPreview, session = makeSessionInfo()) {
		const sendInput = vi.fn();
		const onDecision = vi.fn();
		const { container } = render(
			<PrPreviewPane
				preview={p}
				session={session}
				sessionId={session.id}
				sendInput={sendInput}
				onDecision={onDecision}
			/>,
		);
		return { container, sendInput, onDecision };
	}

	function typeNote(container: HTMLElement, note: string) {
		selectText(container, "Adds x");
		fireEvent.change(screen.getByPlaceholderText("Add a note…"), {
			target: { value: note },
		});
	}

	it.each(kinds)("offers both buttons on a $kind preview", (p) => {
		const { container } = renderLive(p);

		selectText(container, "Adds x");

		expect(screen.getByRole("button", { name: "Send to agent" })).toBeTruthy();
		expect(screen.getByRole("button", { name: "Add to review" })).toBeTruthy();
		expect(screen.queryByRole("button", { name: "Add comment" })).toBeNull();
	});

	it.each(kinds)(
		"pastes the quote and note into the session on a $kind preview without deciding",
		(p) => {
			vi.useFakeTimers();
			const { container, sendInput, onDecision } = renderLive(p);
			typeNote(container, "say what x is");

			fireEvent.click(screen.getByRole("button", { name: "Send to agent" }));

			const [id, pasted] = sendInput.mock.calls[0] as [string, string];
			expect(id).toBe("1");
			expect(pasted).toContain("Adds x");
			expect(pasted).toContain("say what x is");
			expect(screen.getByText("Comment sent to repo/session")).toBeTruthy();
			act(() => vi.runAllTimers());
			expect(sendInput).toHaveBeenLastCalledWith("1", "\r");
			expect(onDecision).not.toHaveBeenCalled();
			expect(screen.queryByText("Comments (1)")).toBeNull();
		},
	);

	it.each(kinds)(
		"queues Add to review for Request changes on a $kind preview",
		(p) => {
			const { container, sendInput, onDecision } = renderLive(p);
			typeNote(container, "say what x is");

			fireEvent.click(screen.getByRole("button", { name: "Add to review" }));
			fireEvent.click(
				screen.getByRole("button", { name: /Request changes \(1\)/ }),
			);

			expect(sendInput).not.toHaveBeenCalled();
			expect(onDecision.mock.calls[0][0]).toBe("reject");
			expect(onDecision.mock.calls[0][1].comments).toEqual([
				{ quote: "Adds x", note: "say what x is" },
			]);
		},
	);

	it("confirms which session the comment was sent to until dismissed", () => {
		vi.useFakeTimers();
		const { container } = renderLive(
			preview,
			makeSessionInfo({ name: "review-7" }),
		);
		typeNote(container, "say what x is");

		fireEvent.click(screen.getByRole("button", { name: "Send to agent" }));
		expect(screen.getByText("Comment sent to review-7")).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: "Close" }));
		act(() => vi.runAllTimers());
		expect(screen.queryByText("Comment sent to review-7")).toBeNull();
	});

	it.each([
		["stopped", makeSessionInfo({ status: "stopped" })],
		["closing", makeSessionInfo({ closing: true })],
	])(
		"disables Send to agent and queues on Enter when the session is %s",
		(_, session) => {
			const { container, sendInput } = renderLive(preview, session);
			typeNote(container, "say what x is");

			expect(
				screen
					.getByRole("button", { name: "Send to agent" })
					.hasAttribute("disabled"),
			).toBe(true);
			expect(
				screen.getByText(
					"Comments are unavailable — that session is no longer live.",
				),
			).toBeTruthy();
			fireEvent.keyDown(screen.getByPlaceholderText("Add a note…"), {
				key: "Enter",
			});
			expect(sendInput).not.toHaveBeenCalled();
			expect(screen.queryByText(/Comment sent to/)).toBeNull();
			expect(screen.getByText("Comments (1)")).toBeTruthy();
		},
	);
});

describe("PrPreviewPane width toggle", () => {
	it("shows the expanded toggle on an ask preview", () => {
		render(
			<SplitPanelContext.Provider
				value={{ mode: "full", full: true, onToggleMode: vi.fn() }}
			>
				<PrPreviewPane
					preview={{ ...preview, kind: "ask" }}
					onDecision={vi.fn()}
				/>
			</SplitPanelContext.Provider>,
		);

		expect(
			screen
				.getByLabelText("Show terminal beside preview")
				.getAttribute("aria-pressed"),
		).toBe("true");
	});
});
