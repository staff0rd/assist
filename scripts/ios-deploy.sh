#!/usr/bin/env bash
# Builds the iOS app and runs it on a paired iPhone: installs ios-app dependencies when missing,
# runs ios:build, xcodebuilds the App scheme for the device, installs it with devicectl and launches it.
# Uses the first available paired iPhone; IOS_DEVICE=<identifier or name> selects another.
set -euo pipefail

BUNDLE_ID="com.staff0rd.assist"
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
derived="${IOS_DERIVED_DATA:-$HOME/Library/Developer/Xcode/DerivedData/assist-ios}"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

step() { printf '\n==> %s\n' "$1"; }

step "Finding a paired iPhone"
xcrun devicectl list devices --json-output "$work/devices.json" >/dev/null
device="$(IOS_DEVICE="${IOS_DEVICE:-}" node -e '
const devices = require(process.argv[1]).result.devices;
const wanted = process.env.IOS_DEVICE;
const isAvailable = (d) =>
  d.hardwareProperties?.deviceType === "iPhone" &&
  d.hardwareProperties?.reality === "physical" &&
  d.connectionProperties?.pairingState === "paired" &&
  Boolean(d.connectionProperties?.transportType);
const available = devices.filter(isAvailable);
const match = wanted
  ? available.find((d) => [d.identifier, d.hardwareProperties?.udid, d.deviceProperties?.name].includes(wanted))
  : available[0];
if (match) {
  console.log([match.identifier, match.hardwareProperties.udid, match.deviceProperties.name].join("\t"));
  process.exit(0);
}
const err = (line) => console.error(line);
err(wanted ? `No available paired iPhone matches IOS_DEVICE=${wanted}.` : "No paired iPhone is available.");
err("");
if (devices.length === 0) err("devicectl sees no devices.");
else {
  err("devicectl sees:");
  for (const d of devices) {
    const h = d.hardwareProperties ?? {};
    const c = d.connectionProperties ?? {};
    const state = [
      h.deviceType ?? "unknown type",
      h.reality ?? "unknown reality",
      c.pairingState ?? "unknown pairing",
      c.transportType ? `via ${c.transportType}` : "not connected",
      isAvailable(d) ? "available" : "unavailable",
    ].join(", ");
    err(`  - ${d.deviceProperties?.name ?? "(unnamed)"} (${d.identifier}): ${state}`);
  }
}
err("");
err("Connect the iPhone by USB (or the same Wi-Fi), unlock it, trust this Mac and enable Developer Mode,");
err("pair it in Xcode > Window > Devices and Simulators, then check \x27xcrun devicectl list devices\x27.");
if (wanted) err("IOS_DEVICE takes a device identifier, UDID or name from the list above.");
process.exit(1);
' "$work/devices.json")" || exit 1
IFS=$'\t' read -r device_id device_udid device_name <<<"$device"
echo "Using $device_name ($device_id)"

cd "$root"

if [[ ! -x ios-app/node_modules/.bin/cap ]]; then
  step "Installing ios-app dependencies"
  pnpm run ios:install
fi

step "Running ios:build"
pnpm run ios:build

step "Building the App scheme for $device_name"
xcodebuild \
  -project ios-app/ios/App/App.xcodeproj \
  -scheme App \
  -configuration Debug \
  -destination "id=$device_udid" \
  -derivedDataPath "$derived" \
  -allowProvisioningUpdates \
  build

app="$derived/Build/Products/Debug-iphoneos/App.app"

step "Installing on $device_name"
xcrun devicectl device install app --device "$device_id" "$app"

step "Launching $BUNDLE_ID"
xcrun devicectl device process launch --device "$device_id" --terminate-existing "$BUNDLE_ID"
