import { cityHash64 } from "./cityHash64";

// Firefox keys each install's profiles.ini/installs.ini section by CityHash64 (v1.0.3) of the UTF-16 install directory.
export function firefoxInstallHash(installDir: string): string {
	return cityHash64(Buffer.from(installDir, "utf16le"))
		.toString(16)
		.toUpperCase();
}
