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

// Resolve the actual path (follow symlinks)
const sdkSymlinkPath = path.resolve(__dirname, 'node_modules/secureme-sdk');
const sdkPath = fs.existsSync(sdkSymlinkPath) && fs.lstatSync(sdkSymlinkPath).isSymbolicLink()
  ? fs.realpathSync(sdkSymlinkPath)
  : path.resolve(__dirname, '../reactnative-secure.me-sdk');

const config = {
  watchFolders: [
    path.resolve(__dirname, 'node_modules'),
    sdkPath,
  ],
  resolver: {
    ...defaultConfig.resolver,
    nodeModulesPaths: [
      path.resolve(__dirname, 'node_modules'),
      sdkPath,
    ],
    extraNodeModules: {
      'secureme-sdk': sdkPath,
    },
    sourceExts: [...(defaultConfig.resolver?.sourceExts || []), 'tsx', 'ts'],
    blockList: [/reactnative-secure\.me-sdk\/node_modules\/.*/],
  },
};

module.exports = mergeConfig(defaultConfig, config);
