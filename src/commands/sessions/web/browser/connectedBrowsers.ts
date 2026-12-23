import { respondJson } from "../../../../shared/web";
import { browserLink } from "./browserLink";
import { cliOnly } from "./cliOnly";

export const connectedBrowsers = cliOnly((_body, _req, res) =>
	respondJson(res, 200, { browsers: browserLink.browsers() }),
);
