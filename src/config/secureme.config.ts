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
  riskThreshold: SUSPICIOUS_BEHAVIOR_DEFAULTS.RISK_THRESHOLD,
  visualSimilarityWeight: SUSPICIOUS_BEHAVIOR_DEFAULTS.VISUAL_SIMILARITY_WEIGHT,
  motionAnomaliesWeight: SUSPICIOUS_BEHAVIOR_DEFAULTS.MOTION_ANOMALIES_WEIGHT,
  spatialConsistencyWeight: SUSPICIOUS_BEHAVIOR_DEFAULTS.SPATIAL_CONSISTENCY_WEIGHT,
  temporalPatternsWeight: SUSPICIOUS_BEHAVIOR_DEFAULTS.TEMPORAL_PATTERNS_WEIGHT,
  treatMissingSensorsAsSuspicious: SUSPICIOUS_BEHAVIOR_DEFAULTS.TREAT_MISSING_SENSORS_AS_SUSPICIOUS,
  missingSensorRiskScore: SUSPICIOUS_BEHAVIOR_DEFAULTS.MISSING_SENSOR_RISK_SCORE,
  enableSpatialAnalysis: SUSPICIOUS_BEHAVIOR_DEFAULTS.ENABLE_SPATIAL_ANALYSIS,
  spatialSuspicionThreshold: SUSPICIOUS_BEHAVIOR_DEFAULTS.SPATIAL_SUSPICION_THRESHOLD,
  spatialGridSize: SUSPICIOUS_BEHAVIOR_DEFAULTS.SPATIAL_GRID_SIZE,
  temporalWindowSize: SUSPICIOUS_BEHAVIOR_DEFAULTS.TEMPORAL_WINDOW_SIZE,
  timingVarianceThreshold: SUSPICIOUS_BEHAVIOR_DEFAULTS.TIMING_VARIANCE_THRESHOLD,
  enableDebugLogging: SUSPICIOUS_BEHAVIOR_DEFAULTS.ENABLE_DEBUG_LOGGING,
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
