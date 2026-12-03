# Au10tix SDK — AI Integration Reference (React Native)

This file is an **interactive integration guide** for the Au10tix React Native SDK. It defines a step-by-step setup wizard that an AI coding assistant uses to help a developer integrate the SDK into their React Native project.

**How this works:** When a developer opens this file and asks you to run it, please walk them through the wizard defined in the sections below — one step at a time — then write the generated files directly into their project. The wizard collects a few selections, then you generate all the necessary TypeScript files, iOS Podfile changes, and Android build settings automatically. iOS and Android integration layers are handled transparently — the developer works only with the React Native layer.

---

## Wizard Protocol

Please follow these guidelines throughout the wizard:

- This guide is for React Native (TypeScript) — generating both iOS and Android integration layers automatically.
- Use your interactive question tool (AskUserQuestion) to present each step as selectable options — radio buttons for single-choice questions, checkboxes for multi-select questions. No typing required.
- Ask one step at a time. Collect all answers before writing any code.
- Once the developer confirms their selections in Step 2, write all integration files directly to disk using your file tools — do not just paste code into the chat.

**When writing files:**
- Look for the `package.json` in the open workspace to detect the project root and app name automatically.
- Create one file per logical unit: `permissionService.ts`, `useInitSecureMe.tsx`, `secureme.config.ts`, `HomeScreen.tsx`, `App.tsx`.
- Update `package.json` (add only the needed packages), patch `android/app/build.gradle`, and `ios/Podfile`.
- After all files are written, print a summary list of every file created or modified with its full path.

---

### Step 1 — Features

Ask two sequential AskUserQuestion calls (multi-select):

**Sub-question 1a** — Main features:

```
👋 Welcome to the Au10tix React Native SDK Integration Wizard!
Just select an option at each step — no typing needed.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  What features do you want to include?
  (Select one or more)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  1️⃣  Smart Document Capture — Front (SDC Front)
      Capture the front of a document.
  2️⃣  Smart Document Capture — Back (SDC Back)
      Capture the back of a document.
  3️⃣  Passive Face Liveness (PFL)
      Verify selfie liveness without active user challenge.
  4️⃣  Proof of Address (POA)
      Capture and validate proof-of-address documents.
```

**Sub-question 1b** — Additional features:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Any additional features?
  (Select one or more)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  1️⃣  Voice Consent (VC)
      Capture user voice consent within the verification flow.
  2️⃣  Video Session (VS)
      Capture guided verification video as part of the flow.
  3️⃣  NFC Passport
      Read passport chip data using NFC.
      ⚠️  Android only — not supported on iOS SecureMe.
