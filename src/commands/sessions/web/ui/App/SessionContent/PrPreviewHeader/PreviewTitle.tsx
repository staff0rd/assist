import { Link, Typography } from "@mui/material";
import type { PrPreview } from "../../../../../shared/SessionInfoBase";
import { splitPreviewTitle } from "./splitPreviewTitle";

export function PreviewTitle({ preview }: { preview: PrPreview }) {
	const titled = splitPreviewTitle(preview);
	return (
		<Typography variant="subtitle1" sx={{ flex: 1, fontWeight: 600 }}>
			{titled ? (
				<>
					{titled.before}
					<Link
						href={titled.url}
						target="_blank"
						rel="noreferrer"
						underline="hover"
					>
						{titled.reference}
					</Link>
					{titled.after}
				</>
			) : (
				preview.title
			)}
		</Typography>
	);
}
