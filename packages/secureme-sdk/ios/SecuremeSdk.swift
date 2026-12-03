import AVFoundation
import os.log

import Au10tixCore
import Au10tixBaseUI
import Au10tixSecureMeKit

let logger = Logger(subsystem: "com.au10tix.securemesdk", category: "SecuremeSdk")

@objc(SecuremeSdk)
class SecuremeSdk: NSObject {
  
  override init() {
    super.init()
    Au10Mirror.perform(
      shared: Au10tix.shared,
      selector: "setAu10tixHostWithHost:",
      with: "reactNative"
    )
    logger.debug("Au10tix host set to reactNative")
  }

  @objc static func moduleName() -> String {
    return "SecuremeSDK"
  }

  @objc static func requiresMainQueueSetup() -> Bool {
    return true
  }

  @objc(requestCameraPermission:withRejecter:)
  func requestCameraPermission(resolve: @escaping RCTPromiseResolveBlock,
                               reject: @escaping RCTPromiseRejectBlock) {

    let authStatus = SecuremeService.shared.checkCameraStatus()

    switch authStatus {
      case .notDetermined:
        SecuremeService.shared.requestCameraAccess() { granted in
          resolve(granted)
        }

      case .authorized:
        resolve(true)

      case .denied, .restricted:
        resolve(false)

      @unknown default:
        resolve(false)
    }
  }

  @objc(start:flowMap:configMap:resolve:reject:)
  func start(
    workFlowResponse: String,
    flowMap: NSDictionary,
    configMap: NSDictionary,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {

    let authStatus = SecuremeService.shared.checkCameraStatus()

    switch authStatus {
      case .authorized:
        logger.debug("Camera authorized.")
        SecuremeService.shared.startSession(workFlowResponse: workFlowResponse, flowDictionary: flowMap, configDictionary: configMap) { result in

          switch result {
            case .success(_):
              SecuremeService.shared.startSecureMeKit { result in
                switch result {

                  case .success(let success):
                    resolve(success)
                  case .failure(let error):
                    let error = SDKError.secureMeFailure(error.localizedDescription)
                    reject(error.code, error.localizedDescription, error)
                }
              }

            case .failure(let error):
              let error = SDKError.secureMeFailure(error.localizedDescription)
              reject(error.code, error.localizedDescription, error)
          }
        }

      case .notDetermined:
        let error = SDKError.secureMeFailure("Camera permission not determined. Please request permission in the app before calling initSession.")
        reject(error.code, error.localizedDescription, error)

      case .denied, .restricted:
        let error = SDKError.secureMeFailure("Camera permission denied. User needs to enable it in Settings.")
        reject(error.code, error.localizedDescription, error)

      @unknown default:
        let error = SDKError.secureMeFailure("Unknown camera permission status.")
        reject(error.code, error.localizedDescription, error)
    }
  }
}
