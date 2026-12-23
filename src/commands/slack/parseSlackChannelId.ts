import { InvalidArgumentError } from "commander";
import { isSlackChannelId } from "./isSlackChannelId";

export function parseSlackChannelId(value: string): string {
	const id = value.trim();
	if (isSlackChannelId(id)) return id;
	throw new InvalidArgumentError(
		"Expected a Slack channel id such as C012AB3CD, not a name.",
	);
}
