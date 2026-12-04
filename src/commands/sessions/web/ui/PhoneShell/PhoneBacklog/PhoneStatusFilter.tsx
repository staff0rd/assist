import Box from "@mui/material/Box";
import type { BacklogFilter } from "../../../../../backlog/web/parseBacklogFilter";
import { PhoneSegmented } from "../PhoneSegmented";

const filters: BacklogFilter[] = ["todo", "done", "all"];

const filterLabel = (filter: string) =>
	filter[0].toUpperCase() + filter.slice(1);

export function PhoneStatusFilter({
	value,
	onChange,
}: {
	value: BacklogFilter;
	onChange: (filter: BacklogFilter) => void;
}) {
	return (
		<Box sx={{ mb: 1 }}>
			<PhoneSegmented
				label="Status"
				options={filters}
				value={value}
				onChange={(filter) => onChange(filter as BacklogFilter)}
				optionLabel={filterLabel}
			/>
		</Box>
	);
}
