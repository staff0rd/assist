import Box from "@mui/material/Box";
import MenuItem from "@mui/material/MenuItem";
import { useHighlightScroll } from "../useHighlightScroll";
import { repoName } from "../repoName";

export function RepoMenuItem({
	cwd,
	selected,
	highlighted,
	onHover,
	onSelect,
}: {
	cwd: string;
	selected: boolean;
	highlighted: boolean;
	onHover: () => void;
	onSelect: () => void;
}) {
	const ref = useHighlightScroll(highlighted);

	return (
		<MenuItem
			ref={ref}
			selected={selected}
			title={cwd}
			onClick={onSelect}
			onMouseEnter={onHover}
			sx={{
				fontSize: 12,
				display: "flex",
				justifyContent: "space-between",
				gap: 1,
				...(highlighted && { bgcolor: "action.hover" }),
			}}
		>
			<Box
				component="span"
				sx={{
					minWidth: 0,
					overflow: "hidden",
					textOverflow: "ellipsis",
					whiteSpace: "nowrap",
				}}
			>
				{repoName(cwd)}
			</Box>
		</MenuItem>
	);
}
