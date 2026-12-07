import ButtonBase from "@mui/material/ButtonBase";
import type { Theme } from "@mui/material/styles";
import { nodeListSx } from "../../../HomeNodeGate/nodeListSx";

const rowSx = {
	justifyContent: "center",
	color: "primary.main",
	"&:active": { bgcolor: (t: Theme) => t.tokens.color.lineSoft },
} as const;

type Props = { loading: boolean; onClick: () => void };

export function ShowMoreRow({ loading, onClick }: Props) {
	return (
		<ButtonBase
			sx={[nodeListSx.item, rowSx]}
			disabled={loading}
			onClick={onClick}
		>
			{loading ? "Loading…" : "Show more"}
		</ButtonBase>
	);
}