```

---

### Step 2 — Confirm & Generate

**First, check whether a React Native project exists at all.** Look for `package.json`, `android/`, and `ios/` in the open workspace.

- **If none of these exist** (empty or non-RN folder): this is not yet a React Native project. Ask the developer how to proceed — point you at an existing project elsewhere, scaffold a new bare RN TypeScript app in this folder, or generate the integration files anyway using a manually-provided app name (to be merged into a real project later).
  - To scaffold a new app: `npx react-native@latest init` is deprecated — use `npx @react-native-community/cli init <AppName> --directory <target>`. This command **fails on a non-empty directory**, including one that just contains this reference file. Init into a fresh sibling temp directory, then move all contents (including dotfiles) into the target folder: `mv <tmp>/.[!.]* <tmp>/* <target>/`.
  - The community CLI's `init` may pause on an interactive "Install CocoaPods now?" prompt — this is safe to skip; run `pod install` yourself in `ios/` later after the Podfile has been patched.

Then, attempt to detect the app name from the `package.json` (`name` field) in the open workspace.

- **If detected**: proceed straight to the summary card below.
- **If missing**: ask as a plain question:

  > What is your React Native **app name**? (the `name` value in your `package.json`, e.g. `MyApp`)

**Summary card** (show only after app name is known):

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ✅ Your selections:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Features   → [answer]
  App name   → [name]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

Then present an AskUserQuestion (single-select) with these options:
- **Yes, generate all files** ⭐
- **Cancel**

Once the user confirms, **create the following files in the project** in this order:

1. **`package.json`** — add missing npm packages only (see Dependencies section)
2. **`android/app/build.gradle`** — add Au10tix native SDK dependencies for selected features (see Android Build Settings section)
   2a. **`android/app/src/main/AndroidManifest.xml`** — add required permission entries for selected features (see Android Permissions section)
3. **`ios/Podfile`** — add private CocoaPods source with GITHUB_TOKEN setup and permission configuration (see iOS Podfile section)
   3a. **`ios/[AppName]/Info.plist`** — add required privacy permission descriptions for selected features (see iOS Permissions section). The file path uses the detected app name, e.g. `ios/Au10tixRNTest/Info.plist`.
4. **`src/services/permissionService.ts`** — cross-platform camera, photo library and (Android) microphone permission handling
5. **`src/config/secureme.config.ts`** — SecureMe flow and config objects pre-populated with selected features
6. **`src/hooks/useInitSecureMe.tsx`** — SDK initialisation hook
7. **`src/screens/HomeScreen/HomeScreen.tsx`** — main workflow input screen
8. **`App.tsx`** — app entry point with error boundary

After all files are written, print a **summary list** of every file created/modified with its full path, then list the React Native Common Pitfalls.

---

## REACT NATIVE REFERENCE DATA

Use the sections below to compose the generated code.

---

### Dependencies — package.json

> **AI ASSISTANT:** Add only the packages listed below. `@au10tixorg/secureme-sdk` is always required. `react-native-permissions` is required for iOS camera permission fallback.
>
> **Registry note:** `@au10tixorg/secureme-sdk` is published on the **public npm registry** (registry.npmjs.org) — a plain `npm install` resolves it with no auth and no `.npmrc` changes. Do NOT redirect the `@au10tixorg` scope to GitHub Packages (`npm.pkg.github.com`); that scope/package does not exist there and the install will 404. `GITHUB_TOKEN` is only needed later, for the **native** Android Maven artifacts and iOS CocoaPods spec repo that the JS package's podspec/build.gradle depend on — never for the npm install itself.

```bash
# Install SecureMe SDK and required peer dependencies
npm install @au10tixorg/secureme-sdk
npm install react-native-permissions
npm install @react-native-clipboard/clipboard
npm install react-native-safe-area-context
```

```json
{
  "dependencies": {
    "@au10tixorg/secureme-sdk": "4.8.0",
    "@react-native-clipboard/clipboard": "^1.16.3",
    "react-native-permissions": "^5.4.4",
    "react-native-safe-area-context": "^5.5.2"
  }
}
```

---

### Android Build Settings

> **AI ASSISTANT — MANDATORY.** Edit `android/app/build.gradle` to add the Au10tix native dependencies for selected features. The `@au10tixorg/secureme-sdk` package declares `com.au10tix.sdk:secure-me` as a transitive dependency via its own `build.gradle`. The sample app adds individual feature SDKs directly for reliable resolution.

**Au10tix version variable** (add at the top of the `dependencies {}` block):

```groovy
def au10Version = '4.8.0'
```

**Feature dependencies** — add only what was selected:

| Feature | Dependency |
|---------|------------|
| SDC Front / SDC Back / POA | `implementation "com.au10tix.sdk:smart-document:$au10Version"` |
| PFL | `implementation "com.au10tix.sdk:passive-face-liveness:$au10Version"` |
| Voice Consent / Video Session | `implementation "com.au10tix.sdk:voice-consent:$au10Version"` |
| Local Classification (SDC add-on) | `implementation "com.au10tix.sdk:local-infer:$au10Version"` |

**Required Android build settings** (apply to `android {}` block):

| Setting | Value |
|---------|-------|
| `minSdkVersion` | `26` |

**GitHub authentication** — the Au10tix Maven registry requires a GitHub token. Create `android/github.properties` (do NOT commit this file):

```properties
gpr.key=YOUR_GITHUB_TOKEN
```

Add to `android/build.gradle` repositories:

```groovy
def githubProperties = new Properties()
githubProperties.load(new FileInputStream(rootProject.file("github.properties")))

maven {
    url "https://maven.pkg.github.com/au10tixmobile/android_artifacts"
    credentials {
        username = ""
        password = githubProperties["gpr.key"]
    }
}
```

> `username` can be left empty — GitHub Packages ignores it for token-based basic auth, only the PAT in `password` matters.

> **Newer React Native templates (0.73+) use `dependencyResolutionManagement` in `android/settings.gradle` instead of `allprojects { repositories {} }` in `android/build.gradle`.** If the project uses this pattern, add the Maven block inside the `dependencyResolutionManagement { repositories {} }` block in `settings.gradle` instead, and remove any `allprojects` block you may have added to `build.gradle` — having both causes a Gradle sync error: `Build was configured to prefer settings repositories over project repositories`.

> Add `android/github.properties` to `.gitignore`. Never commit credentials.

---

### Android Permissions

> **AI ASSISTANT — MANDATORY.** Patch `android/app/src/main/AndroidManifest.xml` to add the required permission entries for selected features. Add only the entries relevant to the selected features.

```xml
<!-- Always required -->
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.INTERNET" />

<!-- Required if file upload is enabled (SDC Front, SDC Back, POA) -->
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"
    android:maxSdkVersion="32" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />

<!-- Required if PFL, Voice Consent or Video Session is selected.
     Already declared by the @au10tixorg/secureme-sdk plugin manifest (merged automatically);
     listing it here too is harmless. It must still be requested at runtime — see permissionService.ts. -->
<uses-permission android:name="android.permission.RECORD_AUDIO" />

<!-- Required if NFC is selected -->
<uses-permission android:name="android.permission.NFC" />
<uses-feature android:name="android.hardware.nfc" android:required="false" />
```

---

### iOS Podfile

> **AI ASSISTANT — MANDATORY.** The iOS Podfile requires a `GITHUB_TOKEN` environment variable to access the Au10tix private CocoaPods spec repository. The token is read from a `.env` file at the project root.
>
> **Merge, don't replace.** The snippet below is a reference of *what needs to be present*, not a drop-in file. The project's existing `Podfile` (generated by the RN template) may already contain blocks this snippet doesn't show — most notably the `linkage = ENV['USE_FRAMEWORKS']` / `use_frameworks!` block present in RN 0.86+ templates. Read the existing `Podfile` first and merge these additions in (the `source` lines and `load_env_file`/`github_token` block near the top; `setup_permissions([...])` before the `target` block; the `CODE_SIGNING_ALLOWED` loop inside the existing `post_install`), preserving everything already there. Do NOT remove the `react_native_post_install` call or overwrite an existing `setup_permissions` block.

```ruby
source 'https://github.com/CocoaPods/Specs.git'

# Load GITHUB_TOKEN from .env file
def load_env_file
  env_file = File.join(__dir__, '..', '.env')
  if File.exist?(env_file)
    File.readlines(env_file).each do |line|
      line.strip!
      next if line.empty? || line.start_with?('#')
      key, value = line.split('=', 2)
      ENV[key] = value if key && value
    end
  end
end

load_env_file

github_token = ENV['GITHUB_TOKEN'] || raise('GITHUB_TOKEN not set. Set it in .env or as an environment variable.')
source "https://au10tixmobile:#{github_token}@github.com/au10tixmobile/iOS_Artifacts_cocoapods_spec.git"

def node_require(script)
  require Pod::Executable.execute_command('node', ['-p',
    "require.resolve(
      '#{script}',
      {paths: [process.argv[1]]},
    )", __dir__]).strip
end

node_require('react-native/scripts/react_native_pods.rb')
node_require('react-native-permissions/scripts/setup.rb')

platform :ios, min_ios_version_supported
prepare_react_native_project!

setup_permissions([
  'Camera',
  'PhotoLibrary',
  # Add 'Microphone' if PFL, Voice Consent or Video Session is selected
])

target 'YourAppName' do
  config = use_native_modules!

  use_react_native!(
    :path => config[:reactNativePath],
    :app_path => "#{Pod::Config.instance.installation_root}/.."
  )

  post_install do |installer|
    react_native_post_install(
      installer,
      config[:reactNativePath],
      :mac_catalyst_enabled => false,
    )
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |config|
        config.build_settings['CODE_SIGNING_ALLOWED'] = 'NO'
        # Some generated resource-bundle targets (e.g. react-native-permissions' privacy
        # manifest bundle) don't inherit the project's deployment target and fall back to a
        # stale default below what the current Xcode/SDK range supports.
        if config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_f < min_ios_version_supported.to_f
          config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = min_ios_version_supported
        end
        # `fmt` (pulled in transitively by React Native's C++ core, and included by other pods
        # such as glog) fails to compile on recent Xcode/Clang: fmt/base.h unconditionally
        # derives FMT_USE_CONSTEVAL from feature-test macros, with no #ifndef guard — a
        # command-line override gets silently clobbered by fmt's own #define. Its one escape
        # hatch nothing redefines is __apple_build_version__ < 14000029 (fmt's own "consteval is
        # broken in Apple clang < 14" case) — spoofing it below that threshold forces fmt down
        # its non-consteval path. Harmless on toolchains that don't hit this bug.
        existing = config.build_settings['OTHER_CPLUSPLUSFLAGS']
        existing = existing.is_a?(Array) ? existing : (existing.nil? ? ['$(inherited)'] : [existing])
        config.build_settings['OTHER_CPLUSPLUSFLAGS'] = existing + ['-U__apple_build_version__', '-D__apple_build_version__=12000000']
      end
    end
  end
end
```

> **AI ASSISTANT — MANDATORY.** Include both the deployment-target-floor loop and the `fmt`/`__apple_build_version__` block above verbatim, even if the project builds fine without them today. Both failures are Xcode-version-dependent — they appeared on Xcode 26.6/27.1 and did not reproduce on older toolchains — so a project that builds clean on an older Xcode will start failing the moment CI or a developer machine upgrades, with confusing, unrelated-looking errors (`IPHONEOS_DEPLOYMENT_TARGET... range of supported deployment target versions is 15.0 to 27.1.x` for the first; `call to consteval function ... is not a constant expression` deep in `fmt`/`glog` source for the second). Applying them pre-emptively costs nothing on toolchains that don't hit the bug.

**`.env` file** (create at project root, do NOT commit):

```
GITHUB_TOKEN=your_github_token_here
```

> Add `.env` and `android/github.properties` to `.gitignore`. Both files contain credentials and must never be committed.

---

### iOS Permissions — Info.plist

> **AI ASSISTANT — MANDATORY.** iOS terminates the app immediately with a SIGABRT / TCC violation if you request a permission that has no matching usage description string in `Info.plist`. Patch `ios/[AppName]/Info.plist` with the keys below. Always include `NSCameraUsageDescription` — all features require the camera. Add the other keys only for the selected features.

| Key | Required when |
|-----|---------------|
| `NSCameraUsageDescription` | Always (SDC Front, SDC Back, Video Session, all features) |
| `NSPhotoLibraryUsageDescription` | File upload enabled on SDC Front, SDC Back, or POA |
| `NSMicrophoneUsageDescription` | PFL, Voice Consent or Video Session selected (PFL may record audio, depending on the workflow) |

```xml
<!-- Always required -->
<key>NSCameraUsageDescription</key>
<string>Camera access is needed to capture your identity document and verify your identity.</string>

<!-- Required if file upload is enabled (SDC Front, SDC Back, POA) -->
<key>NSPhotoLibraryUsageDescription</key>
<string>Photo library access is needed to upload a document image for verification.</string>

<!-- Required if Voice Consent or Video Session is selected -->
<key>NSMicrophoneUsageDescription</key>
<string>Microphone access is needed to record your voice consent and video session.</string>
```

---

### iOS Entitlements — App Attest (4.8.0+)

> **AI ASSISTANT — MANDATORY, 4.8.0+.** Starting with SDK 4.8.0, the native iOS dependencies include device-attestation (Risk Detector) checks backed by Apple App Attest. Every target that links the SDK needs the App Attest entitlement, or the app either fails code signing or silently degrades (`hardwareAttestationUnavailable`/`attestationDegraded` risk results). This is independent of, and in addition to, the standard `NSCameraUsageDescription`-style keys above.

1. Add `com.apple.developer.devicecheck.appattest-environment` to the app's entitlements file, with a value matching the build's signing identity — `development` for Apple Development, `production` for Apple Distribution. If Debug and Release sign with different identities (the usual case), use **separate entitlements files per build configuration** (`CODE_SIGN_ENTITLEMENTS` set per `XCBuildConfiguration` in `project.pbxproj`), not one shared file:

   ```xml
   <!-- Debug: com.apple.developer.devicecheck.appattest-environment = development -->
   <!-- Release: com.apple.developer.devicecheck.appattest-environment = production -->
   ```

2. **Enable the App Attest capability on the App ID** in the Apple Developer Portal.
3. **Regenerate the provisioning profile after enabling the capability.** Enabling a capability on an App ID does **not** retroactively update provisioning profiles already issued for it — a profile created before the capability was enabled will keep failing even after step 2. Re-download/re-upload the regenerated profile everywhere it's used (Xcode, CI secure files). Symptom if skipped: *"Provisioning profile doesn't include the App Attest capability"* / *"...doesn't include the com.apple.developer.devicecheck.appattest-environment entitlement."*
4. If a CI pipeline references the profile by UUID (manual signing), update that pipeline variable too — regenerating a profile gives it a **new UUID**, so the old one will keep failing even with the new profile file uploaded.
5. **Verify the entitlement's environment value is a single string, not both.** A profile with `com.apple.developer.devicecheck.appattest-environment` set to an array of `["development", "production"]` instead of exactly one value indicates the capability was misconfigured when enabled on the App ID in the portal — fix it there before relying on this profile for a real build.

---

### SDK Types Reference

```typescript
// From @au10tixorg/secureme-sdk — types.ts

export interface AndroidFlowParams {
  enabled?: boolean;
  enableFileUpload?: boolean;
  sendFeatureResult?: boolean;
  showIntro?: boolean;
}

export interface AndroidSMFlow {
  sdcFront?: AndroidFlowParams;
  sdcBack?: AndroidFlowParams;
  pfl?: AndroidFlowParams;
  poa?: AndroidFlowParams;
  voiceConsent?: AndroidFlowParams;
  videoSession?: AndroidFlowParams;
  nfc?: AndroidFlowParams;
  afl?: AndroidFlowParams;
}

export interface IOSSMFlowParams {
  showIntro?: boolean;
  enableFileUpload?: boolean;
  sendFeatureResult?: boolean;
  localClassification?: boolean;
  suspiciousBehaviorConfig?: IOSSuspiciousConfigType;
}

export interface IOSSMFlow {
  sdcFront?: IOSSMFlowParams;
  sdcBack?: IOSSMFlowParams;
  pfl?: IOSSMFlowParams;
  vc?: IOSSMFlowParams;    // Voice Consent
  vs?: IOSSMFlowParams;    // Video Session
  poa?: IOSSMFlowParams;
}

export interface SMFlow {
  android?: AndroidSMFlow;
  ios?: IOSSMFlow;
}

export interface SMConfig {
  android?: AndroidSMConfig;
  ios?: IOSSMConfig;
}

export interface StartFlowResult {
  success: boolean;
  sessionId?: string;
  error?: string;
}
```

> **iOS vs Android flow keys differ.** Voice Consent is `vc` on iOS and `voiceConsent` on Android. Video Session is `vs` on iOS and `videoSession` on Android. NFC is only available on Android (`nfc`). Always use `Platform.select` to build the correct flow object per platform.

---

### secureme.config.ts

> **AI ASSISTANT:** Populate `smFlow` with only the selected features. Use the correct key names per platform (see SDK Types Reference above). `smConfig` contains timing and result-sending defaults — do not override these unless the developer explicitly asks.

```typescript
// src/config/secureme.config.ts
import { Platform } from 'react-native';
import type { SMFlow, SMConfig } from '@au10tixorg/secureme-sdk';

const smFlow: SMFlow = {
  android: {
    // Include only selected features — remove unused entries
    sdcFront: { enabled: true, showIntro: true, enableFileUpload: true },
    sdcBack: { enabled: true, enableFileUpload: true, sendFeatureResult: true },
    pfl: { enabled: true, showIntro: true, sendFeatureResult: true },
    poa: { enabled: true, enableFileUpload: true },
    voiceConsent: { enabled: true },
    videoSession: { enabled: true },
    nfc: { enabled: true },
  },
  ios: {
    // Include only selected features — remove unused entries
    // NFC is not available on iOS SecureMe
    sdcFront: { showIntro: true, enableFileUpload: true, sendFeatureResult: true },
    sdcBack: { showIntro: true, enableFileUpload: true, sendFeatureResult: true },
    pfl: { showIntro: true, sendFeatureResult: true },
    poa: { enableFileUpload: true },
    vc: {},    // Voice Consent
    vs: {},    // Video Session
  },
};

const smConfig: SMConfig = {
  android: {
    withPflDetectionDelay: false,
    pflDelaySecs: 0,
    sendResults: true,
  },
  ios: {
    pflDetectionDelayEnabled: false,
    pflDelay: 0.0,
    sendResults: true,
  },
};

export const secureMeConfig = {
  flow: Platform.select({
    ios: smFlow.ios,
    android: smFlow.android,
  }),
  config: Platform.select({
    ios: smConfig.ios,
    android: smConfig.android,
  }),
};
```

---

### permissionService.ts

```typescript
// src/services/permissionService.ts
import { Platform, PermissionsAndroid, NativeModules } from 'react-native';

const resolveSecureMeSdk = (): any | null => {
  const nativeModule = (NativeModules as any)?.SecuremeSdk;
  if (nativeModule?.requestCameraPermission) return nativeModule;
  try {
    const req = require('@au10tixorg/secureme-sdk');
    const sdk = (req as any)?.SecuremeSdk ?? (req as any)?.default;
    if (sdk?.requestCameraPermission) return sdk;
  } catch {
    // ignore
  }
  return null;
};

export class PermissionService {
  static async requestCamera(): Promise<boolean> {
    return Platform.OS === 'android'
      ? this.requestCameraAndroid()
      : this.requestCameraIOS();
  }

  private static async requestCameraAndroid(): Promise<boolean> {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'App needs access to your camera to verify identity.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.error('Android camera permission error', error);
      return false;
    }
  }

  private static async requestCameraIOS(): Promise<boolean> {
    try {
      const sdk = resolveSecureMeSdk();
      if (sdk && typeof sdk.requestCameraPermission === 'function') {
        return await sdk.requestCameraPermission();
      }
      const { PERMISSIONS, request, RESULTS } = require('react-native-permissions');
      const status = await request(PERMISSIONS.IOS.CAMERA);
      return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
    } catch (error) {
      console.error('iOS camera permission error', error);
      return false;
    }
  }

  /**
   * Android only: the native Android SDK checks RECORD_AUDIO at session init (when the
   * workflow records audio) but never requests it, so the app must. On iOS the SDK prompts itself.
   */
  static async requestMicrophone(): Promise<boolean> {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Microphone Permission',
          message: 'App needs access to your microphone to record the verification session.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.error('Android microphone permission error', error);
      return false;
    }
  }

  static async requestPhotoLibrary(): Promise<boolean> {
    return Platform.OS === 'android'
      ? this.requestPhotoLibraryAndroid()
      : this.requestPhotoLibraryIOS();
  }

  private static async requestPhotoLibraryAndroid(): Promise<boolean> {
    try {
      const apiLevel = (Platform as any).Version as number;
      const permission =
        apiLevel >= 33
          ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
          : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;
      const granted = await PermissionsAndroid.request(permission, {
        title: 'Photo Library Permission',
        message: 'App needs access to your photos to select documents.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      });
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.error('Android photo library permission error', error);
      return false;
    }
  }

  private static async requestPhotoLibraryIOS(): Promise<boolean> {
    try {
      const { PERMISSIONS, request, RESULTS } = require('react-native-permissions');
      const status = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
      return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
    } catch (error) {
      console.error('iOS photo library permission error', error);
      return false;
    }
  }
}
```

---

### useInitSecureMe.tsx

```typescript
// src/hooks/useInitSecureMe.tsx
import { useEffect, useState } from 'react';
import { Alert, Linking, NativeModules } from 'react-native';
import { PermissionService } from '../services/permissionService';
import { secureMeConfig } from '../config/secureme.config';

export const useInitSecureMe = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [cameraStatus, setCameraStatus] = useState<boolean>(false);

  const showErrorAlert = (title: string, message: string) => {
    console.error(title, message);
    Alert.alert(title, message);
  };

  const resolveSdk = (): any | null => {
    if ((NativeModules as any).SecuremeSdk?.start) return (NativeModules as any).SecuremeSdk;
    try {
      const req = require('@au10tixorg/secureme-sdk');
      if ((req as any)?.default?.start) return (req as any).default;
      if ((req as any)?.start) return req as any;
    } catch (error) {
      showErrorAlert('SDK Resolve Error', (error as Error)?.message || 'Unknown error');
    }
    return null;
  };

  useEffect(() => {
    const setupSDK = async () => {
      const timeout = setTimeout(() => {
        setIsLoading(false);
        Alert.alert('Timeout', 'Setup took too long. Please try again.');
      }, 30000);

      try {
        const [hasCamera] = await Promise.all([
          PermissionService.requestCamera(),
          PermissionService.requestPhotoLibrary(),
        ]);
        clearTimeout(timeout);
        setCameraStatus(hasCamera);
      } catch (error: any) {
        clearTimeout(timeout);
        showErrorAlert('Setup Error', error?.message || 'Unknown error');
      } finally {
        clearTimeout(timeout);
        setIsLoading(false);
      }
    };

    setupSDK();
  }, []);

  const handleStartKit = async (workflowData: string) => {
    if (!cameraStatus) {
      Alert.alert(
        'Camera Permission Required',
        'We need camera access to verify your identity.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }

    if (!workflowData) {
      showErrorAlert('Workflow Required', 'Please paste your workflow response.');
      return;
    }

    const sdk = resolveSdk();
    if (!sdk || typeof sdk.start !== 'function') {
      showErrorAlert(
        'SDK Error',
        'SecureMe SDK is not available. Ensure it is installed and linked.',
      );
      return;
    }

    // Ask for the mic right before the session (Android only; no-op on iOS). Not gated: the SDK
    // only needs it when the workflow records audio, and reports its own error if it's missing then.
    await PermissionService.requestMicrophone();

    // Fire-and-forget: sdk.start launches the native overlay
    sdk.start(workflowData, {}, {}).catch((error: any) => {
      showErrorAlert(
        'Verification failed',
        error?.message || 'Please try again or contact support.',
      );
    });

    await new Promise(resolve => setTimeout(resolve, 800));
  };

  return { isLoading, cameraStatus, handleStartKit };
};
```

---

### HomeScreen.tsx

```typescript
// src/screens/HomeScreen/HomeScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useInitSecureMe } from '../../hooks/useInitSecureMe';

export const HomeScreen: React.FC = () => {
  const [isAuth, setIsAuth] = useState(false);
  const [workflowText, setWorkflowText] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const { handleStartKit } = useInitSecureMe();

  const handlePaste = async () => {
    try {
      const text = await Clipboard.getString();
      if (text) {
        setWorkflowText(text);
      } else {
        Alert.alert('Clipboard empty', 'No text found in clipboard.');
      }
    } catch {
      Alert.alert('Paste unavailable', 'Please paste manually.');
    }
  };

  const handleStart = async () => {
    const trimmed = workflowText.trim();
    if (!trimmed) {
      Alert.alert('Workflow required', 'Please paste your workflow response before starting.');
      return;
    }
    setIsStarting(true);
    try {
      await handleStartKit(trimmed);
    } finally {
      setIsStarting(false);
    }
  };

  const isStartDisabled = isAuth ? (!workflowText.trim() || isStarting) : false;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {isAuth ? (
        <View style={styles.content}>
          <Text style={styles.label}>Please paste your workflow response</Text>
          <TextInput
            style={styles.input}
            value={workflowText}
            onChangeText={setWorkflowText}
            multiline
            placeholder="Paste workflow response here..."
            autoCorrect={false}
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.pasteButton} onPress={handlePaste}>
            <Text style={styles.pasteButtonText}>Paste</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content} />
      )}

      <TouchableOpacity
        style={[styles.startButton, isStartDisabled && styles.startButtonDisabled]}
        onPress={isAuth ? handleStart : () => setIsAuth(true)}
        disabled={isStartDisabled}
      >
        {isStarting
          ? <ActivityIndicator color="#ffffff" />
          : <Text style={styles.startButtonText}>{isAuth ? 'Initialize SDK' : 'Start'}</Text>
        }
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  label: { fontSize: 16, fontWeight: '500', color: '#181244', marginBottom: 16 },
  input: {
    borderWidth: 1, borderColor: '#D1D1D6', borderRadius: 12,
    padding: 14, fontSize: 14, minHeight: 80, backgroundColor: '#F9F9FB',
  },
  pasteButton: {
    alignSelf: 'center', marginTop: 16,
    paddingVertical: 11, paddingHorizontal: 28,
    backgroundColor: '#F2F2F7', borderRadius: 10,
  },
  pasteButtonText: { fontSize: 15, fontWeight: '600', color: '#5189DD' },
  startButton: {
    margin: 24, padding: 17, borderRadius: 14,
    backgroundColor: '#5189DD', alignItems: 'center',
  },
  startButtonDisabled: { backgroundColor: '#C7D3F8' },
  startButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});
