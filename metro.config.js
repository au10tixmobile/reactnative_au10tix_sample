const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');
const fs = require('fs');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const defaultConfig = getDefaultConfig(__dirname);

// Prefer the npm package; fall back to local symlink for dev only if it exists
const npmSdkPath = path.resolve(__dirname, 'node_modules/@au10tixorg/secureme-sdk');
const symlinkPath = path.resolve(__dirname, 'node_modules/secureme-sdk');
const localSdkPath = path.resolve(__dirname, '../reactnative-secure.me-sdk');

let sdkPath;
if (fs.existsSync(npmSdkPath)) {
  sdkPath = npmSdkPath;
} else if (fs.existsSync(symlinkPath) && fs.lstatSync(symlinkPath).isSymbolicLink()) {
  sdkPath = fs.realpathSync(symlinkPath);
} else if (fs.existsSync(localSdkPath)) {
  sdkPath = localSdkPath;
}

const config = {
  watchFolders: [
    path.resolve(__dirname, 'node_modules'),
    ...(sdkPath ? [sdkPath] : []),
  ],
  resolver: {
    ...defaultConfig.resolver,
    nodeModulesPaths: [
      path.resolve(__dirname, 'node_modules'),
      ...(sdkPath ? [sdkPath] : []),
    ],
    extraNodeModules: {
      ...(sdkPath ? { 'secureme-sdk': sdkPath } : {}),
    },
    sourceExts: [...(defaultConfig.resolver?.sourceExts || []), 'tsx', 'ts'],
    blockList: [/reactnative-secure\.me-sdk\/node_modules\/.*/],
  },
};

module.exports = mergeConfig(defaultConfig, config);
