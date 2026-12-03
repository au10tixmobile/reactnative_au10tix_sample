// Android
// Flow
export interface AndroidFlowParams {
  enabled?: boolean;
  enableFileUpload?: boolean;
  sendFeatureResult?: boolean;
  showIntro?: boolean;
}

export interface AndroidSMFlow {
  afl?: AndroidFlowParams;
  sdcBack?: AndroidFlowParams;
  sdcFront?: AndroidFlowParams;
  nfc?: AndroidFlowParams;
  pfl?: AndroidFlowParams;
  poa?: AndroidFlowParams;
  videoSession?: AndroidFlowParams;
  voiceConsent?: AndroidFlowParams;
}

// Config
export interface AndroidSuspiciousConfigType {
  checkInterval?: number;
  fastFilterThreshold?: number;
  pixelPerfectThreshold?: number;
  preFilterThreshold?: number;
  stillDeviceThreshold?: number;
}

export interface AndroidSMConfig {
  pflDelaySecs?: number;
  sendResults?: boolean;
  suspiciousConfig?: AndroidSuspiciousConfigType;
  videoSessionAskUserConsent?: boolean;
  videoSessionConsentTime?: number;
  videoSessionIDTime?: number;
  voiceConsentSessionTime?: number;
  voiceConsentText?: string;
  withPflDetectionDelay?: boolean;
}

// ios
// Flow
export interface IOSSMFlowParams {
  showIntro?: boolean;
  enableFileUpload?: boolean;
  sendFeatureResult?: boolean;
  localClassification?: boolean;
  suspiciousBehaviorConfig?: IOSSuspiciousConfigType;
}

export interface IOSSMFlow {
  sdcFront?: IOSSMFlowParams;
  sdcBack?: IOSSMFlowParams;
  pfl?: IOSSMFlowParams;
  vc?: IOSSMFlowParams;
  vs?: IOSSMFlowParams;
  poa?: IOSSMFlowParams;
  sdcOcr?: IOSSMFlowParams;
}

// Config
export interface IOSSuspiciousConfigType {
  similarityThreshold?: number;
  stillDeviceThreshold?: number;
  rectangleDriftDelta?: number;
  minimumConfidence?: number;
  minimumAspectRatio?: number;
  checkInterval?: number;
  riskThreshold?: number;
  visualSimilarityWeight?: number;
  motionAnomaliesWeight?: number;
  spatialConsistencyWeight?: number;
  temporalPatternsWeight?: number;
  treatMissingSensorsAsSuspicious?: boolean;
  missingSensorRiskScore?: number;
  enableSpatialAnalysis?: boolean;
  spatialSuspicionThreshold?: number;
  spatialGridSize?: number;
  temporalWindowSize?: number;
  timingVarianceThreshold?: number;
  enableDebugLogging?: boolean;
}

export interface IOSSMConfig {
  pflDetectionDelayEnabled?: boolean;
  pflDelay?: number;
  sendResults?: boolean;
  voiceConsentText?: string;
  voiceConsentSessionTime?: number;
  videoSessionText?: string;
  videoSessionIdSessionDuration?: number;
  videoSessionVoiceSessionDuration?: number;
}

// General
// Flow
export interface SMFlow {
  android?: AndroidSMFlow;
  ios?: IOSSMFlow;
}

// SMConfig
export interface SMConfig {
  android?: AndroidSMConfig;
  ios?: IOSSMConfig;
}

export interface StartFlowResult {
  success: boolean;
  sessionId?: string;
  error?: string;
}
