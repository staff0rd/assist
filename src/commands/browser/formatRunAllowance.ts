import { formatLocalTime } from "../../shared/formatLocalTime";
import type { RunAllowance } from "../extension/browserLink/types";

export function formatRunAllowance(
	{ host, endsAt }: RunAllowance,
	timeZone?: string,
): string {
	return `ran without asking: scripts are allowed on ${host} until ${formatLocalTime(endsAt, timeZone)}`;
}
