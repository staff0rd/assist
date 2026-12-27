import ChevronRightIcon from "@mui/icons-material/ChevronRight";

export function DisclosureChevron({ open }: { open: boolean }) {
	return (
		<ChevronRightIcon
			sx={{
				fontSize: 16,
				transform: open ? "rotate(90deg)" : "none",
				transition: "transform .2s ease",
				"@media (prefers-reduced-motion: reduce)": { transition: "none" },
			}}
		/>
	);
}
