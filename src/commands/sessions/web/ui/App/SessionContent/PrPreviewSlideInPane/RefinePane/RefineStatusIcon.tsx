import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloudDoneIcon from "@mui/icons-material/CloudDone";
import ErrorIcon from "@mui/icons-material/Error";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import TimelapseIcon from "@mui/icons-material/Timelapse";
import type { RefineStoryStatus } from "./refineStoryStatus";

export function RefineStatusIcon({ status }: { status: RefineStoryStatus }) {
	const props = { fontSize: "small", sx: { mt: 0.25 } } as const;
	if (status === "pushed") return <CloudDoneIcon color="primary" {...props} />;
	if (status === "ok") return <CheckCircleIcon color="success" {...props} />;
	if (status === "work") return <ErrorIcon color="warning" {...props} />;
	if (status === "partial") return <TimelapseIcon color="success" {...props} />;
	return <RadioButtonUncheckedIcon color="disabled" {...props} />;
}
