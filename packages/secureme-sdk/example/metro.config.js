const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');

const root = path.resolve(__dirname, '..');

const blockList = [/.*\/node_modules\/.*\/node_modules\/react-native\/.*/];

const config = {
  watchFolders: [root],

  resolver: {
    unstable_enableSymlinks: true,

    extraNodeModules: {
      'react-native-secureme-sdk': root,
      react: path.resolve(root, 'node_modules/react'),
      'react-native': path.resolve(root, 'node_modules/react-native'),
    },

    blockList,
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
