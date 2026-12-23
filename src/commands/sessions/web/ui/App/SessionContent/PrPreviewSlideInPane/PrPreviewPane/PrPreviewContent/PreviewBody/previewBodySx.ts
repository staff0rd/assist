import type { Theme } from "@mui/material";
import { markdownContentSx } from "../../../../../../../../../backlog/web/ui/components/markdownSx";
import { diffMarksSx } from "./previewBodySx/diffMarksSx";
import { slateDocSx } from "../../../../../../designSystem/slateDocSx";

export const previewBodySx = (theme: Theme) => ({
	flex: 1,
	overflow: "auto",
	position: "relative",
	userSelect: "none",
	cursor: "text",
	wordBreak: "break-word",
	"& .markdown": { ...markdownContentSx(theme), maxWidth: "none" },
	"& a": { color: "primary.main" },
	"& mark.pr-comment": {
		color: "inherit",
		borderRadius: "2px",
	},
	...slateDocSx(theme),
	...diffMarksSx(theme),
});
