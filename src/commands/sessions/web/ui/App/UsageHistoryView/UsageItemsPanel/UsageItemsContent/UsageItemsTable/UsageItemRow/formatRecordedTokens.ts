import { formatTokens } from "../../../../../../../../../../shared/formatTokens";

export function formatRecordedTokens(tokens: number | null): string {
	return tokens === null ? "—" : formatTokens(tokens);
}
