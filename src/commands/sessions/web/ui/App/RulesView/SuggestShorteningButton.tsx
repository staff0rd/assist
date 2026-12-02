import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

export type SuggestShortening = {
	onSuggest: (() => void) | undefined;
	unavailable: string | undefined;
};

export function SuggestShorteningButton({
	onSuggest,
	unavailable,
}: SuggestShortening) {
	return (
		<>
			{!onSuggest && unavailable && (
				<Typography variant="caption" color="text.secondary">
					{unavailable}
				</Typography>
			)}
			<Button
				variant="contained"
				size="small"
				disabled={!onSuggest}
				onClick={onSuggest}
			>
				Suggest shortening
			</Button>
		</>
	);
}