```

---

### App.tsx

```typescript
// App.tsx
import React from 'react';
import { HomeScreen } from './src/screens/HomeScreen/HomeScreen';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return null; // Replace with an error screen if needed
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <HomeScreen />
    </ErrorBoundary>
  );
}
```

---

### React Native — Common Pitfalls

- **`GITHUB_TOKEN` must be set before `pod install` or Gradle sync.** The Au10tix SDK is distributed via private GitHub registries on both iOS (CocoaPods) and Android (Maven). Without a valid token, both `pod install` and Gradle fail with authentication errors. Store the token in `.env` (iOS) and `android/github.properties` (Android) — never commit either file.
- **iOS flow keys and Android flow keys are different.** Voice Consent is `vc` on iOS and `voiceConsent` on Android. Video Session is `vs` on iOS and `videoSession` on Android. Always build the `SMFlow` object using `Platform.select` and the correct key names per platform.
- **NFC is only available on Android.** Do not add `nfc` to the iOS flow object — it is not supported by the iOS SecureMe SDK. Adding it has no effect but may cause unexpected behaviour.
- **`minSdkVersion` must be 26 on Android.** The Au10tix native SDK requires Android 8.0+. Any lower value will fail at compile time.
- **`sdk.start()` is fire-and-forget — it never resolves on user dismiss.** The native overlay takes over the screen and the Promise does not resolve until the flow completes with a result. Do not `await` it without a timeout or it will block the UI indefinitely.
- **Always request camera permission before calling `sdk.start()`.** The SDK does not trigger the permission prompt itself. Use `PermissionService.requestCamera()` on mount; prompt the user to open Settings if denied.
- **(Android) "Audio recording permission required" right after `sdk.start()`.** The native Android SDK checks `RECORD_AUDIO` at session init whenever the workflow records audio (PFL recording, Voice Consent, Video Session) but — unlike iOS — never shows the prompt itself. Call `PermissionService.requestMicrophone()` before `sdk.start()`. If Microphone doesn't appear at all in the app's system permission list, the permission isn't declared — make sure the plugin's manifest is merged (or add `RECORD_AUDIO` to the app manifest).
- **`react-native-permissions` must be linked (not just installed).** After `npm install`, run `pod install` on iOS and rebuild. Skipping this step causes `RNPermissions` to be undefined at runtime.
- **`setup_permissions(['Camera', 'PhotoLibrary'])` must be in the Podfile.** The `react-native-permissions` package uses this call to include only the selected permission modules. Omitting it causes `Cannot find type 'PHPhotoLibrary'` or similar linker errors.
- **Do NOT remove `react_native_post_install` from the Podfile.** This call applies React Native's required build settings to all pods. Removing it breaks the iOS build with architecture or signing errors.
- **`CODE_SIGNING_ALLOWED = NO` is required in the Podfile `post_install`.** Without it Xcode tries to code-sign framework pods and fails during CI or when no signing identity is configured.
- **The Android `github.properties` file must exist before Gradle sync.** If it is missing, Gradle throws `FileNotFoundException` at the `githubProperties.load(...)` call. Always create it (even with placeholder values) before opening the project in Android Studio.
- **`smFlow` keys that are not supported by the server workflow will be silently ignored.** The server controls which SecureMe steps actually appear to the user — adding a flow key that is not configured in the workflow template has no effect.
- **`@react-native-clipboard/clipboard` requires a rebuild after install.** It includes native code; running Metro alone after `npm install` is not sufficient. Run `pod install && npx react-native run-ios` or `npx react-native run-android`.
- **Running on a physical iOS device needs a real Development Team, not just `CODE_SIGNING_ALLOWED = NO`.** That Podfile setting only covers CocoaPods framework targets; the app target itself still needs to be signed with a team that has that device registered. Building via a raw `xcodebuild` invocation skips the RN CLI's automatic Metro-host configuration, so the installed app can't find the bundler even if the build succeeds — always launch through `npx react-native run-ios --device "<name>"` or `--udid <udid>`, passing signing overrides via `--extra-params`, e.g.:
  ```sh
  npx react-native run-ios --udid <device-udid> \
    --extra-params "DEVELOPMENT_TEAM=<TEAMID> CODE_SIGN_STYLE=Automatic -allowProvisioningUpdates"
  ```
  Find `<TEAMID>` from `security find-certificate -a -c "Apple Development" -p ~/Library/Keychains/login.keychain-db | openssl x509 -noout -subject` — use the `OU=` value, not the identifier in parentheses after the name (that's a certificate ID, not the Team ID). If the build fails with *"Communication with Apple failed: Your development team has reached the maximum number of registered iPhone devices"*, that team is at its yearly device cap — try a different team (e.g. an org account) that already has the device registered, or free up a slot at developer.apple.com/account. If `security find-identity -v -p codesigning` lists more than one team, that's a fast way to check for an alternate team before going to the portal.
- **`react-native run-ios` can't prompt or spawn a Terminal window in headless/CI/agent shells.** Two failure modes show up specifically outside an interactive terminal:
  - If port 8081 is already occupied (e.g. another React Native project's Metro is running), the CLI normally asks *"Use port 8082 instead?"* interactively. With no TTY to answer, the process just hangs. Pass `--port <N>` explicitly to sidestep the prompt, and check what's already listening first: `lsof -i :8081 -sTCP:LISTEN` — don't kill it blindly, it may be another project's dev server.
  - By default the CLI tries to launch Metro in a new Terminal window/tab, which fails with *"Cannot start server in new windows because no terminal app was specified"* when there is no GUI terminal to open (headless shells, CI, or an agent-driven session). Start Metro yourself first — `npx react-native start --port <N> &` (or `nohup ... &` to keep it alive after the shell command returns) — then run `npx react-native run-ios --no-packager --port <N> ...` so the CLI builds/installs/launches without trying to manage the bundler itself.
- **(iOS, 4.8.0) The native `SuspiciousBehaviorConfig` struct has 6 fields not exposed by `IOSSuspiciousConfigType`/the Swift bridge** (`gyroDirectionalValidationEnabled`, `minDirectionalAlignment`, `minSpatialUniformity`, `directionalMinMotionThreshold`, `minFlowConfidence`, `stillDeviceMotionCoverage`) — all have native defaults, so the existing `SuspiciousBehaviorConfig(dict:)` bridge extension in `ios/Extensions/SecureMeExtensions.swift` still compiles and works fine against 4.8.0 without passing them. If you're asked to add JS-level control over any of these, do NOT expose `gyroDirectionalValidationEnabled` with a default of `true` — it's disabled by default upstream for a reason: it runs continuous optical-flow analysis that grows memory unbounded and crashes the app (OOM) after roughly a minute of continuous capture.
- **"Attempted to install a Beta profile without the proper entitlement" (`0xe800801f`) on device install.** This means the provisioning profile Xcode picked is a Distribution/App-Store/Ad-Hoc type profile, not a Development one — a Distribution-class profile has no per-device `ProvisionedDevices` list and typically carries `beta-reports-active: true`, and Apple's installer refuses to sideload that type directly via Xcode's Run button regardless of code-signing settings. Fix: in Signing & Capabilities, turn on "Automatically manage signing" and pick the team — this makes Xcode generate (or regenerate) an actual Development profile instead of reusing whatever Distribution-type profile was last configured for App Store/TestFlight builds of the same bundle ID.
- **App launches and instantly disappears, no crash log, debugger shows `EXC_BREAKPOINT` in `_UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`.** Not caused by the Au10tix SDK — this is Apple's own UIKit refusing to launch *any* app built against a sufficiently new iOS SDK unless it adopts UIScene lifecycle. Apps built with an AppDelegate-only template (no `UIApplicationSceneManifest` in `Info.plist`, no `SceneDelegate`) get killed immediately on sufficiently new iOS, regardless of whether they use this SDK at all — it just surfaces the moment a project is rebuilt against a new enough Xcode/SDK, which this SDK's dependencies may force. Fix: add `UIApplicationSceneManifest` to `Info.plist` (`UIApplicationSupportsMultipleScenes: false`, one `UIWindowSceneSessionRoleApplication` configuration naming a `SceneDelegate` class), move the `UIWindow` creation and `RCTReactNativeFactory.startReactNative(withModuleName:in:launchOptions:)` call out of `AppDelegate.application(_:didFinishLaunchingWithOptions:)` and into the new `SceneDelegate.scene(_:willConnectTo:options:)` (building the window from the `UIWindowScene`, not `UIScreen.main.bounds`), and add `AppDelegate.application(_:configurationForConnecting:options:)` returning a `UISceneConfiguration` naming that delegate class. `AppDelegate` still owns `reactNativeFactory`/`reactNativeDelegate` as properties so `SceneDelegate` can reach them via `UIApplication.shared.delegate as? AppDelegate`.

---

### Expo (Managed) Projects — Differences From Bare RN

> **AI ASSISTANT:** If the target project uses Expo Router / has no `android`/`ios` directories yet (check for `expo-router` in `package.json` and whether `android`/`ios` are listed in `.gitignore` as generated folders), do **not** follow the direct file-edit steps above as-is. Editing a generated `Podfile`/`build.gradle`/`Info.plist`/`AndroidManifest.xml` directly is wiped out on the next `expo prebuild --clean`. Use Expo config plugins instead, applied via `app.json`/`app.config.js`, so the changes survive re-prebuilds.

- **`@au10tixorg/secureme-sdk` is public — do not add a GitHub Packages `.npmrc` redirect for it, on Expo or bare RN.** It resolves from the default public npm registry with a plain `npm install`. Adding
  ```
  @au10tixorg:registry=https://npm.pkg.github.com
  //npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
  ```
  actively breaks the install — that scope/package does not exist on GitHub Packages, so npm 404s. (An earlier version of this doc incorrectly suggested this step; it has been removed. `GITHUB_TOKEN` is only needed for the native Android Maven / iOS CocoaPods artifacts below, never for this npm package.)

- **`minSdkVersion` and the private Android Maven repo → use `expo-build-properties`, not manual `build.gradle`/`settings.gradle` edits:**
  ```json
  [
    "expo-build-properties",
    {
      "android": {
        "minSdkVersion": 26,
        "extraMavenRepos": [
          {
            "url": "https://maven.pkg.github.com/au10tixmobile/android_artifacts",
            "authentication": "basic",
            "credentials": {
              "username": "",
              "password": "System.getenv('GITHUB_TOKEN')"
            }
          }
        ]
      }
    }
  ]
  ```
  `username` can be left as an empty string — GitHub Packages ignores it for token-based basic auth, only the PAT in `password` matters.

  **Gotcha:** `System.getenv(...)` is evaluated by Gradle at build time, reading the real OS/CI environment — it does **not** read a `.env` file. The `.env`-loading trick used for the iOS Podfile below is Ruby-specific (the Podfile reads it manually via `File.readlines`). For Android, `GITHUB_TOKEN` must be actually exported in the shell (or CI secret) before running Gradle/`expo run:android` — copying the token into `.env` alone is not enough on this platform.

- **Feature-SDK `implementation` lines still need a custom config plugin.** `expo-build-properties` only handles the Maven repo + `minSdkVersion`; the actual `implementation "com.au10tix.sdk:smart-document:$au10Version"` lines still require a local plugin using `withAppBuildGradle` from `expo/config-plugins` to inject into the generated `build.gradle`.

- **iOS private CocoaPods source also needs a custom plugin.** Use `withPodfile` from `expo/config-plugins` to prepend the `source "https://au10tixmobile:#{token}@github.com/..."` line and the `.env`-loading Ruby snippet — there is no built-in Expo option for adding a global Podfile `source` line.

- **`react-native-permissions` ships its own Expo config plugin** — prefer it over manually adding `setup_permissions([...])` to the Podfile:
  ```json
  ["react-native-permissions", { "iosPermissions": ["Camera", "PhotoLibrary"] }]
  ```
  Still add the matching `NSCameraUsageDescription`/`NSPhotoLibraryUsageDescription` under `expo.ios.infoPlist`, and permission strings under `expo.android.permissions`, directly in `app.json` — no manual `Info.plist`/`AndroidManifest.xml` editing needed.

- **Config plugin changes to `app.json` do nothing if `android`/`ios` already exist.** Prebuild only regenerates native code when you run it — editing `app.json` (e.g. adding `expo-build-properties`, permission plugins, custom plugins) after an `android`/`ios` folder is already present has no effect until you re-run `npx expo prebuild --platform android` (and/or `ios`). Symptom: `com.au10tix.sdk:*` dependencies fail to resolve because the Maven repo never made it into `android/gradle.properties` (`android.extraMavenRepos`) or `minSdkVersion` stayed at its old value. Always re-prebuild after touching plugin config, or run it fresh once all plugins are in place.
- **Expo Go cannot run this integration.** `@au10tixorg/secureme-sdk` is a custom native module — it is not present in the Expo Go client. Use `npx expo prebuild` + `npx expo run:android` (and `run:ios` on macOS) to build a custom dev client, or an EAS development build. Plain `expo start` will not surface the native module.

- **File layout with `expo-router`:** there is no `App.tsx` to edit — the entry point is `expo-router/entry` (see `main` in `package.json`). Add the SecureMe screen as a new route file, e.g. `src/app/secureme.tsx`, instead of replacing the app root.

---

## BACKEND: Workflow Token Generation

All platforms require a **workflow session token** issued by your backend. Never call this from the client directly — the endpoint requires server-side credentials.

### Request

```http
POST https://api.au10tix.com/workflow/v1/workflows/person/{templateId}
Authorization: Bearer <server_jwt>
Content-Type: application/json

