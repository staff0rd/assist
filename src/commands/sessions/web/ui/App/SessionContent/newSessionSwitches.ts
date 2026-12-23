import type { NewSessionSettings } from "../../../../shared/newSessionSettingsSchema";

type NewSessionSwitch = {
	key: keyof NewSessionSettings;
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
						hint: "Approves the backlog item it proposes and starts the run",
						checked: autoStart,
					},
				]),
		{
			key: "yolo",
			label: "Yolo",
			hint: "Answers its questions with the recommended options",
			checked: yolo,
		},
	];
}
