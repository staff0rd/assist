import Stack from "@mui/material/Stack";
import type { ReactNode, RefObject } from "react";
import { SegmentedRadio } from "./SegmentedRadioGroup/SegmentedRadio";
import { segmentedRadioKeyHandler } from "./SegmentedRadioGroup/segmentedRadioKeyHandler";
import { useFocusCheckedOnChange } from "./SegmentedRadioGroup/useFocusCheckedOnChange";

const groupSx = {
	border: 1,
	borderColor: "divider",
	borderRadius: 1,
	height: 40,
	p: "2px",
	flexShrink: 0,
} as const;

export function SegmentedRadioGroup({
	label,
	options,
	value,
	onChange,
	optionLabel = (option) => option,
	groupRef,
	autoFocus,
	onTrack,
	onToggleRow,
	disabled = false,
}: {
	label: string;
	options: readonly string[];
	value: string;
	onChange: (value: string) => void;
	optionLabel?: (option: string) => ReactNode;
	groupRef: RefObject<HTMLDivElement | null>;
	autoFocus: boolean;
	onTrack: () => void;
	onToggleRow?: () => void;
	disabled?: boolean;
}) {
	useFocusCheckedOnChange(groupRef, value);

	return (
		<Stack
			ref={groupRef}
			direction="row"
			role="radiogroup"
			aria-label={label}
			aria-disabled={disabled || undefined}
			spacing="2px"
			onFocus={onTrack}
			onKeyDown={segmentedRadioKeyHandler(
				options,
				value,
				onChange,
				onToggleRow,
			)}
			sx={groupSx}
		>
			{options.map((option) => (
				<SegmentedRadio
					key={option}
					value={option}
					label={optionLabel(option)}
					checked={option === value}
					autoFocus={autoFocus}
					disabled={disabled}
					onSelect={() => onChange(option)}
				/>
			))}
		</Stack>
	);
}
