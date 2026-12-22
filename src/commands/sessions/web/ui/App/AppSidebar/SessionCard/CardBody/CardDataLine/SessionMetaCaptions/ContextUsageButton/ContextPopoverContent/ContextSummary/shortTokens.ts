import { formatTokens } from "../../../../../../../../../../../../../shared/formatTokens";

export function shortTokens(tokens: number): string {
	return formatTokens(tokens).replace(/\.0(?=[kM]$)/, "");
}
