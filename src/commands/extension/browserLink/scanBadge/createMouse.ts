import { addOutline } from "./addOutline";
import { addRipples } from "./addRipples";
import type { buildScanBadge } from "./buildScanBadge";
import { glideMouse } from "./glideMouse";
import type { Point } from "./pointOnGlide";
import { prefersStill } from "./prefersStill";

const PRESS_MS = 150;
const PRESSED_SCALE = 0.8;

export type MouseTarget = Point & { width: number; height: number };

export type MouseGesture = "click" | "outline";

type Badge = ReturnType<typeof buildScanBadge>;

function viewportCentre(): Point {
	return { x: globalThis.innerWidth / 2, y: globalThis.innerHeight / 2 };
}

export function createMouse() {
	let position: Point | undefined;
	let latest = 0;

	return {
		async act(
			{ mouse, marks }: Badge,
			target: MouseTarget,
			gesture: MouseGesture,
		): Promise<void> {
			const turn = ++latest;
			const place = (point: Point, scale = 1): void => {
				if (turn !== latest) return;
				position = point;
				mouse.style.transform = `translate(${point.x}px, ${point.y}px) scale(${scale})`;
			};
			const from = position ?? viewportCentre();
			const still = prefersStill();
			mouse.classList.add("shown");
			if (!still && !document.hidden) {
				place(from);
				await glideMouse(from, target, place);
			}
			place(target);
			if (document.hidden) return;
			if (gesture === "outline") addOutline(marks, target, still);
			else {
				if (!still) place(target, PRESSED_SCALE);
				addRipples(marks, target, still);
			}
			await new Promise((resolve) => setTimeout(resolve, PRESS_MS));
			place(target);
		},
	};
}
