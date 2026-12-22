import { extname } from "node:path";

const OFFICE = "application/vnd.openxmlformats-officedocument";

const MIME_TYPES: Record<string, string> = {
	".avif": "image/avif",
	".bmp": "image/bmp",
	".css": "text/css",
	".csv": "text/csv",
	".doc": "application/msword",
	".docx": `${OFFICE}.wordprocessingml.document`,
	".eml": "message/rfc822",
	".gif": "image/gif",
	".gz": "application/gzip",
	".heic": "image/heic",
	".htm": "text/html",
	".html": "text/html",
	".ics": "text/calendar",
	".jpeg": "image/jpeg",
	".jpg": "image/jpeg",
	".js": "text/javascript",
	".json": "application/json",
	".m4a": "audio/mp4",
	".md": "text/markdown",
	".mov": "video/quicktime",
	".mp3": "audio/mpeg",
	".mp4": "video/mp4",
	".pdf": "application/pdf",
	".png": "image/png",
	".ppt": "application/vnd.ms-powerpoint",
	".pptx": `${OFFICE}.presentationml.presentation`,
	".rtf": "application/rtf",
	".svg": "image/svg+xml",
	".tif": "image/tiff",
	".tiff": "image/tiff",
	".txt": "text/plain",
	".wav": "audio/wav",
	".webm": "video/webm",
	".webp": "image/webp",
	".xls": "application/vnd.ms-excel",
	".xlsx": `${OFFICE}.spreadsheetml.sheet`,
	".xml": "text/xml",
	".zip": "application/zip",
};

// why: a browser also reports "" for a type it does not know
export function uploadMimeType(path: string): string {
	return MIME_TYPES[extname(path).toLowerCase()] ?? "";
}
