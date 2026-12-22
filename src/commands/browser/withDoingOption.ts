import { type Command, InvalidArgumentError } from "commander";
import {
	DOING_MAX_CHARS,
	parseDoing,
} from "../extension/browserLink/parseDoing";

const LIMIT = `1 to ${DOING_MAX_CHARS} characters`;

function doingArgument(value: string): string {
	const doing = parseDoing(value);
	if (!doing) throw new InvalidArgumentError(`Expected ${LIMIT}.`);
	return doing;
}

type DoingNeed = { unless: string } | { with: string[] };

function describeNeed(need?: DoingNeed): string {
	if (!need) return "";
	return "unless" in need
		? ` unless --${need.unless}`
		: ` with ${need.with.map((name) => `--${name}`).join(" or ")}`;
}

function needsDoing(
	options: Record<string, unknown>,
	need?: DoingNeed,
): boolean {
	if (!need) return true;
	return "unless" in need
		? !options[need.unless]
		: need.with.some((name) => options[name] !== undefined);
}

export function withDoingOption(command: Command, need?: DoingNeed): Command {
	return (
		command
			.option(
				"--doing <text>",
				`Required${describeNeed(need)}. Say what you are doing in plain words, such as "Opening order 1042"; the user sees it on the page (${LIMIT})`,
				doingArgument,
			)
			// why: commander's own missing-option error cannot name the limit
			.hook("preAction", (_command, action) => {
				if (!needsDoing(action.opts(), need)) return;
				if (action.opts().doing === undefined)
					action.error(
						`error: required option '--doing <text>' not specified. Say what you are doing in ${LIMIT}.`,
					);
			})
	);
}
