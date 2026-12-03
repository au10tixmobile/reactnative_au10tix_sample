# Project Overview

The **AU10TIX SecureMe SDK** for React Native is a high-performance, bridge that enables seamless integration of AU10TIX's identity verification capabilities into React Native applications. It wraps the native **Au10tixSecureMeKit** for both iOS and Android, providing a unified JavaScript API to trigger complex, multi-step verification flows.

## Core Architecture

The SDK is built as a native module that bridges React Native code with the AU10TIX Mobile SDKs. It uses a declarative configuration approach where developers define the desired verification journey (modules) and global SDK behavior (configuration) in JavaScript, which is then translated into native objects.

### Native Implementation Details
*   **Android**: Implemented using a `BottomSheetDialogFragment`. This allows the SDK to be displayed as an overlay over the current activity without requiring complex navigation changes in the host app. It uses the `androidx.fragment.app.FragmentActivity` to host the AU10TIX UI fragments.
*   **iOS**: Implemented using a dedicated `UIViewController` presented modally. It manages the camera permissions and the lifecycle of the `SecureMeKit` session.

## Data Flow & Integration

The verification process typically follows this lifecycle:

1.  **Backend Initialization**: Your backend communicates with the AU10TIX API to create a session and receives a **Workflow JSON** response.
2.  **JS Handover**: This JSON is passed to the React Native app.
3.  **SDK Launch**: The app calls `SecuremeSdk.start(workflowData, flow, config)`.
4.  **Native Verification**:
    *   The SDK parses the session data (Token, Session ID, Assets).
    *   It prepares the native AU10TIX Core.
    *   It renders the sequence of UI screens for the requested modules (SDC, PFL, etc.).
5.  **Completion**: Once the user completes the flow or an error occurs, the native layer resolves or rejects the JavaScript Promise with the session results.

## Implemented Features

The following features are currently implemented and available in the bridge:

### Verification Modules (SMFlow)
These represent the steps in the verification journey:
*   **Smart Document Capture (SDC)**: Automatic detection and high-quality capture of ID documents (Front and Back).
*   **Passive Face Liveness (PFL)**: Biometric check to ensure a real person liveness, without requiring active movement.
*   **NFC Passport Reading (only Android for now)**: High-security data extraction from e-passports via NFC.
*   **Voice Consent**: Recorded audio session where the user provides verbal consent.
*   **Video Session**: High-assurance video recording of the user and their ID.
*   **Proof of Address (POA)**: Capture of secondary documents like utility bills.

### Global Configuration (SMConfig)
Allows tuning the SDK behavior:
*   **Result Management**: Automatic uploading of verification results to AU10TIX servers.
*   **Liveness Tuning**: Adjustable detection delays for PFL.
*   **Consent Customization**: Customizable scripts/text for Voice and Video consent modules.
*   **Security Policies**: Customizable thresholds for "Suspicious Behavior Detection" to prevent spoofing and fraud.

## Project Structure

*   `android/`: Native Java/Kotlin implementation for Android.
*   `ios/`: Native Swift implementation for iOS.
*   `src/`: TypeScript bridge and type definitions.
*   `example/`: A full-featured React Native application demonstrating the SDK integration.

---

# Integration Guide

This guide covers the detailed steps required to integrate the **AU10TIX SecureMe SDK** into your React Native project.

## Prerequisites

*   **React Native**: 0.70.0 or higher.
*   **Android**: Min SDK version 21+, Android Studio Hedgehog or newer.
*   **iOS**: Target 13.0+, Xcode 15+ (CocoaPods required).
*   **AU10TIX Credentials**: Valid API credentials to generate Workflow JSON from your backend.

---

## 1. Installation

Add the package to your project:

```bash
yarn add secureme-sdk
# OR
npm install secureme-sdk
```

### iOS Setup
The SDK depends on several AU10TIX native frameworks. Run `pod install` in the `ios` directory:

```bash
cd ios
pod install
```

### Android Setup
Ensure your `minSdkVersion` is at least 21 in `android/build.gradle`.

**Permissions**: The SDK requires Camera and NFC permissions (handled automatically by the manifest merger, but ensure user permission is requested at runtime).

---

## 2. API Reference

### `SecuremeSdk.start()`

The primary entry point to launch the verification process.

```typescript
const result = await SecuremeSdk.start(
  workFlowResponse: string, // JSON string from your backend
  flow: SMFlow,             // Modules to include
  config: SMConfig          // Global SDK configuration
);
```

**Returns**: `Promise<StartFlowResult>`
```typescript
interface StartFlowResult {
  success: boolean;
  sessionId?: string;
  error?: string;
}
```

---

## 3. Configuration Details

### SMFlow (Modules)
Define which modules the user should complete. You can configure platforms independently.

| Module (Android) | Module (iOS) | Description |
| :--- | :--- | :--- |
| `sdcFront` | `sdcFront` | Capture front of ID. |
| `sdcBack` | `sdcBack` | Capture back of ID. |
| `pfl` | `pfl` | Passive Face Liveness. |
| `nfc` | — | NFC Passport reading (Android only). |
| `voiceConsent` | `vc` | Voice consent recording. |
| `videoSession` | `vs` | Video identity session. |
| `poa` | `poa` | Proof of Address capture. |

### SMConfig (Behavior)
Global settings for the SDK session.

*   **`sendResults`**: (Boolean, default: `true`) If true, results are sent directly to AU10TIX.
*   **`voiceConsentText`**: (String) The script displayed for the user to read during voice consent.
*   **`suspiciousConfig` / `suspiciousBehaviorConfig`**: Tune the fraud detection sensitivity (similarity thresholds, motion detection, etc.).

---

## 4. Implementation Example

```tsx
import { SecuremeSdk, SMFlow, SMConfig } from 'secureme-sdk';

const handleVerification = async () => {
  const workflowData = "..."; // Get from your backend

  const flow: SMFlow = {
    android: {
      sdcFront: { enabled: true, showIntro: true },
      sdcBack: { enabled: true },
      pfl: { enabled: true, showIntro: true }
    },
    ios: {
      sdcFront: { showIntro: true },
      sdcBack: { showIntro: true },
      pfl: { showIntro: true }
    }
  };

  const config: SMConfig = {
    android: { sendResults: true },
    ios: { sendResults: true }
  };

  try {
    const result = await SecuremeSdk.start(workflowData, flow, config);
    if (result.success) {
      console.log('Verification Finished. Session ID:', result.sessionId);
    } else {
      console.error('Flow failed or was cancelled:', result.error);
    }
  } catch (error) {
    console.error('Fatal Error launching SDK:', error.message);
  }
};
```

---

## 5. Troubleshooting

### Linking Issues
If the app crashes with a "Native module not found" error:
1.  Verify that `secureme-sdk` is in your `package.json`.
2.  For iOS: Run `pod install` and ensure you are opening the `.xcworkspace` file.
3.  For Android: Run a clean build in Android Studio.

### Camera Permission
If the SDK doesn't launch or shows a black screen:
*   **iOS**: Use `SecuremeSdk.requestCameraPermission()` before calling `start()`.
*   **Android**: Ensure you've requested `PermissionsAndroid.PERMISSIONS.CAMERA`.

### Invalid Workflow Data
If the SDK returns an initialization error, ensure the `workFlowResponse` string is a valid JSON and contains the `response.session` and `response.accessToken` fields.
