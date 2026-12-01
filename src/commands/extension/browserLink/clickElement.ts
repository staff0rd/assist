const POINTER_STEPS = [
	"pointerover",
	"pointerenter",
	"mouseover",
	"mouseenter",
	"pointerdown",
	"mousedown",
	"focus",
	"pointerup",
	"mouseup",
	"click",
] as const;

function pointerEventClass(): typeof MouseEvent {
	return typeof PointerEvent === "function" ? PointerEvent : MouseEvent;
}

function dispatchStep(
	element: Element,
	step: (typeof POINTER_STEPS)[number],
	init: MouseEventInit,
): void {
	if (step === "focus") {
		(element as HTMLElement).focus?.();
		return;
	}
	const EventClass = step.startsWith("pointer")
		? pointerEventClass()
		: MouseEvent;
	const bubbles = !step.endsWith("enter");
	element.dispatchEvent(
		new EventClass(step, { ...init, bubbles, cancelable: bubbles }),
	);
}

export function clickElement(element: Element, ref: string): void {
	if ((element as HTMLButtonElement).disabled)
		throw new Error(`${ref} is disabled`);
	element.scrollIntoView?.({ block: "center", inline: "center" });
	const rect = element.getBoundingClientRect();
	const init: MouseEventInit = {
		clientX: rect.left + rect.width / 2,
		clientY: rect.top + rect.height / 2,
		button: 0,
		composed: true,
	};
	for (const step of POINTER_STEPS) dispatchStep(element, step, init);
}
