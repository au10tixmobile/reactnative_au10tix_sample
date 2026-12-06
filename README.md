# Au10tix Secure.Me Sample App

React Native sample application demonstrating Au10tix Secure.Me SDK integration for identity verification.

## Prerequisites

- **Node.js** >= 20
- **Yarn** or **npm**
- **Xcode** (for iOS development, macOS only)
- **Android Studio** (for Android development)
- **CocoaPods** (for iOS dependencies)
- **Ruby** with Bundler

## Setup

### Step 1: Configure GitHub Credentials

The project uses private GitHub repositories for native dependencies. You need to configure authentication before installing dependencies.

**Recommended approach (using .env file):**

1. Copy the example environment file:
   ```sh
   cp .env.example .env
   ```

2. Edit `.env` and add your GitHub Personal Access Token:
   ```env
   GITHUB_TOKEN=your_github_token_here
   ```

   **Where to get your token:**
   - Go to https://github.com/settings/tokens
   - Generate a new Personal Access Token (classic)
   - Give it appropriate permissions (at minimum `read:packages`)

**Alternative approaches:**

#### Option A: Environment Variable (for iOS)

You can also set the `GITHUB_TOKEN` as an environment variable:

```sh
export GITHUB_TOKEN=your_github_token_here
```

**Important:** 
- For iOS: The Podfile will automatically load `.env` file if it exists, or use the `GITHUB_TOKEN` environment variable
- To make it persistent, add it to your shell profile (`~/.zshrc` or `~/.bash_profile`):
  ```sh
  echo 'export GITHUB_TOKEN=your_github_token_here' >> ~/.zshrc
  source ~/.zshrc
  ```

#### Option B: Android github.properties file

For Android, you can also use a properties file:

1. Copy the example file:
   ```sh
   cp android/github.properties.example android/github.properties
   ```

2. Edit `android/github.properties` and add your credentials:
   ```properties
   gpr.user=
   gpr.key=your_token_here
   ```

