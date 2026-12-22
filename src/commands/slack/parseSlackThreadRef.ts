import { InvalidArgumentError } from "commander";

const MESSAGE_TS = /^\d{10}\.\d{6}$/;
const HTTPS_URL = /^https:\/\/\S+$/;
const PERMALINK_TS = /\/archives\/[^/?#]+\/p(\d{10})(\d{6})\b/;
const PERMALINK_THREAD_TS = /[?&]thread_ts=(\d{10}\.\d{6})\b/;

export type SlackThreadRef = {
	ts: string;
	permalink?: string;
};

export function parseSlackThreadRef(value: string): SlackThreadRef {
	const trimmed = value.trim();
	if (MESSAGE_TS.test(trimmed)) return { ts: trimmed };

	const permalink = HTTPS_URL.test(trimmed) ? trimmed : undefined;
	const thread = PERMALINK_THREAD_TS.exec(trimmed);
	if (thread) return { ts: thread[1], permalink };

	const message = PERMALINK_TS.exec(trimmed);
	if (message) return { ts: `${message[1]}.${message[2]}`, permalink };

	throw new InvalidArgumentError(
		"Expected a message ts (1712345678.123456) or a Slack archives permalink (https://<workspace>.slack.com/archives/<channel>/p1712345678123456).",
	);
}
