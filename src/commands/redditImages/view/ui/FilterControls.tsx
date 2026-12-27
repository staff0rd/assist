import type { ImageFilter } from "./filterImages";

export function FilterControls({
	filter: { title, minShortSide, unreadOnly },
	onChange,
}: {
	filter: ImageFilter;
	onChange: (change: Partial<ImageFilter>) => void;
}) {
	return (
		<>
			<input
				type="search"
				placeholder="Filter by post title"
				aria-label="Filter by post title"
				value={title}
				onChange={({ target }) => onChange({ title: target.value })}
			/>
			<select
				aria-label="Minimum size"
				value={minShortSide}
				onChange={({ target }) =>
					onChange({ minShortSide: Number(target.value) })
				}
			>
				<option value={0}>Any size</option>
				<option value={800}>800px and up</option>
				<option value={1080}>1080px and up</option>
			</select>
			<select
				aria-label="Read state"
				value={unreadOnly ? "unread" : "all"}
				onChange={({ target }) =>
					onChange({ unreadOnly: target.value === "unread" })
				}
			>
				<option value="all">Read and unread</option>
				<option value="unread">Not yet read</option>
			</select>
		</>
	);
}
