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
const available = devices.filter(
  (d) =>
    d.hardwareProperties?.deviceType === "iPhone" &&
    d.hardwareProperties?.reality === "physical" &&
    d.connectionProperties?.pairingState === "paired" &&
    d.connectionProperties?.transportType,
);
const match = wanted
  ? available.find((d) => [d.identifier, d.hardwareProperties.udid, d.deviceProperties.name].includes(wanted))
  : available[0];
if (match) console.log([match.identifier, match.hardwareProperties.udid, match.deviceProperties.name].join("\t"));
' "$work/devices.json")"

if [[ -z "$device" ]]; then
  if [[ -n "${IOS_DEVICE:-}" ]]; then
    echo "No available paired iPhone matches IOS_DEVICE=$IOS_DEVICE." >&2
  else
    echo "No paired iPhone is available." >&2
  fi
  echo "Connect the iPhone by USB (or the same Wi-Fi), unlock it, trust this Mac and enable Developer Mode," >&2
  echo "pair it in Xcode > Window > Devices and Simulators, then check 'xcrun devicectl list devices'." >&2
  exit 1
fi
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
