# React Native Feature Mapping Guide

Quick reference for adding, removing, or modifying features in the React Native implementation example.

The React Native sample is **config-driven** — all SDK features are controlled through `sample/src/config/secureme.config.ts`. There are no per-feature screen files. The SecureMe SDK renders its own native verification overlay on `sdk.start()`.

Removing a feature means removing its key from `smFlow` in `secureme.config.ts` and, where applicable, removing its Android Gradle dependency from `android/app/build.gradle`.

---

## How Features Work

Feature control happens in two places:

| Layer | File | Controls |
|-------|------|---------|
| Flow config | `sample/src/config/secureme.config.ts` | Which steps SecureMe includes |
| Android native deps | `android/app/build.gradle` | Which native SDKs compile into the APK |

iOS features are always bundled via the `@au10tixorg/secureme-sdk` CocoaPods pod — no per-feature iOS changes are needed except Info.plist permission strings.

> **Note:** If a flow key is present in `smFlow` but is not configured in the backend workflow template, the step is silently skipped. The server controls the actual step sequence shown to the user.

---

## SDC Front / SDC Back

**Android dep:** `com.au10tix.sdk:smart-document` (shared with POA)

**smFlow keys:**

| Platform | SDC Front | SDC Back |
|----------|-----------|----------|
| Android | `sdcFront` | `sdcBack` |
| iOS | `sdcFront` | `sdcBack` |

**To Remove SDC Front only:**
1. Remove `sdcFront` from `smFlow.android` and `smFlow.ios` in `secureme.config.ts`

**To Remove SDC Back only:**
1. Remove `sdcBack` from `smFlow.android` and `smFlow.ios` in `secureme.config.ts`

**To Remove both SDC Front and SDC Back (and POA):**
2. Remove `implementation "com.au10tix.sdk:smart-document:$au10Version"` from `android/app/build.gradle`
3. Remove `NSPhotoLibraryUsageDescription` from `ios/[AppName]/Info.plist`
4. Remove `READ_EXTERNAL_STORAGE` / `READ_MEDIA_IMAGES` from `android/app/src/main/AndroidManifest.xml`

---

## Proof of Address (POA)

**Android dep:** `com.au10tix.sdk:smart-document` (shared with SDC)

**smFlow keys:**

| Platform | Key |
|----------|-----|
| Android | `poa` |
| iOS | `poa` |

**To Remove POA (keep SDC):**
1. Remove `poa` from `smFlow.android` and `smFlow.ios` in `secureme.config.ts`

**To Remove POA and SDC together:**
1. Remove `poa`, `sdcFront`, `sdcBack` from `smFlow.android` and `smFlow.ios`
2. Remove `implementation "com.au10tix.sdk:smart-document:$au10Version"` from `android/app/build.gradle`
3. Remove `NSPhotoLibraryUsageDescription` from `ios/[AppName]/Info.plist`
4. Remove photo library permissions from `android/app/src/main/AndroidManifest.xml`

---

## Passive Face Liveness (PFL)

**Android dep:** `com.au10tix.sdk:passive-face-liveness`

**smFlow keys:**

| Platform | Key |
|----------|-----|
| Android | `pfl` |
| iOS | `pfl` |

**To Remove:**
1. Remove `pfl` from `smFlow.android` and `smFlow.ios` in `secureme.config.ts`
2. Remove `implementation "com.au10tix.sdk:passive-face-liveness:$au10Version"` from `android/app/build.gradle`
3. Remove `NSMicrophoneUsageDescription` from `ios/[AppName]/Info.plist` only if Voice Consent and Video Session are also removed
4. Remove `RECORD_AUDIO` from `android/app/src/main/AndroidManifest.xml` only if Voice Consent and Video Session are also removed

---

## Voice Consent

**Android dep:** `com.au10tix.sdk:voice-consent` (shared with Video Session)

**smFlow keys:**

| Platform | Key |
|----------|-----|
| Android | `voiceConsent` |
| iOS | `vc` |

**iOS SMConfig keys:** `voiceConsentText`, `voiceConsentSessionTime` in `smConfig.ios`

**To Remove Voice Consent (keep Video Session):**
1. Remove `voiceConsent` from `smFlow.android` and `vc` from `smFlow.ios` in `secureme.config.ts`
2. Remove `voiceConsentText` and `voiceConsentSessionTime` from `smConfig.ios` in `secureme.config.ts`

**To Remove Voice Consent and Video Session together:**
Also:
3. Remove `implementation "com.au10tix.sdk:voice-consent:$au10Version"` from `android/app/build.gradle`
4. Remove `NSMicrophoneUsageDescription` from `ios/[AppName]/Info.plist`
5. Remove `RECORD_AUDIO` from `android/app/src/main/AndroidManifest.xml`
6. Remove `'Microphone'` from `setup_permissions([...])` in `ios/Podfile`

---

## Video Session

**Android dep:** `com.au10tix.sdk:voice-consent` (shared with Voice Consent)

**smFlow keys:**

