import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ButtonBase, { type ButtonBaseProps } from "@mui/material/ButtonBase";
import Tooltip from "@mui/material/Tooltip";
import type { BrowserPrompt } from "../../shared/SessionInfoBase";
import { browserPromptHint } from "./browserPromptHint";
import { StopCardActivation } from "./StopCardActivation";
import { useShowBrowserPrompt } from "./useShowBrowserPrompt";

/** Names the Firefox prompt a session waits on; clicking brings it to the front. */
export function BrowserPromptButton({
	sessionId,
	prompt,
	...props
}: {
	sessionId: string;
	prompt: BrowserPrompt;
} & Pick<ButtonBaseProps, "sx" | "onKeyDown">) {
	const showBrowserPrompt = useShowBrowserPrompt();
	return (
		<StopCardActivation>
			<Tooltip title={browserPromptHint(prompt)} describeChild>
				<ButtonBase
					{...props}
					disableRipple
					onClick={() => void showBrowserPrompt(sessionId)}
				>
					Browser
					<OpenInNewIcon sx={{ fontSize: "1em" }} />
				</ButtonBase>
			</Tooltip>
		</StopCardActivation>
	);
}
