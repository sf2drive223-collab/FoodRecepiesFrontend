# My Recipe Book

The only screen is in `src/app/index.tsx`. Tap **Select recepies** and choose one of six categories. The selection lasts until the app restarts. No backend is needed. The SQLite and server code remains available for future work. This screen does not read or change saved recipes.

## Run in a desktop browser

From this folder, run `npm.cmd ci` on a fresh checkout. Stop any previous Expo server with Ctrl+C, then run `npm.cmd run web`. Open the localhost URL printed by Expo, normally http://localhost:8081/. The dropdown works without the backend.

## Run from Windows on an iPhone

Use Node.js 24 LTS and npm. In PowerShell run

```powershell
Set-Location 'D:\APPs\IOS\FoodRecepies'
npm.cmd ci
npx.cmd expo start --go
```

Dependencies are already installed in the original workspace. Skip `npm.cmd ci` there unless restoring the lockfile installation.

Install an SDK 58 compatible Expo Go on the iPhone. Connect it to the computer's Wi-Fi, allow local network access, then scan the terminal QR code in Camera. Leave Metro running during development. For network isolation issues try `npx.cmd expo start --go --tunnel` with internet access. See [Expo's device guide](https://docs.expo.dev/get-started/start-developing/).

## Signed iPhone builds

If Expo Go doesn't support the pinned SDK, use a development build. The following cloud workflow uploads the project to Expo and requires an Expo account, Apple Developer membership, device registration and signing. Set a unique iOS bundle identifier in app.json first. The project includes development and preview profiles.

```powershell
npx.cmd expo install expo-dev-client
npx.cmd eas-cli@latest login
npx.cmd eas-cli@latest init
npx.cmd eas-cli@latest device:create
npx.cmd eas-cli@latest build --platform ios --profile development
```

Install via the resulting device link and run `npx.cmd expo start --dev-client`. For an installable internal build with embedded JS and photos that can launch without Metro, use `npx.cmd eas-cli@latest build --platform ios --profile preview`. See [Expo development builds](https://docs.expo.dev/develop/development-builds/create-a-build/). A Metro export alone is not an installable IPA.

## Checks

Run `npm.cmd run typecheck`, `npm.cmd test` and `npx.cmd expo export --platform ios`. The screen test uses simulated controls.
