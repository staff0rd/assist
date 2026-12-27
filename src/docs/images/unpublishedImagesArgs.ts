export const unpublishedImagesArgs = [
	"-c",
	"core.autocrlf=false",
	"-c",
	"core.excludesFile=",
	"status",
	"--porcelain",
	"-z",
	"--no-renames",
	"--untracked-files=all",
	"--",
	"screenshots",
	"og.png",
];