**Note:**
- The `.env` file is already in `.gitignore` and will **not** be committed to the repository
- The `.env.example` file **will** be committed (it's a template for other developers)
- The `github.properties` file is also in `.gitignore`
- Android build will use `GITHUB_TOKEN` from `.env` or environment variable if `github.properties` doesn't exist
- The `gpr.user` can be empty or set to `au10tixmobile` (it's not used for authentication)

### Step 2: Install Dependencies

```sh
# Install Node.js dependencies
npm install

# Install Ruby gems (including CocoaPods)
bundle install

# Install iOS native dependencies (make sure GITHUB_TOKEN is set)
cd ios && bundle exec pod install && cd ..
```

### Step 3: Configure Workflow Data

The app requires workflow data from the Au10tix API. You need to create a file with the workflow response.

1. **Get workflow data from API**:

   - Make a POST request to: `https://{{base-URL}}/workflow/v1/workflows/person/Au10tix101`
   - Replace `{{base-URL}}` with your actual base URL (e.g., `https://api-staging.au10tix.com`)
   - Include your authorization token in headers

   **Request Body:**

   ```json
   {
     "serviceOptions": {
       "idv": {
         "enableComparison": true
       },
       "media": ["idFront", "idBack", "selfie"],
       "sdk": {
         "enable": true
       }
     },
     "workflowOptions": {},
     "identityType": "person",
     "authOptions": {
       "scopes": [
         "mobilesdk",
         "pfl",
         "sdc",
         "media",
         "ocs/scope:mobilesdk",
         "ocs/scope:secureme",
         "docreplay",
         "fec",
         "ocr",
         "workflow:beginProcessing"
       ]
     },
     "identity": {
       "firstName": "{{$randomFirstName}}",
       "lastName": "{{$randomLastName}}"
     }
   }
   ```

2. **Save the API response** in `src/api/workflowDataMock.ts`:

   ```typescript
   export const WORKFLOW_DATA = `
   {
       "sessionId": "...",
       "response": {
           "session": "...",
           "accessToken": "...",
           "assets": [...]
       },
       "statusCode": 200
   }
   `;
   ```

   **Important:**

   - Wrap the JSON response in backticks (template string)
   - Keep the exact JSON structure from the API response
   - The response must include `session`, `accessToken`, and `assets` fields

### Step 4: Running the App

1. **Start Metro Bundler**:

In the project root, start Metro bundler:

```sh
npm start

# If experiencing issues, clear cache:
npm start --reset-cache
```

Keep Metro running in this terminal.

2. **Run on Android**:

In a **new terminal**:

```sh
npm run android

# Run on specific device:
npx react-native run-android --deviceId=DEVICE_ID
```

**Requirements:**

- Android emulator running, OR
- Physical device connected via USB with USB debugging enabled

3. **Run on IOS**:

In a **new terminal**:

```sh
npm run ios

# Run on specific simulator:
npx react-native run-ios --simulator="iPhone 15 Pro"

# Run on physical device:
npx react-native run-ios --device="Your iPhone Name"
```

**Requirements:**

- macOS with Xcode installed
- iOS Simulator or connected iPhone

## Permissions

The sample app requests the following permissions for identity verification:

| Permission | Platform | Purpose |
|------------|----------|---------|
| **Camera** | iOS, Android | Capture ID documents and selfie during verification |
| **Photo Library** | iOS, Android | Select existing photos (e.g. ID images) for verification |

### iOS

- **Camera** (`NSCameraUsageDescription`): Required for document and selfie capture.
- **Photo Library** (`NSPhotoLibraryUsageDescription`): Required when the user selects images from the gallery.

Configured in `ios/Au10tixSecureMeSampleApp/Info.plist`. The app uses `react-native-permissions` for iOS; permissions are set up in `ios/Podfile` via `setup_permissions(['Camera', 'PhotoLibrary'])`.

### Android

- **Camera** (`android.permission.CAMERA`): Required for document and selfie capture.
- **Photo Library** (`READ_MEDIA_IMAGES` on Android 13+, `READ_EXTERNAL_STORAGE` on older versions): Required when selecting images from the gallery.

Configured in `android/app/src/main/AndroidManifest.xml`. Permissions are requested at runtime via `PermissionsAndroid`.

### User experience

On first launch, the app requests camera and photo library permissions. The user must grant them to use the verification flow. If denied, the "Start SecureMe" button remains disabled until camera access is allowed.

## Architecture overview

This sample is intentionally small and focused. Main concepts:

- React Native UI (components) — visual screens and user flows.
- Hooks — initialization and SDK lifecycle management (e.g. `useInitSecureMe`).
- Services — small helpers (permissions, network mocks).
- Config / API — workflow data template and SDK configuration.
- Local SDK package or remote Git dependency (`secureme-sdk`).

Primary directories:

- `src/components` — UI components (Start screens, headers).
- `src/hooks` — custom hooks (SDK init and handlers).
- `src/services` — permission handling, network helpers.
- `src/config` — `secureme.config.ts` — platform-specific SDK config.
- `src/api` — `workflowDataMock.ts` — placeholder workflow data.
- `android/`, `ios/` — native project files.

---

## Component / file hierarchy

High-level component flow:

- App entry
  - Start screen (`src/components/StartSecureMe/StartSecureMe.tsx`)
    - uses `useInitSecureMe` hook
      - requests camera and photo library permissions (via `PermissionService`)
      - resolves SDK instance
      - calls `sdk.start(workflowData, flow, config)`

Files to inspect first:

- `src/hooks/useInitSecureMe.tsx` — permission & SDK start flow
- `src/api/workflowDataMock.ts` — replace the placeholder with real workflow data or provide from backend
- `src/config/secureme.config.ts` — per-platform SDK flow/config objects
- `android/github.properties` (local, ignored) — used for private maven auth if required

---

## State management

This sample uses local React state and hooks:

- `useState` for loading and camera permission status.
- `useEffect` for initial SDK setup (permission request).
- No global store (Redux/MobX) is used or required for the demo.

If integrating into a larger app, lift state or use context to share SDK status and results across screens.

---

## Common errors & solutions

1. "Unable to resolve host" / DNS errors on Android emulator

   - Symptom: SDK shows "Unable to resolve host 'weu-api...'"
   - Cause: emulator DNS / network cannot resolve staging host
   - Fix:
     - Check emulator browser can access internet.
     - Run `adb shell getprop net.dns1` and `adb shell ping` (see Debugging).
     - Restart emulator or start with explicit DNS: `emulator -avd <AVD_NAME> -dns-server 8.8.8.8`.
     - If behind proxy / VPN, disable or configure emulator proxy.

2. "SDK timeout" or long waits

   - Symptom: SDK.start hangs or developer-added timeout fires.
   - Fix:
     - Ensure network access to SDK endpoints.
     - Avoid aggressive forced timeouts in hook; allow SDK to manage its request lifecycle.
     - Check logs (`adb logcat`) for underlying network errors.

3. "Cannot read property 'start' of undefined" / SDK not found

   - Symptom: runtime error when calling `sdk.start`
   - Cause: module not linked, wrong import, or using local file path incorrectly
   - Fix:
     - Confirm `secureme-sdk` is installed and properly linked for native modules.
     - If using `file:../...` local package, ensure path exists and `npm install` completed.
     - Try `npx react-native-clean-project` / reinstall node_modules and rebuild.
     - Validate fallback code in `useInitSecureMe` resolves the SDK from `NativeModules` or require.

4. Exposed tokens in repo
   - Symptom: tokens present in `.env` or `android/github.properties`
   - Fix:
     - Immediately remove tokens from repo history if committed (see Security Policy).
     - Rotate tokens (invalidate old ones).
     - Add local-only credential files to `.gitignore`.

---

## Contributing

- Follow branch naming: feature/..., fix/..., hotfix/..., chore/...
- Create small focused PRs with description and testing steps.
- Run tests and linters before PR:

```bash
npm run test
# add linters / formatters as needed (prettier)
```

- When updating SDK usage or configuration, include sample invocation and a short regression test plan (Android + iOS).
- Keep secrets out of commits. Use `.env.example` and `android/github.properties.example`.

Example `github.properties.example`:

```text
gpr.user=
gpr.key=YOUR_TOKEN
```

---

## Security policy

- DO NOT commit credentials, API keys, or personal access tokens.
- Local credential files:
  - `.env` (local only)
  - `android/github.properties` (local only)
- Ensure the following entries exist in `.gitignore`:

```text
.env
.env.local
android/github.properties
```

- If sensitive data was committed:
  1. Remove the secret from the repo.
  2. Rotate / revoke the leaked token immediately.
  3. If token exposed on a public repo, consider contacting security/ownership to assess exposure.
  4. Use git history rewrite tools (e.g., BFG, git filter-branch) only after coordination.

Environment variables (CI/local):

- GITHUB_TOKEN — used for private CocoaPods sources (set in CI / local shell)
- For Android private packages create `android/github.properties` (ignored) with:
  ```
  gpr.user=USERNAME
  gpr.key=GITHUB_TOKEN
  ```

Private repository access:

- Prefer SSH + deploy keys or CI secret variables; avoid embedding PATs in files.

Reporting security issues:

- Open a private ticket with repository owners or send an email to the maintainers. Do not post secrets publicly.

---

## Troubleshooting

### "SDK location not found" (Android)

**Solution:** Create `android/local.properties` with correct `sdk.dir` path pointing to your Android SDK installation.

### "PlatformConstants could not be found"

**Solution:** Clear all caches and reinstall:

```sh
# Stop Metro bundler (Ctrl+C)

# Clean everything
rm -rf node_modules
rm -rf android/build android/app/build
rm -rf ios/build ios/Pods
rm -rf $TMPDIR/react-* $TMPDIR/metro-*

# Reinstall
npm install
cd ios && bundle exec pod install && cd ..

# Restart Metro with cleared cache
npm start --reset-cache
```

### CocoaPods installation fails (iOS)

**Solution:**

```sh
export LANG=en_US.UTF-8
cd ios
bundle exec pod install
cd ..
```

### "GITHUB_TOKEN not set" (iOS)

**Error:** `GITHUB_TOKEN not set` when running `pod install`

**Solution:** 
1. Create `.env` file from example:
   ```sh
   cp .env.example .env
   # Edit .env and add your token
   ```

2. Or set the environment variable:
   ```sh
   export GITHUB_TOKEN=your_github_token_here
   cd ios && bundle exec pod install && cd ..
   ```

### "GitHub credentials not found" (Android)

**Error:** `GitHub credentials not found` when building Android

**Solution:** 
1. **Recommended:** Create `.env` file:
   ```sh
   cp .env.example .env
   # Edit .env and add your GITHUB_TOKEN
   ```

2. **Alternative:** Create the `github.properties` file:
   ```sh
   cp android/github.properties.example android/github.properties
   # Then edit android/github.properties and add your GitHub token
   ```

3. **Or** set environment variable:
   ```sh
   export GITHUB_TOKEN=your_github_token_here
   ```

## Development

- **Fast Refresh**: Changes automatically reload in the app
- **Full Reload**:
  - Android: Press `R` twice or `Ctrl+M` / `Cmd+M` > Reload
  - iOS: Press `R` in simulator or `Cmd+R` in Xcode

## License

MIT

## Support

For issues and questions, please visit [the repository issues page](https://github.com/your-repo/issues).
