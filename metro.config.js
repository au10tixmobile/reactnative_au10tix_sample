const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const workspaceRoot = path.resolve(__dirname, '..');
const projectRoot = __dirname;

const defaultConfig = getDefaultConfig(projectRoot);

const config = {
  watchFolders: [workspaceRoot],
  resolver: {
    ...defaultConfig.resolver,
    nodeModulesPaths: [
      path.resolve(projectRoot, 'node_modules'),
      path.resolve(workspaceRoot, 'node_modules'),
    ],
    sourceExts: [...(defaultConfig.resolver?.sourceExts || []), 'tsx', 'ts'],
    extraNodeModules: {
      '@au10tixorg/secureme-sdk': path.resolve(workspaceRoot, 'packages/secureme-sdk'),
    },
  },
};

module.exports = mergeConfig(defaultConfig, config);
