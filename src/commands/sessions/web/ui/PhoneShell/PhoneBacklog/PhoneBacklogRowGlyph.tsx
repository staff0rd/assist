import CheckIcon from "@mui/icons-material/Check";
import DoNotDisturbAltIcon from "@mui/icons-material/DoNotDisturbAlt";
import type { BacklogStatus } from "../../../../../backlog/web/ui/types";
import { SessionStatusGlyph } from "../../App/AppSidebar/SessionCard/CardHeader/SessionStatusGlyph";

const iconSx = { gridColumn: 1, gridRow: 1, fontSize: 18, mt: "1px" } as const;

export function PhoneBacklogRowGlyph({
	status,
	running,
}: {
	status: BacklogStatus;
	running: boolean;
}) {
	if (status === "done")
		return (
			<CheckIcon
				sx={{ ...iconSx, color: "info.main" }}
				titleAccess="done"
				data-testid="backlog-done-glyph"
			/>
		);
	if (status === "wontdo")
		return (
			<DoNotDisturbAltIcon
				sx={{ ...iconSx, color: "text.disabled" }}
				titleAccess="won't do"
				data-testid="backlog-wontdo-glyph"
			/>
		);
	return <SessionStatusGlyph status={running ? "running" : "idle"} />;
}
