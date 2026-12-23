import Box from "@mui/material/Box";
import type { SessionInfo } from "../../../../types";
import { cwdLabel } from "./cwdLabel";
import { SdkComposerHint } from "./SdkComposerHint";
import { sdkComposerSx } from "./sdkComposerSx";
import { SdkModelLabel } from "./SdkModelLabel";
import type { useSdkComposer } from "./useSdkComposer";

export function SdkComposerHintLine({
	c,
	session,
}: {
	c: ReturnType<typeof useSdkComposer>;
	session: SessionInfo;
}) {
	return (
		<Box sx={sdkComposerSx.hint}>
			<SdkComposerHint
				running={c.running}
				stopping={c.stopping}
				suggestion={Boolean(c.suggestion)}
				shellCwd={c.shell ? cwdLabel(session.cwd) : undefined}
				held={c.held}
				shellRunning={c.shellRunning}
			/>
			<SdkModelLabel session={session} />
		</Box>
	);
}
