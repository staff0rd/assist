export const refineRailItemSx = {
	alignItems: "stretch",
	"& .refine-rail-arrows": { opacity: 0, transition: "opacity .2s ease" },
	"&:hover .refine-rail-arrows, &:focus-within .refine-rail-arrows": {
		opacity: 1,
	},
	"@media (hover: none)": { "& .refine-rail-arrows": { opacity: 1 } },
} as const;