| Platform | Key |
|----------|-----|
| Android | `videoSession` |
| iOS | `vs` |

**iOS SMConfig keys:** `videoSessionText`, `videoSessionIdSessionDuration`, `videoSessionVoiceSessionDuration` in `smConfig.ios`

**To Remove Video Session (keep Voice Consent):**
1. Remove `videoSession` from `smFlow.android` and `vs` from `smFlow.ios` in `secureme.config.ts`
2. Remove `videoSessionText`, `videoSessionIdSessionDuration`, `videoSessionVoiceSessionDuration` from `smConfig.ios`

**To Remove Video Session and Voice Consent together:** see Voice Consent section above.

---

## NFC Passport

**Android only** — NFC is not supported by SecureMe on iOS. Do not add `nfc` to `smFlow.ios`.

**Android dep:** contact your Au10tix engineer for the NFC Gradle dependency.

**smFlow key:**

| Platform | Key |
|----------|-----|
| Android | `nfc` |
| iOS | *(not supported)* |

**To Remove:**
1. Remove `nfc` from `smFlow.android` in `secureme.config.ts`
2. Remove the NFC Gradle dependency from `android/app/build.gradle`
3. Remove `android.permission.NFC` and `android.hardware.nfc` from `android/app/src/main/AndroidManifest.xml`

---

## Local Classification (iOS add-on)

Local Classification is an opt-in flag on individual iOS flow steps. It has no Android equivalent and no separate Gradle dependency.

**Configured via:** `localClassification: boolean` on each `IOSSMFlowParams` entry in `smFlow.ios`

**Current state:** set to `false` on `sdcFront`, `sdcBack`, `pfl` in `secureme.config.ts`

**To Enable:** set `localClassification: true` on the desired `smFlow.ios` entries.

**To Remove entirely:**
1. Remove the `localClassification` field from all `smFlow.ios` entries in `secureme.config.ts`
2. No package, pod, or permission changes are needed

---

## Suspicious Behavior (iOS add-on)

Suspicious Behavior is a per-step iOS configuration object. It has no Android equivalent.

**Current state in the sample:** defined as `suspiciousBehaviorConfig` constant in `secureme.config.ts` (sourced from `SUSPICIOUS_BEHAVIOR_DEFAULTS` in `consts.ts`) and applied to `sdcFront`, `sdcBack`, and `pfl` in `smFlow.ios`.

**To Remove:**
1. Remove `import { SUSPICIOUS_BEHAVIOR_DEFAULTS } from './consts'` from `secureme.config.ts`
2. Remove the `suspiciousBehaviorConfig` constant
3. Remove `suspiciousBehaviorConfig` from all `smFlow.ios` flow entries
4. Optionally delete `sample/src/config/consts.ts` if no other constants are used there

---

## Deletion Rules — Shared Dependencies

### Android Gradle (`android/app/build.gradle`)

| Dependency | Used by | Remove when |
|------------|---------|-------------|
| `com.au10tix.sdk:smart-document` | SDC Front, SDC Back, POA | All three are removed |
| `com.au10tix.sdk:passive-face-liveness` | PFL | PFL is removed |
| `com.au10tix.sdk:voice-consent` | Voice Consent, Video Session | Both are removed |
| `com.au10tix.sdk:local-infer` | Local Classification (currently included) | Local Classification is removed |

### iOS Podfile — `setup_permissions`

| Permission module | Used by | Remove when |
|-------------------|---------|-------------|
| `'Camera'` | Always required | Never |
| `'PhotoLibrary'` | SDC, POA file upload | SDC and POA both removed |
| `'Microphone'` | Voice Consent, Video Session | Both are removed |

### iOS Info.plist (`ios/[AppName]/Info.plist`)

| Key | Used by | Remove when |
|-----|---------|-------------|
| `NSCameraUsageDescription` | Always required | Never |
| `NSPhotoLibraryUsageDescription` | SDC file upload, POA | SDC and POA both removed |
| `NSMicrophoneUsageDescription` | Voice Consent, Video Session | Both are removed |

### Android AndroidManifest.xml

| Permission | Used by | Remove when |
|------------|---------|-------------|
| `android.permission.CAMERA` | Always required | Never |
| `android.permission.RECORD_AUDIO` | Voice Consent, Video Session | Both are removed |
| `android.permission.READ_EXTERNAL_STORAGE` | SDC, POA file upload | SDC and POA both removed |
| `android.permission.READ_MEDIA_IMAGES` | SDC, POA file upload (API 33+) | SDC and POA both removed |
| `android.permission.NFC` | NFC | NFC removed |
| `android.hardware.nfc` feature | NFC | NFC removed |

---

## Architecture Note

The React Native sample has no per-feature screen files — the SecureMe SDK renders its own native overlay on `sdk.start(workflowData, flow, config)`. The `flow` object comes from `secureMeConfig.flow` in `secureme.config.ts` (via `Platform.select`). The `config` object comes from `secureMeConfig.config`.

Adding a feature that the backend workflow does not include has no visible effect — the server controls which steps actually run.