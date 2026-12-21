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

export function withDoingOption(command: Command, unless?: string): Command {
	return (
		command
			.option(
				"--doing <text>",
				`Required${unless ? ` unless --${unless}` : ""}. Say what you are doing in plain words, such as "Opening order 1042"; the user sees it on the page (${LIMIT})`,
				doingArgument,
			)
			// why: commander's own missing-option error cannot name the limit
			.hook("preAction", (_command, action) => {
				if (unless && action.opts()[unless]) return;
				if (action.opts().doing === undefined)
					action.error(
						`error: required option '--doing <text>' not specified. Say what you are doing in ${LIMIT}.`,
					);
			})
	);
}
