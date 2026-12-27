# GoMarketplace

A small React Native marketplace app built in March 2021 as Desafio 8
("Fundamentos do React Native") of Rocketseat's GoStack bootcamp. It lists
products on a dashboard and lets you build a shopping cart with quantities
and totals. The cart is persisted locally on the device — there is no real
backend, no account, and no checkout.

## Stack

- React Native 0.62.2 / React 16.11 / TypeScript 3.8
- React Navigation 5 (stack navigator: Dashboard → Cart)
- styled-components 5
- axios for the product request
- AsyncStorage for cart persistence
- json-server as a fake product API (`server.json`)
- Jest + Testing Library for tests

## How the data works

The app makes a single request: `GET /products`. That endpoint is served by
[json-server](https://github.com/typicode/json-server) from the `server.json`
file in this repo (4 placeholder products), so the "backend" is just a local
process you start alongside the app. Everything else — adding, incrementing,
decrementing, totals — happens on the device, and the cart is saved to
AsyncStorage under the `@GoMarketplace:cart` key.

## Prerequisites

- Node.js and Yarn (the repo uses `yarn.lock`). The JavaScript side and the
  test suite were verified on Node 24.
- For Android: a full JDK 8 (not just a JRE — Gradle needs `javac`) with the
  Android SDK. This project is from 2021 and its native toolchain is dated —
  compile/target SDK 28, min SDK 16, build tools 28.0.3, Gradle 6.0.1,
  Android Gradle Plugin 3.5.2. Gradle uses `JAVA_HOME` over PATH, so make
  sure `JAVA_HOME` points at JDK 8, not at Android Studio's bundled JDK
  (17/21 fails with a Groovy `Java7` initialization error). You also need
  SDK platform 28 and build-tools 28.0.3 installed.
- On modern Node (17+), Metro needs the legacy OpenSSL provider:
  `NODE_OPTIONS=--openssl-legacy-provider` when running `yarn start`
  (PowerShell: `$env:NODE_OPTIONS = "--openssl-legacy-provider"`).
- Flipper (the debug-only inspector from the RN 0.62 template) was removed:
  its 0.33.1 artifacts only ever lived on JCenter, which shut down, so the
  debug build could no longer resolve them. `jcenter()` was replaced with
  `mavenCentral()` for the same reason. The app itself is unchanged.
- You need NDK **21.4.7075529** (r21e) installed side-by-side, pinned via
  `ndkVersion` in `android/app/build.gradle`. AGP 3.5.2 resolves the NDK
  strip toolchain using the old layout (`arm-linux-androideabi`) that
  modern NDKs (23+) removed, so with only a modern NDK installed the
  build fails in `stripDebugDebugSymbols` with "No toolchains found in
  the NDK toolchains folder" — `packagingOptions.doNotStrip` alone does
  not avoid that, AGP resolves the toolchain before honoring it. AGP 3.5
  does not download the pinned NDK automatically: install it once via
  SDK Manager (SDK Tools → Show Package Details → NDK (Side by side) →
  21.4.7075529) or `sdkmanager "ndk;21.4.7075529"`. Newer NDKs for other
  projects (e.g. Flutter's) stay installed and untouched; the pin only
  selects 21.4 for this module. Native libraries are also packaged
  unstripped (`doNotStrip`, stripping is only a size optimization). Do
  not disable the `strip*DebugSymbols` tasks instead — packaging takes
  the native libs from that task's output, so disabling it ships an APK
  with no `lib/` entries and the app crashes on launch
  (`libreactnativejni.so` not found).
- SoLoader is forced to 0.10.4 in `android/build.gradle`. React Native
  0.62 depends on SoLoader 0.8.0, which assumes system libraries live in
  `/system/lib` and `/vendor/lib`; on 64-bit-only devices/emulators they
  live in `lib64` instead, so the app crashes on launch with "couldn't
  find DSO to load: libreactnativejni.so caused by: ... libc++_shared.so
  caused by: couldn't find DSO to load: libc.so" even though every `.so`
  is present in the APK. 0.10.4 is the version Google recommends for
  this and is API-compatible with React Native 0.62's `SoLoader.init`
  call.
- For iOS: Xcode and CocoaPods on macOS (deployment target iOS 9.0).

> Note: a native Android/iOS build has **not** been verified as part of the
> latest fix-up pass (no Android SDK / Xcode in that environment). The JS
> bundle logic, tests, and the fake API were verified; please confirm the
> native build on your machine.

## Running

Install dependencies:

```sh
yarn install
```

Start the fake product API (keep this running in its own terminal):

```sh
yarn server
```

This serves `GET http://localhost:3333/products` from `server.json`, bound to
`0.0.0.0` so emulators and devices on your network can reach it.

Then, in another terminal, start Metro and run the app:

```sh
yarn start          # Metro bundler
yarn android        # or: yarn ios
```

For iOS, install pods first: `cd ios && pod install && cd ..`.

### API address per environment

The base URL lives in `src/services/api.ts` and already handles the two
simulator/emulator cases:

- **iOS simulator** — `http://localhost:3333` (shares the host network).
- **Android emulator** — `http://10.0.2.2:3333` (the emulator's alias for
  your computer).
- **Physical device** — neither works. Edit `src/services/api.ts` and replace
  the host with your computer's LAN IP address, e.g.
  `http://192.168.0.10:3333`, with the phone and computer on the same Wi-Fi
  network and `yarn server` running.

If the product list comes up empty, the fake API is almost certainly not
running or not reachable at that address.

## Tests

```sh
yarn test
```

This runs the Jest suite: cart hook behavior (add/increment/decrement,
AsyncStorage persistence, removal at zero quantity), the Dashboard and Cart
pages, the FloatingCart component, and the API base URL per platform.

## Project layout

```
src/
  pages/Dashboard/     product grid + floating cart bar
  pages/Cart/          cart items, quantities, totals
  components/FloatingCart/
  hooks/cart.tsx       cart state + AsyncStorage persistence
  services/api.ts      axios instance / base URL
  routes/              stack navigator
server.json            fake product catalog for json-server
```
