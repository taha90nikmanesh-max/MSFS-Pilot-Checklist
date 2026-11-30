# MSFS Pilot Checklist

An Android-first, offline checklist companion for Microsoft Flight Simulator 2020.

## Included
- Aircraft checklist data copied from the original project into `data/hangar-checklists.js`
- Aircraft selector and searchable checklist items
- Per-item completion tracking saved locally on the device
- Per-aircraft reset progress
- Capacitor Android wrapper

## Build an Android APK
The GitHub Actions workflow **Build Android APK** runs on pushes to `main`.

1. Open the repository's **Actions** tab.
2. Select **Build Android APK**.
3. Open the latest successful run.
4. Download the `MSFS-Pilot-Checklist-Android` artifact.
5. Extract the ZIP to get `app-debug.apk`.

The APK is a debug/test build, not a Play Store release.

## Local build
```bash
npm install
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

Checklist data attribution and license details are in [CHECKLIST-DATA-ATTRIBUTION.md](CHECKLIST-DATA-ATTRIBUTION.md).
