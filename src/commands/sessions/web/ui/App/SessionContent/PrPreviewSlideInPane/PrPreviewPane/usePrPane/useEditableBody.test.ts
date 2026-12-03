// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useEditableBody } from "./useEditableBody";

const body = "## Acceptance criteria\n\n1. Coaches stay ranked by <<activity>>";
const escaped = String.raw`## Acceptance criteria

1. Coaches stay ranked by \<\<activity>>`;

describe("useEditableBody", () => {
	it("pushes escaped criteria when approved without an outliner edit", () => {
		const { result } = renderHook(() => useEditableBody(body, true));
		expect(result.current.editedBody()).toBe(escaped);
		expect(result.current.criteria).toMatchObject({
			kind: "outline",
			items: [{ text: "Coaches stay ranked by <<activity>>", depth: 0 }],
		});
	});

	it("pushes already escaped criteria unchanged", () => {
		const { result } = renderHook(() => useEditableBody(escaped, true));
		expect(result.current.editedBody()).toBe(escaped);
	});

	it("leaves a read-only body untouched", () => {
		const { result } = renderHook(() => useEditableBody(body, false));
		expect(result.current.body).toBe(body);
		expect(result.current.editedBody()).toBeUndefined();
	});
});
