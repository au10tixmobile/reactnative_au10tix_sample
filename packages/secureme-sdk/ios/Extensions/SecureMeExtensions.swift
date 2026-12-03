//
//  SecureMeExtensions.swift
//  SecuremeSdk
//
//  Created by Ihor Konfedrat on 12.12.2025.
//  Copyright © 2025 Facebook. All rights reserved.
//

import Foundation

import Au10tixCore
import Au10tixSecureMeKit


extension SecureMeFlowConfig {
  init(dict: NSDictionary) {
    var susConfig: SuspiciousBehaviorConfig? = nil
    if let susDict = dict["suspiciousBehaviorConfig"] as? NSDictionary {
      susConfig = SuspiciousBehaviorConfig(dict: susDict)
    }

    self.init(
      showIntro: dict.getSafeBool("showIntro", defaultVal: true),
      enableFileUpload: dict.getSafeBool("enableFileUpload", defaultVal: true),
      sendFeatureResult: dict
        .getSafeBool("sendFeatureResult", defaultVal: true),
      localClassification: dict.getSafeBool("localClassification"),
      suspiciousBehaviorConfig: susConfig
    )
  }
}

extension SuspiciousBehaviorConfig {
  init(dict: NSDictionary) {
    self.init(
      similarityThreshold: dict.getSafeFloat("similarityThreshold", defaultVal: 0.009),
      stillDeviceThreshold: dict.getSafeDouble("stillDeviceThreshold", defaultVal: 0.01),
      rectangleDriftDelta: dict.getSafeCGFloat("rectangleDriftDelta", defaultVal: 0.01),
      minimumConfidence: dict.getSafeFloat("minimumConfidence", defaultVal: 0.1),
      minimumAspectRatio: dict.getSafeFloat("minimumAspectRatio", defaultVal: 0.3),
      checkInterval: dict.getSafeInt("checkInterval", defaultVal: 5),
      riskThreshold: dict.getSafeFloat("riskThreshold", defaultVal: 45.0),
      visualSimilarityWeight: dict.getSafeFloat("visualSimilarityWeight", defaultVal: 35.0),
      motionAnomaliesWeight: dict.getSafeFloat("motionAnomaliesWeight", defaultVal: 30.0),
      spatialConsistencyWeight: dict.getSafeFloat("spatialConsistencyWeight", defaultVal: 20.0),
      temporalPatternsWeight: dict.getSafeFloat("temporalPatternsWeight", defaultVal: 15.0),
      treatMissingSensorsAsSuspicious: dict.getSafeBool("treatMissingSensorsAsSuspicious", defaultVal: true),
      missingSensorRiskScore: dict.getSafeFloat("missingSensorRiskScore", defaultVal: 25.0),
      enableSpatialAnalysis: dict.getSafeBool("enableSpatialAnalysis", defaultVal: true),
      spatialSuspicionThreshold: dict.getSafeFloat("spatialSuspicionThreshold", defaultVal: 0.5),
      spatialGridSize: dict.getSafeInt("spatialGridSize", defaultVal: 4),
      temporalWindowSize: dict.getSafeInt("temporalWindowSize", defaultVal: 30),
      timingVarianceThreshold: dict.getSafeDouble("timingVarianceThreshold", defaultVal: 0.001),
      enableDebugLogging: dict.getSafeBool("enableDebugLogging", defaultVal: false)
    )
  }
}

extension SecureMeFeaturesConfig {
  init(dict: NSDictionary) {

    let pflEnabled = dict.getSafeBool("pflDetectionDelayEnabled", defaultVal: false)
    let pflDelay = dict.getSafeTimeInterval("pflDelay", defaultVal: 0)
    let sendResults = dict.getSafeBool("sendResults", defaultVal: true)
    let voiceText = dict.getSafeString("voiceConsentText")
    let voiceTime = dict.getSafeInt("voiceConsentSessionTime", defaultVal: 20)
    let videoText = dict.getSafeString("videoSessionText")
    let videoIdDuration = dict.getSafeInt("videoSessionIdSessionDuration", defaultVal: 5)
    let videoVoiceDuration = dict.getSafeInt("videoSessionVoiceSessionDuration", defaultVal: 0)

    self.init(
      pflDetectionDelayEnabled: pflEnabled,
      pflDelay: pflDelay,
      sendResults: sendResults,
      voiceConsentText: voiceText,
      voiceConsentSessionTime: voiceTime,
      videoSessionText: videoText,
      videoSessionIdSessionDuration: videoIdDuration,
      videoSessionVoiceSessionDuration: videoVoiceDuration
    )
  }
}
