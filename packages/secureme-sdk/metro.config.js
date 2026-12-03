const path = require('path');
const exclusionList = require('metro-config/src/defaults/exclusionList');

module.exports = {
  resolver: {
    extraNodeModules: {
      'react-native': path.resolve(__dirname, 'node_modules/react-native'),
    },
    blockList: exclusionList([
      /.*\/node_modules\/.*\/node_modules\/react-native\/.*/,
    ]),
  },
  watchFolders: [],
};
