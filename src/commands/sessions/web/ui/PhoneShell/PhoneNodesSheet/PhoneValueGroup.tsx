import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type { Theme } from "@mui/material/styles";
import { nodeListSx } from "../../HomeNodeGate/nodeListSx";

type ValueRow = {
	key: string;
	label: string;
	value: string;
	color?: string;
	onClick?: () => void;
};

const pressedSx = {
	"&:active": { bgcolor: (t: Theme) => t.tokens.color.lineSoft },
} as const;

function ValueRowContent({ row }: { row: ValueRow }) {
	return (
		<>
			<Box component="span" sx={nodeListSx.grow}>
				{row.label}
			</Box>
			<Box
				component="span"
				sx={[
					nodeListSx.end,
					{ fontFamily: "fontFamilyMono" },
					row.color ? { color: row.color } : {},
				]}
			>
				{row.value}
			</Box>
			{row.onClick && (
				<ChevronRightIcon fontSize="small" sx={{ color: "text.disabled" }} />
			)}
		</>
	);
}

export function PhoneValueGroup({
	title,
	rows,
}: {
	title: string;
	rows: ValueRow[];
}) {
	return (
		<>
			<Box sx={nodeListSx.label}>{title}</Box>
			<Box sx={nodeListSx.group}>
				{rows.map((row) =>
					row.onClick ? (
						<ButtonBase
							key={row.key}
							sx={[nodeListSx.item, pressedSx]}
							onClick={row.onClick}
						>
							<ValueRowContent row={row} />
						</ButtonBase>
					) : (
						<Box key={row.key} sx={nodeListSx.item}>
							<ValueRowContent row={row} />
						</Box>
					),
				)}
			</Box>
		</>
	);
}
