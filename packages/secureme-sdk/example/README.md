# Example App for SecureMe SDK

This application is used for developing and testing the `secureme-sdk` library.

## Development Workflow

To avoid errors like `lint-staged command not found` or `PlatformConstants not found`, please follow the installation steps strictly in this order.

### Step 1: Install Root Tools
First, install dependencies in the **root** of the library (one level up). This is required for git hooks (husky, lint-staged) and TypeScript to work.

```bash
# Go to the root folder
cd ..
yarn install
# Go back to example
cd example

```

### Step 2: Install React Native (Example)Now install the dependencies for the example application itself.

```bash
# Make sure you are in the 'example' folder
yarn install

```

### Step 3: Install iOS PodsInstall the native modules for iOS.

```bash
cd ios
pod install
cd ..

```

### Step 4: Run the AppStart the Metro Bundler and the iOS Simulator.

```bash
# Start Metro with cache reset (Recommended)
yarn start --reset-cache

# In a separate terminal window:
yarn ios

```

---

## Troubleshooting
### Error: `[runtime not ready] PlatformConstants could not be found`This means there is a version conflict with React Native or the Xcode cache is stale.

**How to fix:**

1. Clean `node_modules` in the **library root**: `rm -rf ../node_modules`.
2. Clean `node_modules` in the **example folder**: `rm -rf node_modules`.
3. Clean `DerivedData` in Xcode settings.
4. Reinstall dependencies (Repeat Steps 1-3 above).

### Error: `lint-staged: command not found` (Code 127)You skipped **Step 1**. The git hooks are trying to run code checks, but the tools are not installed in the root directory.
**Solution:** Run `yarn install` in the project root.

### Error: `No podspec found for 'secureme-sdk'`Check the `ios/Podfile`. The path to the library must be relative to the root:
`pod 'secureme-sdk', :path => '../..'`

```

```