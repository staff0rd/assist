import { firefoxProfileName } from "../../../../shared/firefoxProfileName";
import { respondJson } from "../../../../shared/web";
import { browserLink } from "./browserLink";
import { cliOnly } from "./cliOnly";

export const issueAgentClaim = cliOnly((body, _req, res) => {
	const profile = firefoxProfileName.safeParse(
		(body as { profile?: unknown } | undefined)?.profile,
	);
	if (!profile.success)
		return respondJson(res, 400, { error: "Invalid agent profile" });
	respondJson(res, 200, { code: browserLink.issueAgentClaim(profile.data) });
});
