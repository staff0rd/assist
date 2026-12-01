import type { SessionToggle } from "../../../../../../../sessionToggles";

type ToggleSetters = {
	onSetAutoApprove: (enabled: boolean) => void;
	onSetYolo: (enabled: boolean) => void;
	onSetAutoAdvance: (enabled: boolean) => void;
};

export function toggleSetter(
	key: SessionToggle["key"],
	setters: ToggleSetters,
): (enabled: boolean) => void {
	const byKey = {
		autoApprove: setters.onSetAutoApprove,
		yolo: setters.onSetYolo,
		autoAdvance: setters.onSetAutoAdvance,
	};
	return byKey[key];
}