{
  "serviceOptions": {
    "idv": { "enableComparison": true },
    "media": ["idFront", "idBack", "selfie"],
    "sdk": { "enable": true }
  },
  "workflowOptions": {},
  "identityType": "person",
  "authOptions": {
    "scopes": [
      "mobilesdk", "pfl", "sdc", "media",
      "ocs/scope:mobilesdk", "ocs/scope:secureme",
      "docreplay", "fec", "ocr",
      "workflow:beginProcessing"
    ]
  },
  "identity": {
    "firstName": "Jane",
    "lastName": "Doe"
  }
}
```

### Response structure

```json
{
  "sessionId": "abc-123",
  "response": {
    "session":      "<session_token>",
    "accessToken":  "<sdk_auth_token>",
    "assets":       { ... }
  }
}
```

Pass the **full JSON response string** to `sdk.start(workflowData, flow, config)`.

---

## QUICK-START CHECKLIST

```
[ ] GITHUB_TOKEN set in .env and android/github.properties
[ ] npm install completed successfully
[ ] pod install completed (from ios/ directory)
[ ] Android Gradle sync succeeded (check github.properties)
[ ] android/app/build.gradle: minSdkVersion = 26, au10 dependencies added
[ ] ios/Podfile: setup_permissions(['Camera', 'PhotoLibrary']) present
[ ] Backend workflow endpoint implemented
[ ] Workflow JSON passed to sdk.start()
[ ] Camera permission requested at runtime before SDK start
[ ] SDK started successfully (native overlay appears)
[ ] At least one feature tested end-to-end on a real device
```

---

## SUPPORT

- **Integration issues:** Contact your Au10tix integration engineer
- **SDK releases:** Check the Au10tix private GitHub repository for changelogs
- **This reference file:** Update the feature code sections as new SDK versions are released