import { join } from "node:path";
import { daemonDir } from "../../commands/sessions/daemon/daemonDir";

/** Where each running `assist sessions web` records its port, one file per port. */
export function webServersDir(): string {
	return join(daemonDir(), "web-servers");
}
