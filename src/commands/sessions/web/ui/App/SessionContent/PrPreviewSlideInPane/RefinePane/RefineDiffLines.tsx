import { Box } from "@mui/material";

const lineSx = (line: string) => {
	if (line.startsWith("+"))
		return { bgcolor: "success.main", color: "success.contrastText" };
	if (line.startsWith("-"))
		return { bgcolor: "error.main", color: "error.contrastText" };
	if (line.startsWith("@@")) return { color: "text.secondary" };
	return {};
};

export function RefineDiffLines({ diff }: { diff: string }) {
	const lines = diff === "" ? [] : diff.split("\n");
	if (lines.length === 0)
		return <Box sx={{ color: "text.secondary" }}>No change to the body.</Box>;
	return (
		<Box
			component="pre"
			aria-label="Body diff"
			sx={{
				m: 0,
				fontFamily: "fontFamilyMono",
				fontSize: "caption.fontSize",
				whiteSpace: "pre-wrap",
				wordBreak: "break-word",
				border: 1,
				borderColor: "divider",
				borderRadius: 1,
				overflow: "auto",
			}}
		>
			{lines.map((line, i) => (
				<Box
					key={`${i}-${line}`}
					component="span"
					sx={{ display: "block", px: 1, ...lineSx(line) }}
				>
					{line || " "}
				</Box>
			))}
		</Box>
	);
}
