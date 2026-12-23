import type { Point } from "./pointOnGlide";
import { prefersStill } from "./prefersStill";

const LOW_TARGET = 0.62;

export function moveStage(stage: HTMLElement, target?: Point): void {
	const classes = ["stage"];
	if (target)
		classes.push(
			"aside",
			target.y > globalThis.innerHeight * LOW_TARGET ? "top" : "bottom",
		);
	// why: a background tab does not run the move, so it would play when the tab appears
	if (document.hidden || prefersStill()) classes.push("still");
	stage.className = classes.join(" ");
}
