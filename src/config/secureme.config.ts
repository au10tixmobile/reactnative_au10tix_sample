import { Platform } from 'react-native';
// @ts-expect-error - SMFlow and SMConfig types may not be exported as named exports
import type { SMFlow, SMConfig } from 'secureme-sdk';
import { SUSPICIOUS_BEHAVIOR_DEFAULTS } from './consts';

const suspiciousBehaviorConfig = {
  similarityThreshold: SUSPICIOUS_BEHAVIOR_DEFAULTS.SIMILARITY_THRESHOLD,
  stillDeviceThreshold: SUSPICIOUS_BEHAVIOR_DEFAULTS.STILL_DEVICE_THRESHOLD,
  rectangleDriftDelta: SUSPICIOUS_BEHAVIOR_DEFAULTS.RECTANGLE_DRIFT_DELTA,
  minimumConfidence: SUSPICIOUS_BEHAVIOR_DEFAULTS.MINIMUM_CONFIDENCE,
  minimumAspectRatio: SUSPICIOUS_BEHAVIOR_DEFAULTS.MINIMUM_ASPECT_RATIO,
  checkInterval: SUSPICIOUS_BEHAVIOR_DEFAULTS.CHECK_INTERVAL,
};

const smFlow: SMFlow = {
  android: {
    sdcFront: { enabled: true, showIntro: true, enableFileUpload: true },
    sdcBack: { enabled: true, enableFileUpload: true, sendFeatureResult: true },
    pfl: { enabled: true, showIntro: true, sendFeatureResult: true },
  },
  ios: {
    sdcFront: {
      showIntro: true,
      enableFileUpload: true,
      sendFeatureResult: true,
      localClassification: false,
      suspiciousBehaviorConfig,
    },
    sdcBack: {
      showIntro: true,
      enableFileUpload: true,
      sendFeatureResult: true,
      localClassification: false,
      suspiciousBehaviorConfig,
    },
    pfl: {
      showIntro: true,
      enableFileUpload: true,
      sendFeatureResult: true,
      localClassification: false,
      suspiciousBehaviorConfig,
    },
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
    voiceConsentText: null,
    voiceConsentSessionTime: 20,
    videoSessionText: null,
    videoSessionIdSessionDuration: 5,
    videoSessionVoiceSessionDuration: 5,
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
