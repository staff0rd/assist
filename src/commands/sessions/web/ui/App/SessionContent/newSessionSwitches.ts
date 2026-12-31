import type { NewSessionSettings } from "../../../../shared/newSessionSettingsSchema";

type NewSessionSwitch = {
	key: "autoStart" | "yolo";
	label: string;
	hint: string;
	checked: boolean;
};

export function newSessionSwitches({
	yolo,
	autoStart,
}: NewSessionSettings): NewSessionSwitch[] {
	return [
		...(autoStart === undefined
			? []
			: [
					{
						key: "autoStart" as const,
						label: "Auto start",
						hint: "Starts the run once the backlog item it proposes is approved",
						checked: autoStart,
					},
				]),
		{
			key: "yolo",
			label: "Yolo",
			hint: "Answers its questions with the recommended options and approves the backlog item it proposes",
			checked: yolo,
		},
	];
}
