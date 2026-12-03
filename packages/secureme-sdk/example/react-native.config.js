const path = require('path');

module.exports = {
  dependencies: {
    'secureme-sdk': {
      root: path.join(__dirname, '..'),
      platforms: {
        ios: null,
      },
    },
  },
};
